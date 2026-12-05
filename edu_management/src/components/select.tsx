"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

type Props = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "onChange" | "size" | "multiple" | "value" | "defaultValue"
> & {
  value?: string | number;
  defaultValue?: string | number;
  options?: SelectOption[];
  onValueChange?: (value: string) => void;
  onChange?: (event: { target: { value: string } }) => void;
  searchable?: boolean;
  variant?: "standard" | "compact";
  error?: string;
  placeholder?: string;
};

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((item) => {
      if (typeof item === "string" || typeof item === "number")
        return String(item);
      return isValidElement<{ children?: ReactNode }>(item)
        ? textOf(item.props.children)
        : "";
    })
    .join("");
}

/** Accept option children during migration; new callers can supply typed options. */
function optionsOf(children: ReactNode): SelectOption[] {
  return Children.toArray(children).flatMap((node) => {
    if (
      !isValidElement<{
        value?: string | number;
        children?: ReactNode;
        disabled?: boolean;
      }>(node)
    )
      return [];
    if (node.type === Fragment) return optionsOf(node.props.children);
    if (node.type !== "option") return [];
    const label = textOf(node.props.children);
    return [
      {
        value: String(node.props.value ?? label),
        label,
        disabled: node.props.disabled,
      },
    ];
  });
}

