"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeImageProps {
  value: string;
  size?: number;
  className?: string;
  alt?: string;
  onGenerated?: (dataUrl: string) => void;
}

export function QrCodeImage({
  value,
  size = 240,
  className = "",
  alt = "Código QR",
  onGenerated,
}: QrCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!value) return;

    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#09090b",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (!active) return;
        setDataUrl(url);
        onGenerated?.(url);
      })
      .catch((err) => {
        console.error("QR generation failed:", err);
      });

    return () => {
      active = false;
    };
  }, [value, size, onGenerated]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-2xl bg-white/10 animate-pulse ${className}`}
        aria-label="Generando código QR..."
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      className={`block select-none ${className}`}
    />
  );
}
