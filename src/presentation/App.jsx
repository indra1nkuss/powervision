import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Papa from "papaparse";
import { ParseCSVData, detectColumns } from "../core/usecases/ParseCSVData";
import { ComputeKPIStats } from "../core/usecases/ComputeKPIStats";
import { GenerateEngineeringInsights, GetTransformerStatus } from "../core/usecases/AnalyzeCompliance";

import { StatusBadge } from "./components/StatusBadge";
import { OverviewTab } from "./tabs/OverviewTab";
import { ChartsTab } from "./tabs/ChartsTab";
import { AnalysisTab } from "./tabs/AnalysisTab";
import { TransformerTab } from "./tabs/TransformerTab";
import { RawDataTableTab } from "./tabs/RawDataTableTab";

// ── SAMPLE CSV GENERATOR ──────────────────────────────────────────────
function generateSampleCSV() {
  const headers = [
    "Timestamp",
    "Phase-neutral voltage L1N",
    "Phase-neutral voltage L2N",
    "Phase-neutral voltage L3N",
    "Current L1",
    "Current L2",
    "Current L3",
    "Active power III (kW)",
    "Apparent power III (kVA)",
    "Power factor",
    "Frequency (Hz)",
    "Distortion in voltage (%)",
    "Distortion in current (%)",
    "Active energy T1 (kWh)"
  ];
  const rows = [headers.join(",")];
  let kwh = 1000, kw, t = new Date("2024-01-15T08:00:00");
  for (let i = 0; i < 96; i++) {
    const h = t.getHours();
    const basekW = h >= 8 && h <= 17 ? 420 + Math.random() * 80 : h >= 18 && h <= 21 ? 380 + Math.random() * 60 : 180 + Math.random() * 40;
    kw = basekW + (Math.random() - 0.5) * 20;
    const pf = 0.93 + Math.random() * 0.05;
    const kva = kw / pf;
    const vBase = 220 + (Math.random() - 0.5) * 4;
    const iBase = (kva * 1000) / (Math.sqrt(3) * vBase);
    const row = [
      t.toISOString().slice(0, 19).replace("T", " "),
      (vBase + (Math.random() - 0.5) * 1.5).toFixed(1),
      (vBase + (Math.random() - 0.5) * 1.5).toFixed(1),
      (vBase + (Math.random() - 0.5) * 1.5).toFixed(1),
      (iBase * (1 + (Math.random() - 0.5) * 0.04)).toFixed(2),
      (iBase * (1 + (Math.random() - 0.5) * 0.04)).toFixed(2),
      (iBase * (1 + (Math.random() - 0.5) * 0.04)).toFixed(2),
      kw.toFixed(2),
      kva.toFixed(2),
      pf.toFixed(3),
      (50 + (Math.random() - 0.5) * 0.3).toFixed(2),
      (2 + Math.random() * 2).toFixed(2),
      (8 + Math.random() * 5).toFixed(2),
      (kwh += kw * (15 / 60)).toFixed(2)
    ];
    rows.push(row.join(","));
    t = new Date(t.getTime() + 15 * 60000);
  }
  return rows.join("\n");
}

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [data, setData] = useState(null);
  const [stats, setStats] = useState(null);
  const [colMap, setColMap] = useState(null);
  const [fileName, setFileName] = useState("");
  const [uploadTime, setUploadTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [trafoKVA, setTrafoKVA] = useState(630);
  const [activeTab, setActiveTab] = useState("overview");
  const [tableSearch, setTableSearch] = useState("");
  const [tablePage, setTablePage] = useState(0);
  const [clock, setClock] = useState(new Date());
  const [chartRange, setChartRange] = useState([0, 100]);
  const [measureMode, setMeasureMode] = useState(null); // null = belum pilih, 'trafo' | 'mesin'
  const fileRef = useRef();

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const processCSV = useCallback((text, name) => {
    setLoading(true);
    setTimeout(() => {
      // Robust pre-processing to skip metadata headers in industrial CSV exports
      let cleanText = text;
      const lines = text.split(/\r?\n/);
      
      let headerIndex = 0;
      for (let i = 0; i < Math.min(15, lines.length); i++) {
        const line = lines[i].toLowerCase();
        // Check if this line looks like a CSV header row (contains date/time keys AND some separator)
        if ((line.includes("date") || line.includes("time") || line.includes("timestamp") || line.includes("jam") || line.includes("waktu") || line.includes("tanggal")) &&
            (line.includes(";") || line.includes(",") || line.includes("\t"))) {
          headerIndex = i;
          break;
        }
      }
      
      if (headerIndex > 0) {
        cleanText = lines.slice(headerIndex).join("\n");
      }
      
      // Auto-detect delimiter from the identified header line
      const headerLine = lines[headerIndex] || "";
      let delimiter = ",";
      if (headerLine.includes(";")) delimiter = ";";
      else if (headerLine.includes("\t")) delimiter = "\t";
      
      const result = Papa.parse(cleanText, { 
        header: true, 
        skipEmptyLines: true, 
        dynamicTyping: false,
        delimiter: delimiter
      });
      
      const headers = result.meta.fields || [];
      const map = detectColumns(headers);
      
      // Clean Architecture Use Cases logic orchestration
      const parsedData = ParseCSVData(result.data, map);
      const computedStats = ComputeKPIStats(parsedData);
      
      setColMap(map);
      setData(parsedData);
      setStats(computedStats);
      setFileName(name);
      setUploadTime(new Date().toLocaleString("id-ID"));
      setLoading(false);
    }, 600);
  }, []);

  const handleFile = useCallback((file) => {
    if (!file || !file.name.endsWith(".csv")) {
      alert("Hanya file .csv yang didukung!");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => processCSV(e.target.result, file.name);
    reader.readAsText(file);
  }, [processCSV]);

  const loadSample = useCallback(() => {
    processCSV(generateSampleCSV(), "demo_powervision_export.csv");
  }, [processCSV]);

  const status = useMemo(() => (stats ? GetTransformerStatus(stats, trafoKVA) : null), [stats, trafoKVA]);
  const analysis = useMemo(() => (stats ? GenerateEngineeringInsights(stats, trafoKVA) : []), [stats, trafoKVA]);

  const chartData = useMemo(() => {
    if (!data) return [];
    const n = data.length;
    const start = Math.floor((chartRange[0] / 100) * n);
    const end = Math.floor((chartRange[1] / 100) * n);
    return data.slice(start, end).map((r) => ({
      ...r,
      label: String(r.timestamp).slice(0, 16)
    }));
  }, [data, chartRange]);

  const tableData = useMemo(() => {
    if (!data) return [];
    return data.filter((r) => {
      const s = tableSearch.toLowerCase();
      return !s || String(r.timestamp).toLowerCase().includes(s);
    });
  }, [data, tableSearch]);

  const PAGE_SIZE = 20;
  const tablePage_ = useMemo(() => tableData.slice(tablePage * PAGE_SIZE, (tablePage + 1) * PAGE_SIZE), [tableData, tablePage]);

  const trafoLoading = useMemo(() => {
    if (!stats || !trafoKVA || !stats.avgkVA) return null;
    return (stats.avgkVA / trafoKVA) * 100;
  }, [stats, trafoKVA]);

  const peakTrafoLoading = useMemo(() => {
    if (!stats || !trafoKVA || !stats.peakkVA) return null;
    return (stats.peakkVA / trafoKVA) * 100;
  }, [stats, trafoKVA]);

  const isDark = theme === "dark";

  const bg = isDark
    ? { page: "#020c1e", surface: "rgba(0,20,50,0.8)", card: "rgba(0,15,40,0.9)", border: "rgba(0,100,200,0.2)", text: "#c8d8f0", muted: "#4a6a9a" }
    : { page: "#f0f4fb", surface: "rgba(255,255,255,0.9)", card: "#fff", border: "rgba(0,80,180,0.15)", text: "#1a2a4a", muted: "#6080a0" };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "charts", label: "Charts" },
    { id: "analysis", label: "Analysis" },
    ...(measureMode === 'trafo' ? [{ id: "transformer", label: "Transformer" }] : []),
    { id: "data", label: "Raw Data" }
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: isDark ? "linear-gradient(135deg,#020c1e 0%,#020918 40%,#031226 100%)" : "#ecf0f9",
        fontFamily: "'Segoe UI',system-ui,sans-serif",
        color: bg.text,
        transition: "background 0.3s ease"
      }}
    >
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes scan { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes glow { 0%,100%{box-shadow:0 0 8px rgba(0,200,255,0.3)} 50%{box-shadow:0 0 20px rgba(0,200,255,0.6)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: rgba(0,20,50,0.5); }
        ::-webkit-scrollbar-thumb { background: rgba(0,150,255,0.4); border-radius: 3px; }
        input, select, button { font-family: inherit; }
      `}</style>

      {/* SCAN LINE (dark only) */}
      {isDark && (
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, background: "repeating-linear-gradient(0deg,rgba(0,200,255,0.015) 0px,transparent 1px,transparent 3px)", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: "100%", height: 3, background: "linear-gradient(180deg,transparent,rgba(0,200,255,0.06),transparent)", animation: "scan 8s linear infinite", top: 0 }} />
        </div>
      )}

      {/* HEADER */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: isDark ? "rgba(2,10,25,0.95)" : "rgba(240,244,251,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${bg.border}`,
          padding: "0 24px",
          transition: "background 0.3s ease, border-color 0.3s ease"
        }}
      >
        <div style={{ maxWidth: 1400, margin: "0 auto", height: 64, display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg,#0050c8,#00c8ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚡</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: isDark ? "#00d4ff" : "#0050c8", letterSpacing: 1 }}>
                POWER<span style={{ color: isDark ? "#fff" : "#1a2a4a" }}>VISION</span>
              </div>
              <div style={{ fontSize: 10, color: bg.muted, letterSpacing: 2, textTransform: "uppercase" }}>Industrial Monitor</div>
            </div>
          </div>
          <div style={{ flex: 1 }} />
          {status && <StatusBadge status={status} />}
          <div style={{ fontSize: 12, color: bg.muted, fontFamily: "monospace" }}>{clock.toLocaleTimeString("id-ID")}</div>
          <button
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            style={{
              background: isDark ? "rgba(0,100,200,0.2)" : "rgba(0,80,160,0.1)",
              border: `1px solid ${bg.border}`,
              borderRadius: 8,
              padding: "6px 12px",
              color: bg.text,
              cursor: "pointer",
              fontSize: 13,
              transition: "all 0.2s"
            }}
          >
            {isDark ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 24px 48px", position: "relative", zIndex: 1 }}>
        {/* FILE INFO BAR */}
        {data && (
          <div
            style={{
              background: isDark ? "rgba(0,50,120,0.25)" : "rgba(0,80,180,0.08)",
              border: `1px solid ${isDark ? "rgba(0,150,255,0.3)" : "rgba(0,80,180,0.2)"}`,
              borderRadius: 10,
              padding: "10px 20px",
              marginBottom: 20,
              display: "flex",
              flexWrap: "wrap",
              gap: 20,
              alignItems: "center",
              fontSize: 12
            }}
          >
            <span>
              📁 <strong style={{ color: isDark ? "#00d4ff" : "#0050c8" }}>{fileName}</strong>
            </span>
            <span style={{ color: bg.muted }}>|</span>
            <span>🕐 {uploadTime}</span>
            <span style={{ color: bg.muted }}>|</span>
            <span>
              📊 <strong>{data.length}</strong> rows
            </span>
            <span style={{ color: bg.muted }}>|</span>
            <span>
              🔍 Columns mapped: <strong>{Object.keys(colMap || {}).length}</strong>
            </span>
            <div style={{ flex: 1 }} />
            <button
              onClick={() => {
                setData(null);
                setStats(null);
                setFileName("");
              }}
              style={{
                background: "rgba(255,50,50,0.1)",
                border: "1px solid rgba(255,50,50,0.3)",
                borderRadius: 6,
                padding: "4px 12px",
                color: "#ff6666",
                cursor: "pointer",
                fontSize: 11
              }}
            >
              ✕ Clear
            </button>
          </div>
        )}

        {/* MODE SELECTION SCREEN */}
        {!data && !loading && !measureMode && (
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 420,
            gap: 32,
            padding: "40px 20px"
          }}>
            <div style={{ textAlign: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>⚡</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: isDark ? "#00d4ff" : "#0050c8", letterSpacing: 0.5 }}>Pilih Mode Pengukuran</div>
              <div style={{ fontSize: 13, color: bg.muted, marginTop: 6 }}>Pilih jenis laporan yang akan dihasilkan berdasarkan data CSV power analyzer Anda</div>
            </div>
            <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
              {/* TRAFO */}
              <button
                onClick={() => setMeasureMode('trafo')}
                style={{
                  background: isDark ? "rgba(0,20,60,0.9)" : "#fff",
                  border: `2px solid rgba(0,120,255,0.4)`,
                  borderRadius: 20,
                  padding: "32px 40px",
                  cursor: "pointer",
                  textAlign: "center",
                  width: 260,
                  transition: "all 0.25s",
                  boxShadow: isDark ? "0 8px 32px rgba(0,80,200,0.25)" : "0 8px 32px rgba(0,80,200,0.1)"
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.border = "2px solid #00a0ff";
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = isDark ? "0 16px 40px rgba(0,100,255,0.4)" : "0 16px 40px rgba(0,80,200,0.2)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.border = "2px solid rgba(0,120,255,0.4)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = isDark ? "0 8px 32px rgba(0,80,200,0.25)" : "0 8px 32px rgba(0,80,200,0.1)";
                }}
              >
                <div style={{ fontSize: 52, marginBottom: 14 }}>🔌</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: isDark ? "#00d4ff" : "#0050c8", marginBottom: 8 }}>Pengukuran Trafo</div>
                <div style={{ fontSize: 12, color: bg.muted, lineHeight: 1.6 }}>Analisis beban, loading profile, efisiensi transformator distribusi. Laporan audit berbasis IEEE C57.91 & ISO 50001.</div>
                <div style={{
                  marginTop: 18,
                  background: "linear-gradient(135deg,#0050c8,#00a0ff)",
                  borderRadius: 8,
                  padding: "8px 0",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 0.5
                }}>Pilih Mode Ini →</div>
              </button>
              {/* MESIN */}
              <button
                onClick={() => setMeasureMode('mesin')}
                style={{
                  background: isDark ? "rgba(0,30,20,0.9)" : "#fff",
                  border: `2px solid rgba(0,160,80,0.4)`,
                  borderRadius: 20,
                  padding: "32px 40px",
                  cursor: "pointer",
                  textAlign: "center",
                  width: 260,
                  transition: "all 0.25s",
                  boxShadow: isDark ? "0 8px 32px rgba(0,160,80,0.2)" : "0 8px 32px rgba(0,160,80,0.1)"
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.border = "2px solid #00d478";
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = isDark ? "0 16px 40px rgba(0,200,80,0.35)" : "0 16px 40px rgba(0,160,80,0.2)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.border = "2px solid rgba(0,160,80,0.4)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = isDark ? "0 8px 32px rgba(0,160,80,0.2)" : "0 8px 32px rgba(0,160,80,0.1)";
                }}
              >
                <div style={{ fontSize: 52, marginBottom: 14 }}>⚙️</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: isDark ? "#00d478" : "#00a050", marginBottom: 8 }}>Pengukuran Mesin</div>
                <div style={{ fontSize: 12, color: bg.muted, lineHeight: 1.6 }}>Konsumsi energi mesin per jam & per shift (8/16/24 jam). Laporan berbasis IEEE 519-2014, NEMA MG-1, PLN.</div>
                <div style={{
                  marginTop: 18,
                  background: "linear-gradient(135deg,#00a050,#00d478)",
                  borderRadius: 8,
                  padding: "8px 0",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 0.5
                }}>Pilih Mode Ini →</div>
              </button>
            </div>
          </div>
        )}

        {/* UPLOAD AREA — tampil setelah mode dipilih */}
        {!data && !loading && measureMode && (
          <div
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files[0]);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            style={{
              border: `2px dashed ${dragging ? "#00d4ff" : isDark ? "rgba(0,150,255,0.3)" : "rgba(0,80,180,0.3)"}`,
              borderRadius: 16,
              padding: "60px 40px",
              textAlign: "center",
              marginBottom: 24,
              cursor: "pointer",
              transition: "all 0.3s",
              background: dragging ? "rgba(0,100,255,0.08)" : "transparent",
              animation: dragging ? "glow 1s infinite" : "none"
            }}
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
            <div style={{ fontSize: 48, marginBottom: 16 }}>📂</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: isDark ? "#00d4ff" : "#0050c8", marginBottom: 8 }}>
              {measureMode === 'trafo' ? '🔌 Upload CSV — Mode Trafo' : '⚙️ Upload CSV — Mode Mesin'}
            </div>
            <div style={{ fontSize: 13, color: bg.muted, marginBottom: 24 }}>
              {measureMode === 'trafo'
                ? 'Mode Trafo — Analisis loading, THD, PF untuk audit transformator distribusi'
                : 'Mode Mesin — Kalkulasi konsumsi per jam & shift (8/16/24 jam) untuk mesin industri'}
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fileRef.current?.click();
                }}
                style={{
                  background: "linear-gradient(135deg,#0050c8,#00a0ff)",
                  border: "none",
                  borderRadius: 8,
                  padding: "10px 24px",
                  color: "#fff",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 14
                }}
              >
                📁 Browse File
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMeasureMode(null);
                  setData(null);
                  setStats(null);
                  setFileName("");
                }}
                style={{
                  background: "rgba(100,100,100,0.1)",
                  border: `1px solid ${isDark ? "rgba(150,150,150,0.3)" : "rgba(100,100,100,0.2)"}`,
                  borderRadius: 8,
                  padding: "10px 18px",
                  color: bg.muted,
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 13
                }}
              >
                ← Ganti Mode
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  loadSample();
                }}
                style={{
                  background: "rgba(0,200,100,0.1)",
                  border: "1px solid rgba(0,200,100,0.4)",
                  borderRadius: 8,
                  padding: "10px 24px",
                  color: "#00c864",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 13
                }}
              >
                🧪 Load Demo Data
              </button>
            </div>
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div style={{ textAlign: "center", padding: "80px 40px" }}>
            <div style={{ fontSize: 48, marginBottom: 16, animation: "pulse 1s infinite" }}>⚡</div>
            <div style={{ fontSize: 18, color: isDark ? "#00d4ff" : "#0050c8", marginBottom: 8 }}>Parsing CSV...</div>
            <div style={{ fontSize: 13, color: bg.muted }}>Menganalisa data electrical power monitoring</div>
          </div>
        )}

        {/* MAIN DASHBOARD */}
        {data && stats && (
          <>
            {/* TABS */}
            <div style={{ display: "flex", gap: 4, marginBottom: 24, borderBottom: `1px solid ${bg.border}` }}>
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    padding: "10px 20px",
                    background: "none",
                    border: "none",
                    borderBottom: `2px solid ${activeTab === t.id ? "#00d4ff" : "transparent"}`,
                    color: activeTab === t.id ? (isDark ? "#00d4ff" : "#0050c8") : bg.muted,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: activeTab === t.id ? 700 : 400,
                    transition: "all 0.2s",
                    letterSpacing: 0.5
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB VIEWS */}
            {activeTab === "overview" && (
              <OverviewTab 
                stats={stats} 
                data={data} 
                trafoKVA={trafoKVA} 
                fileName={fileName} 
                peakTrafoLoading={peakTrafoLoading} 
                isDark={isDark} 
                bg={bg}
                measureMode={measureMode}
              />
            )}

            {activeTab === "charts" && (
              <ChartsTab
                chartRange={chartRange}
                setChartRange={setChartRange}
                chartData={chartData}
                isDark={isDark}
                bg={bg}
              />
            )}

            {activeTab === "analysis" && (
              <AnalysisTab analysis={analysis} stats={stats} peakTrafoLoading={peakTrafoLoading} isDark={isDark} bg={bg} measureMode={measureMode} />
            )}

            {activeTab === "transformer" && (
              <TransformerTab
                stats={stats}
                trafoKVA={trafoKVA}
                setTrafoKVA={setTrafoKVA}
                trafoLoading={trafoLoading}
                peakTrafoLoading={peakTrafoLoading}
                isDark={isDark}
                bg={bg}
              />
            )}

            {activeTab === "data" && (
              <RawDataTableTab
                tableSearch={tableSearch}
                setTableSearch={setTableSearch}
                setTablePage={setTablePage}
                tablePage={tablePage}
                tableData={tableData}
                PAGE_SIZE={PAGE_SIZE}
                tablePage_={tablePage_}
                isDark={isDark}
                bg={bg}
              />
            )}
          </>
        )}

        {/* FOOTER */}
        <div style={{ marginTop: 48, paddingTop: 20, borderTop: `1px solid ${bg.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: bg.muted }}>
          <div>PowerVision Industrial Dashboard • Electrical Power Monitoring System</div>
          <div>IEEE 519-2014 • IEC 61000 • PLN Standard</div>
        </div>
      </div>
    </div>
  );
}
