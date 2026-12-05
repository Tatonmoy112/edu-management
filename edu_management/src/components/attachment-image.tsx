"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { attachmentBlob } from "@/lib/files";
export function AttachmentImage({
  value,
  alt,
  className = "",
}: {
  value: string;
  alt: string;
  className?: string;
}) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true,
      url = "";
    attachmentBlob(value)
      .then((blob) => {
        if (live && blob.type.startsWith("image/")) {
          url = URL.createObjectURL(blob);
          setSrc(url);
        }
      })
      .catch(() => {});
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [value]);
  return src ? (
    <Image
      unoptimized
      src={src}
      width={640}
      height={420}
      alt={alt}
      className={`attachment-image ${className}`}
    />
  ) : null;
}
