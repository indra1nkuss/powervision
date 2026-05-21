export const CustomTooltip = ({ active, payload, label, isDark, bg }) => {
  if (!active || !payload?.length) return null;
  const dark = isDark !== false;
  
  const tooltipBg = dark ? "rgba(5,15,35,0.95)" : "rgba(255,255,255,0.98)";
  const border = dark ? "rgba(0,200,255,0.3)" : "rgba(0,80,180,0.2)";
  const titleColor = dark ? "#00d4ff" : "#0050c8";
  const textColor = bg?.text || (dark ? "#c8d8f0" : "#1a2a4a");
  const shadow = dark ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 16px rgba(0,80,180,0.12)";

  return (
    <div
      style={{
        background: tooltipBg,
        border: `1px solid ${border}`,
        borderRadius: 8,
        padding: "10px 14px",
        fontSize: 12,
        boxShadow: shadow,
        color: textColor
      }}
    >
      <p style={{ color: titleColor, marginBottom: 6, fontWeight: 600 }}>{String(label).slice(0, 19)}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: "2px 0" }}>
          {p.name}: <strong style={{ color: textColor }}>{typeof p.value === "number" ? p.value.toFixed(2) : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

