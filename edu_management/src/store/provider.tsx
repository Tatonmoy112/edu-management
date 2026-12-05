"use client";
import { ReactNode, useEffect, useState } from "react";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import { restore, store } from "./store";
import { SchoolState } from "@/types/domain";
import { ProductBrand } from "@/components/product-brand";
import { PRODUCT_NAME } from "@/lib/branding";
const KEY = "shapla-school-demo-v1";
export default function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false),
    [storageError, setStorageError] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let initialized = false;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const saved = localStorage.getItem(KEY);
        if (saved) {
          const data = JSON.parse(saved) as SchoolState;
          if (
            data.version === 1 &&
            data.tables?.students &&
            data.context &&
            data.school
          )
            store.dispatch(restore(data));
          else
            setStorageError(
              "Stored data could not be loaded. Initial records have been restored.",
            );
        }
      } catch {
        setStorageError(
          "Browser storage is unavailable or invalid. Changes will remain in this tab.",
        );
      }
      initialized = true;
      setReady(true);
    });
    const unsubscribe = store.subscribe(() => {
      if (!initialized) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(KEY, JSON.stringify(store.getState()));
        } catch {
          setStorageError(
            "Browser storage is full. Changes remain in this tab; export records before closing.",
          );
        }
      }, 250);
    });
    const flush = () => {
      if (!initialized) return;
      try {
        localStorage.setItem(KEY, JSON.stringify(store.getState()));
      } catch {}
    };
    window.addEventListener("pagehide", flush);
    return () => {
      cancelled = true;
      unsubscribe();
      clearTimeout(timer);
      flush();
      window.removeEventListener("pagehide", flush);
    };
  }, []);
  return (
    <Provider store={store}>
      {ready ? (
        <>
          {storageError && (
            <div className="storage-warning" role="status">
              {storageError}
            </div>
          )}
          {children}
        </>
      ) : (
        <div className="loading-screen">
          <ProductBrand />
          <h2>Opening {PRODUCT_NAME}</h2>
          <p>Preparing your school workspace…</p>
          <div className="loading-bar" />
        </div>
      )}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { fontSize: 13, borderRadius: 12 },
          duration: 3500,
        }}
      />
    </Provider>
  );
}
