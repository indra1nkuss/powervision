import { KPICard } from "../components/KPICard";
import { SectionHeader } from "../components/SectionHeader";
import { COMPLIANCE_LIMITS } from "../../core/domain/constants/ColumnPatterns";

export const TransformerTab = ({ stats, trafoKVA, setTrafoKVA, trafoLoading, peakTrafoLoading, isDark, bg }) => {
  return (
    <>
      <SectionHeader icon="🏭" title="Transformer Analysis" sub="Estimasi kondisi dan health status transformator" isDark={isDark} bg={bg} />
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20, marginBottom: 24 }}>
        <div style={{ background: isDark ? "rgba(0,20,50,0.8)" : "#fff", border: `1px solid ${bg.border}`, borderRadius: 12, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: isDark ? "#6a9fd8" : "#0050c8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: 1 }}>Transformer Rating</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: bg.muted, display: "block", marginBottom: 6 }}>Kapasitas Trafo (kVA)</label>
            <input
              type="number"
              value={trafoKVA}
              onChange={(e) => setTrafoKVA(+e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                background: isDark ? "rgba(0,40,100,0.4)" : "#f0f4fb",
                border: `1px solid ${bg.border}`,
                borderRadius: 8,
                color: bg.text,
                fontSize: 16,
                fontFamily: "monospace"
              }}
            />
          </div>
          <div style={{ fontSize: 12, color: bg.muted, lineHeight: 1.7 }}>
            <div>Contoh: 100, 160, 250, 315, 400, 500, 630, 800, 1000, 1250 kVA</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <KPICard
            title="Avg Loading"
            value={trafoLoading}
            unit="%"
            icon="📊"
            status={trafoLoading ? (trafoLoading > COMPLIANCE_LIMITS.transformer.highLoading ? "critical" : trafoLoading > COMPLIANCE_LIMITS.transformer.normalLoading ? "warning" : "normal") : "info"}
            sub={`Based on avg kVA / ${trafoKVA} kVA`}
            isDark={isDark}
            bg={bg}
          />
          <KPICard
            title="Peak Loading"
            value={peakTrafoLoading}
            unit="%"
            icon="📈"
            status={peakTrafoLoading ? (peakTrafoLoading > COMPLIANCE_LIMITS.transformer.highLoading ? "critical" : peakTrafoLoading > COMPLIANCE_LIMITS.transformer.normalLoading ? "warning" : "normal") : "info"}
            sub={`Peak kVA: ${stats.peakkVA ? stats.peakkVA.toFixed(1) : "N/A"}`}
            isDark={isDark}
            bg={bg}
          />
          <KPICard
            title="Estimated Losses"
            value={stats.avgkVA && stats.avgkW ? (stats.avgkVA - stats.avgkW).toFixed(2) : null}
            unit="kVAR"
            icon="💧"
            status="warning"
            sub="Reactive power (kVAR)"
            isDark={isDark}
            bg={bg}
          />
          <KPICard
            title="Thermal Risk"
            value={peakTrafoLoading ? (peakTrafoLoading > COMPLIANCE_LIMITS.transformer.highLoading ? "OVERLOAD" : peakTrafoLoading > 90 ? "HIGH" : peakTrafoLoading > COMPLIANCE_LIMITS.transformer.normalLoading ? "MODERATE" : "LOW") : "N/A"}
            unit=""
            icon="🌡️"
            status={peakTrafoLoading ? (peakTrafoLoading > COMPLIANCE_LIMITS.transformer.highLoading ? "critical" : peakTrafoLoading > COMPLIANCE_LIMITS.transformer.normalLoading ? "warning" : "normal") : "info"}
            sub="Based on peak loading"
            isDark={isDark}
            bg={bg}
          />
        </div>
      </div>

      {/* LOADING GAUGE */}
      {peakTrafoLoading !== null && (
        <div style={{ background: isDark ? "rgba(0,20,50,0.8)" : "#fff", border: `1px solid ${bg.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 13, color: isDark ? "#6a9fd8" : "#0050c8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: 1 }}>🔋 Loading Profile</h3>
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: bg.muted, marginBottom: 6 }}>
              <span>Average Loading: {trafoLoading?.toFixed(1)}%</span>
              <span>Peak Loading: {peakTrafoLoading?.toFixed(1)}%</span>
            </div>
            <div style={{ height: 20, background: isDark ? "rgba(0,50,100,0.4)" : "#e0e8f0", borderRadius: 10, overflow: "hidden", marginBottom: 8 }}>
              <div
                style={{
                  height: "100%",
                  width: `${Math.min(100, trafoLoading || 0)}%`,
                  background: (trafoLoading || 0) > COMPLIANCE_LIMITS.transformer.normalLoading
                    ? "linear-gradient(90deg,#ff6644,#ff2222)"
                    : (trafoLoading || 0) > COMPLIANCE_LIMITS.transformer.idealLoading
                    ? "linear-gradient(90deg,#ffb400,#ff8800)"
                    : "linear-gradient(90deg,#00c864,#00d4ff)",
                  borderRadius: 10,
                  transition: "width 0.5s"
                }}
              />
            </div>
            <div style={{ height: 14, background: isDark ? "rgba(0,50,100,0.4)" : "#e0e8f0", borderRadius: 10, overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${Math.min(100, peakTrafoLoading || 0)}%`,
                  background: (peakTrafoLoading || 0) > COMPLIANCE_LIMITS.transformer.normalLoading
                    ? "linear-gradient(90deg,#ff6644,#ff2222)"
                    : (peakTrafoLoading || 0) > COMPLIANCE_LIMITS.transformer.idealLoading
                    ? "linear-gradient(90deg,#ffb400,#ff8800)"
                    : "linear-gradient(90deg,#00c864,#00d4ff)",
                  borderRadius: 10,
                  opacity: 0.6
                }}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 20, fontSize: 11, color: bg.muted }}>
            <span style={{ color: "#00c864" }}>■ 0–{COMPLIANCE_LIMITS.transformer.idealLoading}%: Ideal</span>
            <span style={{ color: "#ffb400" }}>■ {COMPLIANCE_LIMITS.transformer.idealLoading}–{COMPLIANCE_LIMITS.transformer.normalLoading}%: Normal</span>
            <span style={{ color: "#ff6644" }}>■ {COMPLIANCE_LIMITS.transformer.normalLoading}–100%: Warning</span>
            <span style={{ color: "#ff2222" }}>■ &gt;100%: OVERLOAD</span>
          </div>
        </div>
      )}

      {/* MAINTENANCE RECOMMENDATION */}
      <div style={{ background: isDark ? "rgba(0,20,50,0.8)" : "#fff", border: `1px solid ${bg.border}`, borderRadius: 12, padding: 24 }}>
        <h3 style={{ fontSize: 13, color: isDark ? "#6a9fd8" : "#0050c8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: 1 }}>🔧 Maintenance Recommendation</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {[
            { priority: peakTrafoLoading && peakTrafoLoading > COMPLIANCE_LIMITS.transformer.normalLoading ? "HIGH" : "NORMAL", text: peakTrafoLoading && peakTrafoLoading > COMPLIANCE_LIMITS.transformer.normalLoading ? `Peak loading ${peakTrafoLoading.toFixed(1)}% — Lakukan load management atau upgrade kapasitas trafo` : "Loading trafo dalam batas aman. Lakukan PM rutinitas sesuai jadwal." },
            { priority: stats.avgTHDI && stats.avgTHDI > COMPLIANCE_LIMITS.thdCurrent.safeLimit ? "HIGH" : stats.avgTHDI && stats.avgTHDI > 10 ? "MEDIUM" : "LOW", text: stats.avgTHDI && stats.avgTHDI > COMPLIANCE_LIMITS.thdCurrent.safeLimit ? "THD current tinggi — pasang harmonic filter untuk melindungi winding trafo dari overheating" : "Kondisi harmonik acceptable. Monitor secara berkala." },
            { priority: stats.avgPF && stats.avgPF < COMPLIANCE_LIMITS.powerFactor.minimum ? "HIGH" : stats.avgPF && stats.avgPF < COMPLIANCE_LIMITS.powerFactor.excellent ? "MEDIUM" : "LOW", text: stats.avgPF && stats.avgPF < COMPLIANCE_LIMITS.powerFactor.minimum ? "PF sangat buruk — pasang kapasitor bank segera untuk mengurangi arus reaktif dan kerugian isolasi trafo" : "PF dalam batas baik. Pertimbangkan kapasitor bank untuk optimasi." },
            { priority: "LOW", text: "Lakukan pengukuran insulation resistance (IR test) setiap 6 bulan dan partial discharge test setiap tahun." },
            { priority: "LOW", text: "Periksa dan bersihkan bushing, radiator, dan oli trafo secara berkala sesuai jadwal PM." },
          ].map((rec, i) => {
            const c = rec.priority === "HIGH" ? "#ff4444" : rec.priority === "MEDIUM" ? "#ffb400" : "#00d4aa";
            return (
              <div key={i} style={{ display: "flex", gap: 12, padding: "10px 14px", background: isDark ? "rgba(0,30,70,0.4)" : "rgba(0,60,150,0.04)", borderRadius: 8, borderLeft: `3px solid ${c}` }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: c, flexShrink: 0, marginTop: 2, letterSpacing: 1 }}>{rec.priority}</span>
                <span style={{ fontSize: 13, color: bg.text, lineHeight: 1.5 }}>{rec.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};