export function Select({
  options: supplied,
  children,
  value,
  defaultValue,
  onChange,
  onValueChange,
  searchable,
  variant = "standard",
  error,
  placeholder = "Select an option",
  id,
  className = "",
  required,
  disabled,
  name,
  title,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
}: Props) {
  const generated = useId();
  const controlId = id || `select-${generated}`;
  const listId = `${controlId}-options`;
  const options = useMemo(
    () => supplied ?? optionsOf(children),
    [supplied, children],
  );
  const [internal, setInternal] = useState(
    String(defaultValue ?? options[0]?.value ?? ""),
  );
  const selectedValue = String(value ?? internal);
  const selected = options.find((option) => option.value === selectedValue);
  const canSearch = searchable ?? options.length > 8;
  const [open, setOpen] = useState(false);
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
    maxHeight: 300,
  });
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const native = useRef<HTMLSelectElement>(null);
  const typeahead = useRef({ text: "", at: 0 });
  const filtered = options.filter((option) =>
    `${option.label} ${option.description || ""} ${option.value}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const enabled = filtered.filter((option) => !option.disabled);
  const activeIndex = filtered.findIndex((option) => option.value === active);
  const message =
    error ||
    (invalid && (!selectedValue || !selected || selected.disabled)
      ? "Please select an option."
      : "");

  const close = (restore = true) => {
    setOpen(false);
    if (restore) trigger.current?.focus();
  };
  const choose = (option: SelectOption) => {
    if (option.disabled) return;
    setInternal(option.value);
    setInvalid(false);
    onValueChange?.(option.value);
    onChange?.({ target: { value: option.value } });
    close();
  };
  const show = () => {
    if (disabled) return;
    setPortalHost(trigger.current?.closest(".modal") || document.body);
    setQuery("");
    setActive(
      !selected?.disabled && selected
        ? selected.value
        : (options.find((option) => !option.disabled)?.value ?? ""),
    );
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect) return;
      const gap = 7;
      const viewport = window.visualViewport;
      const height = viewport?.height ?? window.innerHeight;
      const width = viewport?.width ?? window.innerWidth;
      const offsetTop = viewport?.offsetTop ?? 0;
      const offsetLeft = viewport?.offsetLeft ?? 0;
      const below = height + offsetTop - rect.bottom - 15;
      const above = rect.top - offsetTop - 15;
      const up =
        below < Math.min(300, options.length * 40 + (canSearch ? 62 : 16)) &&
        above > below;
      const maxHeight = Math.max(80, Math.min(340, up ? above : below));
      const menuWidth = Math.min(
        Math.max(rect.width, canSearch ? 260 : 180),
        width - 24,
      );
      const actualHeight = Math.min(
        menu.current?.scrollHeight || maxHeight,
        maxHeight,
      );
      setPosition({
        top: up
          ? Math.max(offsetTop + 12, rect.top - actualHeight - gap)
          : rect.bottom + gap,
        left: Math.max(
          offsetLeft + 12,
          Math.min(rect.left, width + offsetLeft - menuWidth - 12),
        ),
        width: menuWidth,
        maxHeight,
      });
    };
    place();
    const observer = new ResizeObserver(place);
    if (menu.current) observer.observe(menu.current);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    window.visualViewport?.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      window.visualViewport?.removeEventListener("resize", place);
    };
  }, [open, options.length, canSearch]);

  useEffect(() => {
    if (!open) return;
    (canSearch ? search.current : list.current)?.focus();
    const outside = (event: PointerEvent) => {
      if (
        !menu.current?.contains(event.target as Node) &&
        !trigger.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, canSearch]);

  useEffect(() => {
    if (open && activeIndex >= 0)
      menu.current
        ?.querySelector(`[data-option-index="${activeIndex}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "Tab" && open) {
      // Return to the trigger before the browser computes the next tab stop.
      event.stopPropagation();
      close();
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (!open) {
        show();
        return;
      }
      const index = enabled.findIndex((option) => option.value === active);
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? enabled.length - 1
            : (index + (event.key === "ArrowDown" ? 1 : -1) + enabled.length) %
              enabled.length;
      setActive(enabled[next]?.value ?? "");
    } else if (
      event.key === "Enter" ||
      (event.key === " " && event.target !== search.current)
    ) {
      event.preventDefault();
      if (!open) show();
      else {
        const option = enabled.find((option) => option.value === active);
        if (option) choose(option);
      }
    } else if (
      event.key.length === 1 &&
      event.target !== search.current &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      const now = event.timeStamp;
      typeahead.current = {
        text:
          now - typeahead.current.at > 700
            ? event.key
            : typeahead.current.text + event.key,
        at: now,
      };
      const match = options.find(
        (option) =>
          !option.disabled &&
          option.label
            .toLowerCase()
            .startsWith(typeahead.current.text.toLowerCase()),
      );
      if (match) {
        if (open) setActive(match.value);
        else choose(match);
      }
    }
  };

  return (
    <div
      className={`select-control ${variant === "compact" ? "compact" : ""} ${className}`}
    >
      <button
        ref={trigger}
        id={controlId}
        type="button"
        role="combobox"
        className="select-trigger"
        disabled={disabled}
        title={title || selected?.label}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-describedby={message ? `${controlId}-error` : describedBy}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        aria-required={required}
        aria-invalid={!!message}
        data-value={selectedValue}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKeyDown}
      >
        <span className={selectedValue ? "" : "select-placeholder"}>
          {selected?.label || placeholder}
        </span>
        <ChevronDown
          size={15}
          className={open ? "select-chevron open" : "select-chevron"}
        />
      </button>
      <select
        ref={native}
        className="select-validation"
        aria-hidden="true"
        tabIndex={-1}
        name={name}
        required={required}
        disabled={disabled}
        value={selectedValue}
        onChange={() => {}}
        onInvalid={(event) => {
          event.preventDefault();
          setInvalid(true);
          trigger.current?.focus();
        }}
      >
        {!options.some((option) => option.value === "") && <option value="" />}
        {options.map((option) => (
          <option
            value={option.value}
            key={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      {message && (
        <small className="select-error" id={`${controlId}-error`} role="alert">
          {message}
        </small>
      )}
      {open &&
        portalHost &&
        createPortal(
          <div
            className="select-popover"
            ref={menu}
            tabIndex={-1}
            style={position}
            onKeyDown={onKeyDown}
            onBlur={(event) => {
              if (
                event.relatedTarget &&
                !event.currentTarget.contains(event.relatedTarget) &&
                event.relatedTarget !== trigger.current
              )
                setOpen(false);
            }}
          >
            {canSearch && (
              <div className="select-search">
                <Search size={15} />
                <input
                  ref={search}
                  role="combobox"
                  aria-label={`Search ${ariaLabel || "options"}`}
                  aria-expanded="true"
                  aria-autocomplete="list"
                  aria-controls={listId}
                  aria-activedescendant={
                    activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
                  }
                  placeholder="Search options…"
                  value={query}
                  onChange={(event) => {
                    const text = event.target.value;
                    setQuery(text);
                    setActive(
                      options.find(
                        (option) =>
                          !option.disabled &&
                          `${option.label} ${option.description || ""} ${option.value}`
                            .toLowerCase()
                            .includes(text.toLowerCase()),
                      )?.value ?? "",
                    );
                  }}
                />
              </div>
            )}
            <div
              className="select-options"
              ref={list}
              tabIndex={canSearch ? undefined : -1}
              id={listId}
              role="listbox"
              aria-label={ariaLabel || "Options"}
              aria-activedescendant={
                activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
              }
            >
              {filtered.map((option, index) => (
                <div
                  key={option.value}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={option.value === selectedValue}
                  aria-disabled={!!option.disabled}
                  data-option-index={index}
                  data-value={option.value}
                  className={`select-option ${option.value === active ? "active" : ""}`}
                  onPointerMove={() => {
                    if (!option.disabled) setActive(option.value);
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                >
                  <span>
                    <span>{option.label}</span>
                    {option.description && <small>{option.description}</small>}
                  </span>
                  {option.value === selectedValue && <Check size={16} />}
                </div>
              ))}
              {!filtered.length && (
                <div className="select-empty" role="status">
                  No matching options
                </div>
              )}
            </div>
          </div>,
          portalHost,
        )}
    </div>
  );
}
