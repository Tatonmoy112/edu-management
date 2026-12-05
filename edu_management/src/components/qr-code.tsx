"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Image from "next/image";
export function QR({ value }: { value: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(value, {
      width: 160,
      margin: 1,
      color: { dark: "#33496b", light: "#ffffff" },
    })
      .then((url) => {
        if (live) setSrc(url);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [value]);
  return src ? (
    <Image
      unoptimized
      src={src}
      width={100}
      height={100}
      alt={`QR code: ${value}`}
      className="qr-code"
    />
  ) : null;
}
