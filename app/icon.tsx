import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", borderRadius: 15, color: "#191614", background: "linear-gradient(135deg, #F2C45C, #C88A17)" }}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7 3v4m10-4v4M3 10h18m-4.5 5.5L12 19l-4.5-3.5a2.2 2.2 0 0 1 3.1-3.1L12 14l1.4-1.6a2.2 2.2 0 0 1 3.1 3.1z" />
      </svg>
    </div>,
    size,
  );
}