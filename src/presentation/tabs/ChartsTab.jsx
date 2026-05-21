
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { SectionHeader } from "../components/SectionHeader";
import { ChartCard } from "../components/ChartCard";
import { CustomTooltip } from "../components/CustomTooltip";

export const ChartsTab = ({ chartRange, setChartRange, chartData, isDark, bg }) => {
  return (
    <>
      <SectionHeader icon="📈" title="Interactive Charts" sub="Grafik parameter kelistrikan (data subset)" isDark={isDark} bg={bg} />
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 16 }}>
        <label style={{ fontSize: 12, color: bg.muted }}>Data range: {chartRange[0]}% – {chartRange[1]}%</label>
        <input type="range" min={0} max={50} value={chartRange[0]} onChange={e => setChartRange([+e.target.value, chartRange[1]])} style={{ width: 100 }} />
        <input type="range" min={50} max={100} value={chartRange[1]} onChange={e => setChartRange([chartRange[0], +e.target.value])} style={{ width: 100 }} />
        <span style={{ fontSize: 11, color: bg.muted }}>{chartData.length} rows shown</span>
      </div>

      <ChartCard title="⚡ Line Voltage (V)" isDark={isDark} bg={bg}>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#0a2040" : "#e0e8f0"} />
            <XAxis dataKey="label" tick={{ fontSize: 9, fill: bg.muted }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: bg.muted }} domain={["auto", "auto"]} />
            <Tooltip content={<CustomTooltip isDark={isDark} bg={bg} />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {chartData[0]?.vL1 !== undefined && chartData[0]?.vL1 !== null && <Line type="monotone" dataKey="vL1" stroke="#00d4ff" strokeWidth={1.5} dot={false} name="V L1" />}
            {chartData[0]?.vL2 !== undefined && chartData[0]?.vL2 !== null && <Line type="monotone" dataKey="vL2" stroke="#00ff78" strokeWidth={1.5} dot={false} name="V L2" />}
            {chartData[0]?.vL3 !== undefined && chartData[0]?.vL3 !== null && <Line type="monotone" dataKey="vL3" stroke="#ffb400" strokeWidth={1.5} dot={false} name="V L3" />}
            <ReferenceLine y={220} stroke="#00c8ff50" strokeDasharray="3 3" label={{ value: "Nominal (220V)", fontSize: 8, fill: "#00c8ff", position: "insideBottomLeft" }} />
            <ReferenceLine y={198} stroke="#ff444450" strokeDasharray="4 4" label={{ value: "Batas Bawah PLN (198V)", fontSize: 8, fill: "#ff4444", position: "insideBottomLeft" }} />
            <ReferenceLine y={231} stroke="#ffb40050" strokeDasharray="4 4" label={{ value: "Batas Atas PLN (231V)", fontSize: 8, fill: "#ffb400", position: "insideBottomLeft" }} />
            <ReferenceLine y={242} stroke="#ff444460" strokeDasharray="4 4" label={{ value: "Batas Ekstrim ESDM (242V)", fontSize: 8, fill: "#ff4444", position: "insideBottomLeft" }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="🌊 Current (A)" isDark={isDark} bg={bg}>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#0a2040" : "#e0e8f0"} />
            <XAxis dataKey="label" tick={{ fontSize: 9, fill: bg.muted }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: bg.muted }} />
            <Tooltip content={<CustomTooltip isDark={isDark} bg={bg} />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {chartData[0]?.iL1 !== undefined && chartData[0]?.iL1 !== null && <Line type="monotone" dataKey="iL1" stroke="#00d4ff" strokeWidth={1.5} dot={false} name="I L1" />}
            {chartData[0]?.iL2 !== undefined && chartData[0]?.iL2 !== null && <Line type="monotone" dataKey="iL2" stroke="#00ff78" strokeWidth={1.5} dot={false} name="I L2" />}
            {chartData[0]?.iL3 !== undefined && chartData[0]?.iL3 !== null && <Line type="monotone" dataKey="iL3" stroke="#ffb400" strokeWidth={1.5} dot={false} name="I L3" />}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ChartCard title="🔋 Active Power (kW)" isDark={isDark} bg={bg}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gkw" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#0a2040" : "#e0e8f0"} />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: bg.muted }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: bg.muted }} />
              <Tooltip content={<CustomTooltip isDark={isDark} bg={bg} />} />
              <Area type="monotone" dataKey="activePow" stroke="#00d4ff" fill="url(#gkw)" strokeWidth={2} dot={false} name="kW" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="🎯 Power Factor" isDark={isDark} bg={bg}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#0a2040" : "#e0e8f0"} />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: bg.muted }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: bg.muted }} domain={[0.7, 1.0]} />
              <Tooltip content={<CustomTooltip isDark={isDark} bg={bg} />} />
              <Line type="monotone" dataKey="pf" stroke="#00ff78" strokeWidth={2} dot={false} name="PF" />
              <ReferenceLine y={0.95} stroke="#00ff7840" strokeDasharray="4 4" label={{ value: "0.95", fontSize: 9, fill: "#00ff78" }} />
              <ReferenceLine y={0.85} stroke="#ffb40040" strokeDasharray="4 4" label={{ value: "0.85", fontSize: 9, fill: "#ffb400" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="〰️ THD Voltage & Current (%)" isDark={isDark} bg={bg}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#0a2040" : "#e0e8f0"} />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: bg.muted }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: bg.muted }} />
              <Tooltip content={<CustomTooltip isDark={isDark} bg={bg} />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="thdV" stroke="#ffb400" strokeWidth={1.5} dot={false} name="THD-V" />
              <Line type="monotone" dataKey="thdI" stroke="#ff6644" strokeWidth={1.5} dot={false} name="THD-I" />
              <ReferenceLine y={5} stroke="#ffb40040" strokeDasharray="4 4" />
              <ReferenceLine y={15} stroke="#ff664440" strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="⚡ Energy Consumption (kWh)" isDark={isDark} bg={bg}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gkwh" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff78" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ff78" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#0a2040" : "#e0e8f0"} />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: bg.muted }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: bg.muted }} />
              <Tooltip content={<CustomTooltip isDark={isDark} bg={bg} />} />
              <Area type="monotone" dataKey="kwh" stroke="#00ff78" fill="url(#gkwh)" strokeWidth={2} dot={false} name="kWh" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="📊 Load Profile (kW over time)" isDark={isDark} bg={bg}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData.filter((_, i) => i % Math.max(1, Math.floor(chartData.length / 80)) === 0)}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#0a2040" : "#e0e8f0"} />
            <XAxis dataKey="label" tick={{ fontSize: 9, fill: bg.muted }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: bg.muted }} />
            <Tooltip content={<CustomTooltip isDark={isDark} bg={bg} />} />
            <Bar dataKey="activePow" fill="#00d4ff" opacity={0.8} name="kW" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </>
  );
};
