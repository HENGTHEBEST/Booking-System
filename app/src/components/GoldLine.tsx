export default function GoldLine({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 40"
      fill="none"
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 20 C 80 0, 140 40, 200 20 S 320 0, 400 20"
        stroke="url(#gold-line-gradient)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="gold-line-gradient" x1="0" y1="0" x2="400" y2="0">
          <stop offset="0%" stopColor="#C9A227" stopOpacity="0" />
          <stop offset="15%" stopColor="#C9A227" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#E8CE85" />
          <stop offset="85%" stopColor="#C9A227" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
