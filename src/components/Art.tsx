export default function Art({ index = 0 }: { index?: number }) {
  return (
    <svg viewBox="0 0 200 150" width="200" className="art" aria-hidden>
      {Array.from({ length: 24 }, (_, i) => (
        <ellipse
          key={i}
          cx="100"
          cy="75"
          rx="69"
          ry={12 + index * 6}
          transform={"rotate(" + i * (5 + index) + " 100 75)"}
          stroke={i < 12 ? "var(--lime)" : "#a78bfa"}
          fill="none"
        />
      ))}
    </svg>
  );
}
