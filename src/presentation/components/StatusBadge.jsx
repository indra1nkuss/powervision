

export const StatusBadge = ({ status }) => {
  const cfg = {
    NORMAL: { bg: "rgba(0,255,120,0.15)", border: "rgba(0,255,120,0.5)", color: "#00ff78", dot: "#00ff78" },
    WARNING: { bg: "rgba(255,180,0,0.15)", border: "rgba(255,180,0,0.5)", color: "#ffb400", dot: "#ffb400" },
    CRITICAL: { bg: "rgba(255,50,50,0.15)", border: "rgba(255,50,50,0.5)", color: "#ff3232", dot: "#ff3232" },
  }[status] || {};

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 12px",
        borderRadius: 20,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        fontSize: 12,
        fontWeight: 700,
        color: cfg.color,
        letterSpacing: 1,
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: cfg.dot,
          boxShadow: `0 0 8px ${cfg.dot}`,
          animation: "pulse 1.5s infinite",
        }}
      />
      {status}
    </span>
  );
};
