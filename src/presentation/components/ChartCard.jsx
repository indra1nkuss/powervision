import { useRef } from "react";
import html2canvas from "html2canvas";

export const ChartCard = ({ title, children, isDark, bg }) => {
  const dark = isDark !== false;
  const cardBg = bg?.card || (dark ? "rgba(0,15,40,0.8)" : "rgba(255,255,255,0.9)");
  const border = bg?.border || (dark ? "rgba(0,100,200,0.2)" : "rgba(0,80,180,0.15)");
  const titleColor = dark ? "#6a9fd8" : "#0050c8";
  const chartRef = useRef(null);

  const handleDownload = async () => {
    if (!chartRef.current) return;
    try {
      const canvas = await html2canvas(chartRef.current, {
        scale: 3, // HD Resolution
        backgroundColor: dark ? "#020c1e" : "#ffffff",
        logging: false
      });
      const url = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = url;
      link.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_chart.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Failed to download chart", err);
    }
  };

  return (
    <div ref={chartRef} style={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 12, padding: 20, marginBottom: 16, position: "relative" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ fontSize: 13, color: titleColor, margin: 0, textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
          {title}
        </h3>
        <button
          onClick={handleDownload}
          title="Download Chart as HD PNG"
          style={{
            background: dark ? "rgba(0,150,255,0.15)" : "rgba(0,80,200,0.1)",
            border: `1px solid ${dark ? "rgba(0,150,255,0.3)" : "rgba(0,80,200,0.2)"}`,
            borderRadius: 6,
            padding: "4px 10px",
            color: dark ? "#00d4ff" : "#0050c8",
            cursor: "pointer",
            fontSize: 12,
            display: "flex",
            alignItems: "center",
            gap: 6,
            transition: "all 0.2s"
          }}
        >
          ⬇️ PNG
        </button>
      </div>
      {children}
    </div>
  );
};

