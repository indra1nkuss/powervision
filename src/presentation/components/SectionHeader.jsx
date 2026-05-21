export const SectionHeader = ({ icon, title, sub, isDark, bg }) => {
  const dark = isDark !== false;
  const accent = dark ? "#00d4ff" : "#0050c8";
  const subColor = bg?.muted || (dark ? "#4a6a9a" : "#6080a0");

  return (
    <div style={{ marginBottom: 20, borderLeft: `3px solid ${accent}`, paddingLeft: 14 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, color: accent, margin: 0, letterSpacing: 1 }}>
        {icon} {title}
      </h2>
      {sub && <p style={{ fontSize: 12, color: subColor, margin: "4px 0 0" }}>{sub}</p>}
    </div>
  );
};

