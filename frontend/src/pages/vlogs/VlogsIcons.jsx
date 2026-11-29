export function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.65" y2="16.65" />
    </svg>
  )
}

export function FilterFunnelIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z" />
    </svg>
  )
}

export function PlayTriangleIcon({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="7 4 20 12 7 20 7 4" />
    </svg>
  )
}

export function CloseXIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
  )
}

/**
 * Turtle-shell like icon: dimmed/outlined when unliked, bright orange/yellow when liked.
 */
export function TurtleLikeIcon({ liked = false, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`turtle-like-svg ${liked ? "is-liked" : "is-unliked"}`}
    >
      {/* Head & flippers */}
      <circle
        cx="18"
        cy="6"
        r="3.2"
        fill={liked ? "#58B947" : "none"}
        stroke={liked ? "#245C1D" : "rgba(255,255,255,0.65)"}
        strokeWidth="1.6"
      />
      <ellipse
        cx="8.5"
        cy="12"
        rx="2.6"
        ry="1.8"
        transform="rotate(-32 8.5 12)"
        fill={liked ? "#58B947" : "none"}
        stroke={liked ? "#245C1D" : "rgba(255,255,255,0.65)"}
        strokeWidth="1.4"
      />
      <ellipse
        cx="27.5"
        cy="12"
        rx="2.6"
        ry="1.8"
        transform="rotate(32 27.5 12)"
        fill={liked ? "#58B947" : "none"}
        stroke={liked ? "#245C1D" : "rgba(255,255,255,0.65)"}
        strokeWidth="1.4"
      />
      <ellipse
        cx="9.5"
        cy="26"
        rx="2.3"
        ry="1.6"
        transform="rotate(30 9.5 26)"
        fill={liked ? "#58B947" : "none"}
        stroke={liked ? "#245C1D" : "rgba(255,255,255,0.65)"}
        strokeWidth="1.4"
      />
      <ellipse
        cx="26.5"
        cy="26"
        rx="2.3"
        ry="1.6"
        transform="rotate(-30 26.5 26)"
        fill={liked ? "#58B947" : "none"}
        stroke={liked ? "#245C1D" : "rgba(255,255,255,0.65)"}
        strokeWidth="1.4"
      />
      {/* Shell */}
      <ellipse
        cx="18"
        cy="19.5"
        rx="8.5"
        ry="10"
        fill={liked ? "#FFA818" : "rgba(255,255,255,0.08)"}
        stroke={liked ? "#8C4A00" : "rgba(255,255,255,0.75)"}
        strokeWidth="1.8"
      />
      {/* Shell segments */}
      <polygon
        points="18,13.5 22,16.5 20.5,22 15.5,22 14,16.5"
        fill={liked ? "#FFD24C" : "none"}
        stroke={liked ? "#8C4A00" : "rgba(255,255,255,0.5)"}
        strokeWidth="1.3"
      />
      <line
        x1="18"
        y1="9.5"
        x2="18"
        y2="13.5"
        stroke={liked ? "#8C4A00" : "rgba(255,255,255,0.5)"}
        strokeWidth="1.2"
      />
      <line
        x1="10"
        y1="17"
        x2="14"
        y2="16.5"
        stroke={liked ? "#8C4A00" : "rgba(255,255,255,0.5)"}
        strokeWidth="1.2"
      />
      <line
        x1="26"
        y1="17"
        x2="22"
        y2="16.5"
        stroke={liked ? "#8C4A00" : "rgba(255,255,255,0.5)"}
        strokeWidth="1.2"
      />
      <line
        x1="12"
        y1="25.5"
        x2="15.5"
        y2="22"
        stroke={liked ? "#8C4A00" : "rgba(255,255,255,0.5)"}
        strokeWidth="1.2"
      />
      <line
        x1="24"
        y1="25.5"
        x2="20.5"
        y2="22"
        stroke={liked ? "#8C4A00" : "rgba(255,255,255,0.5)"}
        strokeWidth="1.2"
      />
    </svg>
  )
}
