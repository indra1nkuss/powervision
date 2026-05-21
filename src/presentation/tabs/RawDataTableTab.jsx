
import { SectionHeader } from "../components/SectionHeader";

export const RawDataTableTab = ({
  tableSearch,
  setTableSearch,
  setTablePage,
  tablePage,
  tableData,
  PAGE_SIZE,
  tablePage_,
  isDark,
  bg
}) => {
  const totalPages = Math.ceil(tableData.length / PAGE_SIZE) || 1;

  return (
    <>
      <SectionHeader icon="🗃️" title="Raw Data Table" sub={`${tableData.length} rows total`} />
      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <input
          value={tableSearch}
          onChange={(e) => {
            setTableSearch(e.target.value);
            setTablePage(0);
          }}
          placeholder="🔍 Search by timestamp..."
          style={{
            flex: 1,
            padding: "8px 14px",
            background: isDark ? "rgba(0,40,100,0.4)" : "#f0f4fb",
            border: `1px solid ${bg.border}`,
            borderRadius: 8,
            color: bg.text,
            fontSize: 13
          }}
        />
        <span style={{ fontSize: 12, color: bg.muted, alignSelf: "center", flexShrink: 0 }}>
          Page {tablePage + 1} / {totalPages}
        </span>
        <button
          onClick={() => setTablePage((p) => Math.max(0, p - 1))}
          disabled={tablePage === 0}
          style={{
            padding: "8px 14px",
            background: isDark ? "rgba(0,100,200,0.2)" : "rgba(0,80,180,0.1)",
            border: `1px solid ${bg.border}`,
            borderRadius: 6,
            color: bg.text,
            cursor: tablePage === 0 ? "not-allowed" : "pointer",
            opacity: tablePage === 0 ? 0.5 : 1,
            fontSize: 12
          }}
        >
          ← Prev
        </button>
        <button
          onClick={() => setTablePage((p) => Math.min(totalPages - 1, p + 1))}
          disabled={tablePage >= totalPages - 1}
          style={{
            padding: "8px 14px",
            background: isDark ? "rgba(0,100,200,0.2)" : "rgba(0,80,180,0.1)",
            border: `1px solid ${bg.border}`,
            borderRadius: 6,
            color: bg.text,
            cursor: tablePage >= totalPages - 1 ? "not-allowed" : "pointer",
            opacity: tablePage >= totalPages - 1 ? 0.5 : 1,
            fontSize: 12
          }}
        >
          Next →
        </button>
      </div>
      <div style={{ overflowX: "auto", borderRadius: 12, border: `1px solid ${bg.border}` }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, minWidth: 900 }}>
          <thead>
            <tr style={{ background: isDark ? "rgba(0,50,120,0.4)" : "rgba(0,80,180,0.08)", position: "sticky", top: 0 }}>
              {["#", "Timestamp", "V-avg(V)", "I-avg(A)", "kW", "kVA", "PF", "Freq(Hz)", "THD-V%", "THD-I%", "kWh"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "10px 12px",
                    textAlign: "right",
                    color: isDark ? "#6a9fd8" : "#0050c8",
                    fontWeight: 600,
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                    whiteSpace: "nowrap"
                  }}
                >
                  {h === "#" || h === "Timestamp" ? <span style={{ textAlign: "left", display: "block" }}>{h}</span> : h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tablePage_.map((row, i) => (
              <tr
                key={row.index}
                style={{
                  borderTop: `1px solid ${bg.border}`,
                  background: i % 2 === 0 ? "transparent" : isDark ? "rgba(0,30,70,0.25)" : "rgba(0,60,150,0.02)"
                }}
              >
                <td style={{ padding: "8px 12px", color: bg.muted, fontSize: 10 }}>{tablePage * PAGE_SIZE + i + 1}</td>
                <td style={{ padding: "8px 12px", color: bg.text, whiteSpace: "nowrap", fontFamily: "monospace", fontSize: 10 }}>
                  {String(row.timestamp).slice(0, 19)}
                </td>
                {[row.avgV, row.avgI, row.activePow, row.apparentPow, row.pf, row.freq, row.thdV, row.thdI, row.kwh].map((v, j) => (
                  <td
                    key={j}
                    style={{
                      padding: "8px 12px",
                      textAlign: "right",
                      fontFamily: "monospace",
                      color: v === null ? bg.muted : bg.text
                    }}
                  >
                    {v !== null ? v.toFixed(j === 4 ? 3 : 2) : "—"}
                  </td>
                ))}
              </tr>
            ))}
            {tablePage_.length === 0 && (
              <tr>
                <td colSpan={11} style={{ textAlign: "center", padding: 20, color: bg.muted }}>
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};
