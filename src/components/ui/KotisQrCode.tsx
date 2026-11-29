"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function KotisQrCode({
  value,
  size = 180,
  showDownload = true,
}: {
  value: string;
  size?: number;
  showDownload?: boolean;
}) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    if (!value) return;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: {
        dark: "#061e28",
        light: "#ffffff",
      },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [value, size]);

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div
        className="rounded-2xl bg-white p-3 shadow-sm border border-outline-variant/50 flex items-center justify-center"
        style={{ width: size + 24, height: size + 24 }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR Code ${value}`}
            width={size}
            height={size}
            className="rounded-lg"
          />
        ) : (
          <div className="w-full h-full rounded-lg bg-surface-container animate-pulse" />
        )}
      </div>
      {showDownload && dataUrl && (
        <a
          href={dataUrl}
          download={`kotis-qr-${value.replace(/[^a-zA-Z0-9-_]/g, "")}.png`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          <span>Télécharger le QR</span>
        </a>
      )}
    </div>
  );
}
