import { ImageResponse } from "next/og"

export const size = {
  width: 180,
  height: 180,
}
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#171717",
          borderRadius: 40,
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="126"
          height="126"
          viewBox="0 0 256 256"
          fill="none"
        >
          <path
            d="M 40 58 C 52 106, 62 168, 86 168 C 114 168, 144 108, 204 48"
            stroke="#fafafa"
            strokeWidth="30"
            strokeLinecap="round"
          />
          <path
            d="M 136 210 L 168 178"
            stroke="#fafafa"
            strokeWidth="30"
            strokeLinecap="round"
          />
          <circle cx="216" cy="130" r="16" fill="#fafafa" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  )
}
