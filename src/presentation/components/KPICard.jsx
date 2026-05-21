export const KPICard = ({ title, value, unit, icon, status, sub, isDark }) => {
  const dark = isDark !== false;
  
  const statusColors = dark 
    ? { normal: "#00d4ff", warning: "#ffb400", critical: "#ff4444", info: "#00d4ff" }
    : { normal: "#0050c8", warning: "#d88a00", critical: "#e03030", info: "#0050c8" };
    
  const c = statusColors[status] || statusColors.info;

  const cardBg = dark
    ? "linear-gradient(135deg, rgba(0,20,50,0.9) 0%, rgba(0,30,70,0.9) 100%)"
    : "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(240,245,255,0.95) 100%)";
    
  const border = `1px solid ${c}${dark ? "30" : "40"}`;
  const labelColor = dark ? "#6a85b0" : "#506a90";
  const subColor = dark ? "#4a6a9a" : "#6080a0";
  const shadow = dark ? "none" : "0 4px 16px rgba(0,80,180,0.06)";

  return (
    <div
      style={{
        background: cardBg,
        border: border,
        borderRadius: 12,
        padding: "16px",
        position: "relative",
        overflow: "hidden",
        boxShadow: shadow,
        transition: "all 0.3s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = c + (dark ? "80" : "aa");
        e.currentTarget.style.transform = "translateY(-2px)";
        if (!dark) e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,80,180,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = c + (dark ? "30" : "40");
        e.currentTarget.style.transform = "translateY(0)";
        if (!dark) e.currentTarget.style.boxShadow = shadow;
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 60,
          height: 60,
          background: `radial-gradient(circle at 100% 0%, ${c}${dark ? "20" : "15"} 0%, transparent 70%)`,
        }}
      />
      <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 11, color: labelColor, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: c, fontFamily: "'Courier New', monospace" }}>
        {value !== null && value !== undefined ? (typeof value === "number" ? value.toFixed(2) : value) : "N/A"}
        <span style={{ fontSize: 13, fontWeight: 400, color: labelColor, marginLeft: 4 }}>{unit}</span>
      </div>
      {sub && <div style={{ fontSize: 11, color: subColor, marginTop: 4 }}>{sub}</div>}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${c}${dark ? "60" : "80"}, transparent)`,
        }}
      />
    </div>
  );
};

