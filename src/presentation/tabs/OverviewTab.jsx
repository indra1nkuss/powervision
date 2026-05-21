import { useState } from "react";
import { KPICard } from "../components/KPICard";
import { SectionHeader } from "../components/SectionHeader";
import { COMPLIANCE_LIMITS } from "../../core/domain/constants/ColumnPatterns";

export const OverviewTab = ({ stats, data, trafoKVA, fileName, peakTrafoLoading, isDark, bg, measureMode }) => {
  const [showReportMenu, setShowReportMenu] = useState(false);
  const [selectedShift, setSelectedShift] = useState(8);

  // Perhitungan Estimasi Konsumsi
  const avgkW = stats?.avgkW || 0;
  const totalKwh = stats?.totalKwh || 0;
  
  let dataHours = 24;
  if (data && data.length > 1) {
    const first = data[0]?.timestamp ? new Date(data[0].timestamp) : null;
    const last = data[data.length - 1]?.timestamp ? new Date(data[data.length - 1].timestamp) : null;
    if (first && last && !isNaN(first) && !isNaN(last)) {
      const diffMs = Math.abs(last - first);
      dataHours = Math.max(0.25, diffMs / 3600000);
    }
  }

  const kwhPerJam = (dataHours > 0 && totalKwh > 0) ? (totalKwh / dataHours) : avgkW;
  const projectedDailyKwh = kwhPerJam * selectedShift;
  const projectedMonthlyKwh = projectedDailyKwh * 22; // Asumsi 22 hari kerja

  // NEMA MG-1 Motor Derating berdasarkan ketidakseimbangan arus
  const imbalance = stats?.maxImbalance || 0;
  const nemaDerating = (() => {
    // NEMA MG-1 Derating Curve (per tabel standar)
    if (imbalance <= 1) return { factor: 1.00, pct: 100, level: "normal", label: "✅ Aman — Tidak ada derating" };
    if (imbalance <= 2) return { factor: 0.97, pct: 97, level: "normal", label: "✅ Aman — Derate 3%" };
    if (imbalance <= 3) return { factor: 0.94, pct: 94, level: "warning", label: "⚠️ Perhatian — Derate 6%" };
    if (imbalance <= 4) return { factor: 0.89, pct: 89, level: "warning", label: "⚠️ Waspada — Derate 11%" };
    if (imbalance <= 5) return { factor: 0.82, pct: 82, level: "warning", label: "⚠️ Kritis — Derate 18%" };
    if (imbalance <= 6) return { factor: 0.75, pct: 75, level: "critical", label: "🔴 Berbahaya — Derate 25%" };
    return { factor: 0.00, pct: 0, level: "critical", label: "🚨 TIDAK AMAN — Motor jangan dioperasikan!" };
  })();
  const deratedMaxPower = stats?.peakkW ? (stats.peakkW * nemaDerating.factor) : null;

  const handleDownload = () => {
    if (!data || data.length === 0) return;
    
    // Choose 7 representative rows from start to finish
    const n = data.length;
    const sampleRows = [];
    const step = (n - 1) / 6;
    for (let i = 0; i < 7; i++) {
      const idx = Math.min(n - 1, Math.round(i * step));
      sampleRows.push(data[idx]);
    }
    
    // Calculate values
    const limits = {
      voltage: { min: COMPLIANCE_LIMITS.voltage.minTolerated, max: COMPLIANCE_LIMITS.voltage.maxTolerated },
      pf: COMPLIANCE_LIMITS.powerFactor.minimum,
      thdv: COMPLIANCE_LIMITS.thdVoltage.safeLimit,
      thdi: COMPLIANCE_LIMITS.thdCurrent.safeLimit,
      imbalance: COMPLIANCE_LIMITS.currentImbalance.maxAllowed,
      loading: COMPLIANCE_LIMITS.transformer.normalLoading
    };
    
    const avgV = stats.avgVoltage || 0;
    const avgI = stats.avgCurrent || 0;
    const avgkW = stats.avgkW || 0;
    const peakkW = stats.peakkW || 0;
    const peakkVA = stats.peakkVA || 0;
    const avgPF = stats.avgPF || 0;
    const avgTHDV = stats.avgTHDV || 0;
    const avgTHDI = stats.avgTHDI || 0;
    const maxImb = stats.maxImbalance || 0;
    const totalKwh = stats.totalKwh || 0;
    const peakLoad = trafoKVA && peakkVA ? (peakkVA / trafoKVA) * 100 : 0;
    
    const vComply = avgV >= limits.voltage.min && avgV <= limits.voltage.max;
    const pfComply = avgPF >= limits.pf;
    const thdvComply = avgTHDV < limits.thdv;
    const thdiComply = avgTHDI < limits.thdi;
    const imbComply = maxImb < limits.imbalance;
    const loadComply = peakLoad < limits.loading;
    
    // Construct remarks & recommendations
    const remarks = [];
    if (!vComply) remarks.push(`- Tegangan supply PLN berada di luar batas ideal nominal ±5% (${limits.voltage.min}-${limits.voltage.max}V). Lakukan penyesuaian Tap Changer trafo.`);
    if (!pfComply) remarks.push("- Faktor daya berada di bawah standar minimum PLN 0.85. Diperlukan penambahan/perbaikan Capacitor Bank untuk menghindari denda kVARh.");
    if (!thdvComply) remarks.push("- Harmonik tegangan (THDV) melebihi batas IEEE 519 (5%). Risiko panas berlebih pada komponen elektronik sensitif.");
    if (!thdiComply) remarks.push("- Harmonik arus (THDI) melebihi batas safe limit 15%. Indikasi beban non-linear tinggi. Rekomendasi: Pasang Harmonic Filter.");
    if (!imbComply) remarks.push("- Ketidakseimbangan beban arus melebihi standar NEMA (10%). Segera lakukan balancing beban antar fasa (L1, L2, L3) di panel utama.");
    if (peakLoad > 100) remarks.push("- Beban trafo OVERLOAD (>100%). Sangat kritis! Risiko pemutusan tiba-tiba dan kerusakan isolasi trafo. Lakukan load shedding.");
    else if (peakLoad > 80) remarks.push("- Beban trafo mendekati kapasitas penuh (>80%). Diperlukan manajemen beban atau peningkatan kapasitas trafo.");
    
    if (remarks.length === 0) {
      remarks.push("- Semua parameter operasional memenuhi batas standar PLN, IEEE 519-2014, NEMA MG-1, dan ISO 50001.");
      remarks.push("- Lakukan pemeliharaan rutin preventif pada sistem panel distribusi utama.");
    }
    
    // Construct HTML Word Document
    let sampleTable = `<table>
      <thead>
        <tr><th>No.</th><th>Base Timestamp</th><th>Tegangan(V)</th><th>Arus(A)</th><th>Daya Aktif(kW)</th><th>Energi Aktif(kWh)</th><th>CosPhi</th><th>THD V(%)</th><th>THD I(%)</th></tr>
      </thead>
      <tbody>`;
    sampleRows.forEach((r, index) => {
      sampleTable += `<tr>
        <td>${index + 1}</td>
        <td>${String(r.timestamp).slice(0, 19)}</td>
        <td>${r.avgV ? r.avgV.toFixed(1) : "N/A"}</td>
        <td>${r.avgI ? r.avgI.toFixed(2) : "N/A"}</td>
        <td>${r.activePow ? r.activePow.toFixed(1) : "N/A"}</td>
        <td>${r.kwh !== undefined && r.kwh !== null ? r.kwh.toFixed(2) : "N/A"}</td>
        <td>${r.pf ? r.pf.toFixed(3) : "N/A"}</td>
        <td>${r.thdV ? r.thdV.toFixed(2) : "N/A"}</td>
        <td>${r.thdI ? r.thdI.toFixed(2) : "N/A"}</td>
      </tr>`;
    });
    sampleTable += `</tbody></table>`;

    const docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>Laporan Audit Energi</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; color: #333; line-height: 1.5; }
        h1 { font-size: 16pt; color: #0050c8; border-bottom: 2px solid #0050c8; padding-bottom: 5px; text-align: center; }
        h2 { font-size: 14pt; color: #0050c8; margin-top: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 15px; }
        th, td { border: 1px solid #ccc; padding: 6px; text-align: left; }
        th { background-color: #f0f4fb; color: #0050c8; }
        .pass { color: #00a000; font-weight: bold; }
        .fail { color: #cc0000; font-weight: bold; }
      </style>
      </head>
      <body>
        <h1>POWERVISION INDUSTRIAL ENERGY AUDIT REPORT</h1>
        <p>Laporan audit kelistrikan industri ini dihasilkan secara otomatis berdasarkan pembacaan aktual data power analyzer.</p>
        
        <h2>Rincian Proyek</h2>
        <ul>
          <li><strong>Nama File Sumber:</strong> ${fileName || "Aktual Power Analyzer Export"}</li>
          <li><strong>Tanggal Audit:</strong> ${new Date().toLocaleString("id-ID")}</li>
          <li><strong>Kapasitas Trafo:</strong> ${trafoKVA} kVA</li>
          <li><strong>Standar Referensi:</strong> ISO 50001 (EnMS), PLN (SPLN 1:1995), IEEE 519-2014, NEMA MG-1</li>
        </ul>

        <h2>1. Representasi Data Pengukuran (7 Sampel Data)</h2>
        ${sampleTable}

        <h2>2. Ringkasan & Rata-rata Akumulatif (Summary)</h2>
        <table>
          <thead>
            <tr><th>Parameter Kelistrikan</th><th>Nilai Aktual</th><th>Satuan</th><th>Batas Standar / Referensi Audit</th></tr>
          </thead>
          <tbody>
            <tr><td>Rata-rata Tegangan (AVG V)</td><td>${avgV.toFixed(1)}</td><td>V</td><td>${limits.voltage.min} - ${limits.voltage.max} V (PLN SPLN 1:1995)</td></tr>
            <tr><td>Rata-rata Arus (AVG I)</td><td>${avgI.toFixed(1)}</td><td>A</td><td>Rata-rata beban 3-fase</td></tr>
            <tr><td>Rata-rata Daya Aktif</td><td>${avgkW.toFixed(1)}</td><td>kW</td><td>Operasional baseline daya</td></tr>
            <tr><td>Beban Daya Puncak</td><td>${peakkW.toFixed(1)}</td><td>kW</td><td>Konsumsi beban tertinggi</td></tr>
            <tr><td>Pembebanan Puncak Trafo</td><td>${peakLoad.toFixed(1)}</td><td>%</td><td>Max &lt; 80% (IEEE C57.91 / ISO 50001)</td></tr>
            <tr><td>Rata-rata Faktor Daya (PF)</td><td>${avgPF.toFixed(3)}</td><td>-</td><td>Min 0.85 (PLN)</td></tr>
            <tr><td>Rata-rata THD Tegangan</td><td>${avgTHDV.toFixed(2)}</td><td>%</td><td>Max 5.0% (IEEE 519-2014)</td></tr>
            <tr><td>Rata-rata THD Arus</td><td>${avgTHDI.toFixed(2)}</td><td>%</td><td>Max 15.0% (IEEE 519-2014)</td></tr>
            <tr><td>Ketidakseimbangan Arus</td><td>${maxImb.toFixed(1)}</td><td>%</td><td>Max 10.0% (NEMA MG-1)</td></tr>
            <tr><td>Total Konsumsi Energi</td><td>${totalKwh.toFixed(1)}</td><td>kWh</td><td>Baseline Pemakaian Energi</td></tr>
          </tbody>
        </table>

        <h2>3. Penilaian Kepatuhan Standar & Audit</h2>
        <ul>
          <li>Kepatuhan Tegangan PLN (${limits.voltage.min}-${limits.voltage.max}V): <span class="${vComply ? 'pass' : 'fail'}">${vComply ? 'MEMENUHI' : 'TIDAK MEMENUHI'}</span></li>
          <li>Kepatuhan Faktor Daya PLN (>= 0.85): <span class="${pfComply ? 'pass' : 'fail'}">${pfComply ? 'MEMENUHI' : 'TIDAK MEMENUHI'}</span></li>
          <li>Kepatuhan THD Tegangan IEEE 519 (&lt; 5%): <span class="${thdvComply ? 'pass' : 'fail'}">${thdvComply ? 'MEMENUHI' : 'TIDAK MEMENUHI'}</span></li>
          <li>Kepatuhan THD Arus IEEE 519 (&lt; 15%): <span class="${thdiComply ? 'pass' : 'fail'}">${thdiComply ? 'MEMENUHI' : 'TIDAK MEMENUHI'}</span></li>
          <li>Kepatuhan Penyeimbangan Arus NEMA: <span class="${imbComply ? 'pass' : 'fail'}">${imbComply ? 'MEMENUHI' : 'TIDAK MEMENUHI'}</span></li>
          <li>Kepatuhan Pembebanan Trafo (Ideal): <span class="${loadComply ? 'pass' : 'fail'}">${loadComply ? 'MEMENUHI' : 'TIDAK MEMENUHI'}</span></li>
        </ul>

        <h2>4. Keterangan & Rekomendasi Audit Energi</h2>
        <p><strong>Aktivitas Audit:</strong></p>
        <ul>
          ${remarks.map(rm => `<li>${rm.replace("- ", "")}</li>`).join("")}
        </ul>
        <p><strong>Rekomendasi Tambahan ISO 50001:</strong></p>
        <ol>
          <li>Menetapkan data di atas sebagai Baseline Energi (EnB) baru untuk melacak peningkatan efisiensi tahunan.</li>
          <li>Lakukan audit energi berkala menggunakan platform PowerVision setiap 6 bulan.</li>
          <li>Pertimbangkan penggantian lampu penerangan pabrik ke LED hemat energi dan gunakan Variable Speed Drive (VSD) untuk beban motor induksi besar guna meminimalkan lonjakan arus startup.</li>
        </ol>
        
        <br><br>
        <p style="text-align: center; color: #666; font-size: 9pt;">Generated by PowerVision Industrial Electrical Auditor &bull; www.powervision.id</p>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', docHtml], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Audit_Energi_${fileName ? fileName.replace(".csv", "") : "PowerVision"}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadMesin = () => {
    if (!data || data.length === 0) return;

    // Ambil 5 baris sample data mentah (awal hingga akhir)
    const n = data.length;
    const sampleRows = [];
    const step = n > 1 ? (n - 1) / 4 : 0;
    for (let i = 0; i < 5; i++) {
      const idx = Math.min(n - 1, Math.round(i * step));
      if (data[idx]) sampleRows.push(data[idx]);
    }

    let sampleTable = `<table>
      <thead>
        <tr><th>No.</th><th>Timestamp</th><th>Tegangan (V)</th><th>Arus (A)</th><th>Daya Aktif (kW)</th><th>Energi Aktif (kWh)</th><th>CosPhi</th><th>THD V (%)</th><th>THD I (%)</th></tr>
      </thead>
      <tbody>`;
    sampleRows.forEach((r, index) => {
      sampleTable += `<tr>
        <td>${index + 1}</td>
        <td>${r.timestamp ? String(r.timestamp).slice(0, 19) : "N/A"}</td>
        <td>${r.avgV ? r.avgV.toFixed(1) : "N/A"}</td>
        <td>${r.avgI ? r.avgI.toFixed(2) : "N/A"}</td>
        <td>${r.activePow ? r.activePow.toFixed(1) : "N/A"}</td>
        <td>${r.kwh !== undefined && r.kwh !== null ? r.kwh.toFixed(2) : "N/A"}</td>
        <td>${r.pf ? r.pf.toFixed(3) : "N/A"}</td>
        <td>${r.thdV ? r.thdV.toFixed(2) : "N/A"}</td>
        <td>${r.thdI ? r.thdI.toFixed(2) : "N/A"}</td>
      </tr>`;
    });
    sampleTable += `</tbody></table>`;

    const peakkW = stats.peakkW || 0;
    const avgkVA = stats.avgkVA || 0;
    const avgPF = stats.avgPF || 0;
    const avgV = stats.avgVoltage || 0;
    const avgI = stats.avgCurrent || 0;
    const avgTHDV = stats.avgTHDV || 0;
    const avgTHDI = stats.avgTHDI || 0;
    const maxImb = stats.maxImbalance || 0;
    const kvarPerJam = avgkVA > 0 && avgPF > 0 ? (avgkVA * Math.sqrt(1 - avgPF * avgPF)) : 0;

    // Kalkulasi per shift
    const shifts = [8, 16, 24];
    const shiftData = shifts.map(s => ({
      jam: s,
      label: s === 8 ? "1 Shift (8 Jam)" : s === 16 ? "2 Shift (16 Jam)" : "3 Shift (24 Jam / Full)",
      kwh: kwhPerJam * s,
      kvarh: kvarPerJam * s,
      peakkWh: (peakkW / avgkW > 0 ? peakkW / avgkW : 1) * kwhPerJam * s
    }));

    const shiftRows = shiftData.map(s =>
      `<tr><td>${s.label}</td><td>${s.kwh.toFixed(1)}</td><td>${s.kvarh.toFixed(1)}</td><td>${(s.kwh * 1.467).toFixed(0)}</td></tr>`
    ).join("");

    const pfComply = avgPF >= COMPLIANCE_LIMITS.powerFactor.minimum;
    const thdvComply = avgTHDV < COMPLIANCE_LIMITS.thdVoltage.safeLimit;
    const thdiComply = avgTHDI < COMPLIANCE_LIMITS.thdCurrent.safeLimit;
    const imbComply = maxImb < COMPLIANCE_LIMITS.currentImbalance.maxAllowed;

    const docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>Laporan Pengukuran Mesin</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; color: #333; line-height: 1.5; }
        h1 { font-size: 16pt; color: #0050c8; border-bottom: 2px solid #0050c8; padding-bottom: 5px; text-align: center; }
        h2 { font-size: 13pt; color: #0050c8; margin-top: 20px; border-left: 4px solid #0050c8; padding-left: 8px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 15px; }
        th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
        th { background-color: #e8f0fe; color: #0050c8; font-weight: bold; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .pass { color: #00a000; font-weight: bold; }
        .fail { color: #cc0000; font-weight: bold; }
        .highlight { background-color: #e8f0fe; font-weight: bold; }
        .footer { text-align: center; color: #888; font-size: 9pt; margin-top: 20px; }
      </style>
      </head>
      <body>
        <h1>⚙️ POWERVISION — LAPORAN PENGUKURAN MESIN</h1>
        <p style="text-align:center; color:#666;">Laporan konsumsi energi dan kondisi kelistrikan mesin industri berbasis data aktual power analyzer</p>

        <h2>📋 Rincian Pengukuran Mesin</h2>
        <table>
          <tr><th>Parameter</th><th>Nilai</th></tr>
          <tr><td>Nama File Sumber</td><td>${fileName || "Aktual Power Analyzer"}</td></tr>
          <tr><td>Tanggal Laporan</td><td>${new Date().toLocaleString("id-ID")}</td></tr>
          <tr><td>Durasi Data Terukur</td><td>${dataHours.toFixed(1)} Jam</td></tr>
          <tr><td>Standar Referensi</td><td>IEEE 519-2014 | NEMA MG-1 | PLN SPLN 1:1995</td></tr>
        </table>

        <h2>📊 Cuplikan Data Mentah (5 Sampel)</h2>
        ${sampleTable}

        <h2>⚡ Parameter Kelistrikan Aktual Mesin</h2>
        <table>
          <thead><tr><th>Parameter</th><th>Rata-rata</th><th>Puncak (Peak)</th><th>Satuan</th></tr></thead>
          <tbody>
            <tr class="highlight"><td>Tegangan Supply (AVG V)</td><td>${avgV.toFixed(1)}</td><td>—</td><td>V</td></tr>
            <tr><td>Arus Mesin (AVG I)</td><td>${avgI.toFixed(2)}</td><td>—</td><td>A</td></tr>
            <tr class="highlight"><td>Daya Aktif (kW)</td><td>${avgkW.toFixed(2)}</td><td>${peakkW.toFixed(2)}</td><td>kW</td></tr>
            <tr><td>Daya Semu (kVA)</td><td>${avgkVA.toFixed(2)}</td><td>—</td><td>kVA</td></tr>
            <tr class="highlight"><td>Faktor Daya (Cos φ)</td><td>${avgPF.toFixed(3)}</td><td>—</td><td>—</td></tr>
            <tr><td>THD Tegangan</td><td>${avgTHDV.toFixed(2)}</td><td>—</td><td>%</td></tr>
            <tr><td>THD Arus</td><td>${avgTHDI.toFixed(2)}</td><td>—</td><td>%</td></tr>
            <tr><td>Ketidakseimbangan Arus (Max)</td><td>${maxImb.toFixed(1)}</td><td>—</td><td>%</td></tr>
          </tbody>
        </table>

        <h2>🔋 Konsumsi Energi Per Jam</h2>
        <p style="font-size: 10pt; color: #444; background: #fffde7; padding: 6px; border-left: 3px solid #fbc02d;">
          <i>* Metode Kalkulasi kWh/jam: Jika parameter Energi Aktif (kWh) tersedia di raw data, maka <b>Total Konsumsi (ΔkWh) dibagi dengan durasi jam terukur</b>. Namun jika raw data hanya menampilkan Daya (kW) tanpa kolom akumulasi energi, maka sistem menggunakan besaran <b>Rata-rata Daya Aktif (avg kW)</b> sebagai estimasi konsumsi per jam (karena daya 1 kW secara konstan setara dengan 1 kWh).</i>
        </p>
        <table>
          <thead><tr><th>Parameter Energi</th><th>Nilai</th><th>Satuan</th></tr></thead>
          <tbody>
            <tr class="highlight"><td><b>Total Konsumsi Aktif (kWh/jam)</b></td><td><b>${kwhPerJam.toFixed(2)}</b></td><td>kWh/jam</td></tr>
            <tr><td>Konsumsi Reaktif (kVARh/jam)</td><td>${kvarPerJam.toFixed(2)}</td><td>kVARh/jam</td></tr>
            <tr><td>Estimasi Biaya per Jam *)</td><td>${(kwhPerJam * 1.467).toFixed(0)}</td><td>Rp (@ Rp 1.467/kWh)</td></tr>
            <tr><td>Total Terukur (${dataHours.toFixed(1)} jam)</td><td>${totalKwh.toFixed(1)}</td><td>kWh</td></tr>
          </tbody>
        </table>
        <p style="font-size:9pt; color:#888;">*) Estimasi menggunakan tarif industri I-3 PLN (Rp 1.467/kWh). Sesuaikan dengan golongan tarif aktual.</p>

        <h2>📅 Proyeksi Konsumsi Per Shift Kerja</h2>
        <table>
          <thead><tr><th>Skenario Shift</th><th>Estimasi Konsumsi (kWh)</th><th>Konsumsi Reaktif (kVARh)</th><th>Estimasi Biaya (Rp)</th></tr></thead>
          <tbody>${shiftRows}</tbody>
        </table>

        <h2>✅ Status Kepatuhan Standar Mesin</h2>
        <table>
          <thead><tr><th>Parameter</th><th>Nilai Aktual</th><th>Batas Standar</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Faktor Daya (Cos φ)</td><td>${avgPF.toFixed(3)}</td><td>&gt;= 0.85 (PLN)</td><td class="${pfComply ? 'pass' : 'fail'}">${pfComply ? '✓ MEMENUHI' : '✗ TIDAK MEMENUHI'}</td></tr>
            <tr><td>THD Tegangan</td><td>${avgTHDV.toFixed(2)}%</td><td>&lt; 5.0% (IEEE 519)</td><td class="${thdvComply ? 'pass' : 'fail'}">${thdvComply ? '✓ MEMENUHI' : '✗ TIDAK MEMENUHI'}</td></tr>
            <tr><td>THD Arus</td><td>${avgTHDI.toFixed(2)}%</td><td>&lt; 15.0% (IEEE 519)</td><td class="${thdiComply ? 'pass' : 'fail'}">${thdiComply ? '✓ MEMENUHI' : '✗ TIDAK MEMENUHI'}</td></tr>
            <tr><td>Ketidakseimbangan Arus</td><td>${maxImb.toFixed(1)}%</td><td>&lt; 10.0% (NEMA MG-1)</td><td class="${imbComply ? 'pass' : 'fail'}">${imbComply ? '✓ MEMENUHI' : '✗ TIDAK MEMENUHI'}</td></tr>
          </tbody>
        </table>

        <h2>⚙️ NEMA MG-1 — Analisa Derating Motor (Berdasarkan Ketidakseimbangan Arus)</h2>
        <p style="font-size: 10pt; color: #444; background: #fff8e1; padding: 8px; border-left: 3px solid #ffa000;">
          <i>Standar NEMA MG-1 mensyaratkan derating kapasitas motor listrik ketika terdeteksi ketidakseimbangan arus antar fasa. Derating bertujuan melindungi motor dari overheating dan kerusakan isolasi akibat arus negatif-urutan yang dihasilkan oleh kondisi tidak seimbang.</i>
        </p>
        <table>
          <thead><tr><th>Parameter Analisa Motor</th><th>Nilai</th><th>Keterangan</th></tr></thead>
          <tbody>
            <tr class="highlight"><td><b>Ketidakseimbangan Arus Terukur</b></td><td><b>${maxImb.toFixed(1)}%</b></td><td>Nilai aktual dari data raw</td></tr>
            <tr><td>Batas Aman NEMA MG-1</td><td>&lt; 1%</td><td>Tidak ada derating</td></tr>
            <tr><td>Batas Toleransi NEMA MG-1</td><td>&lt; 5%</td><td>Derate bertahap hingga 18%</td></tr>
            <tr class="${imbComply ? '' : 'fail'}"><td><b>Status Kepatuhan</b></td><td><b>${imbComply ? '✓ MEMENUHI' : '✗ TIDAK MEMENUHI'}</b></td><td>NEMA MG-1 Section 12.45</td></tr>
          </tbody>
        </table>
        <table style="margin-top:8px;">
          <thead><tr><th>% Imbalance</th><th>Faktor Derating</th><th>Kapasitas Motor</th><th>Keterangan</th></tr></thead>
          <tbody>
            <tr style="${maxImb <= 1 ? 'background:#e8f5e9;font-weight:bold;' : ''}"><td>0 – 1%</td><td>100%</td><td>Penuh</td><td>✅ Aman — Tidak ada derating</td></tr>
            <tr style="${maxImb > 1 && maxImb <= 2 ? 'background:#e8f5e9;font-weight:bold;' : ''}"><td>1 – 2%</td><td>97%</td><td>97%</td><td>✅ Aman — Derate 3%</td></tr>
            <tr style="${maxImb > 2 && maxImb <= 3 ? 'background:#fffde7;font-weight:bold;' : ''}"><td>2 – 3%</td><td>94%</td><td>94%</td><td>⚠️ Perhatian — Derate 6%</td></tr>
            <tr style="${maxImb > 3 && maxImb <= 4 ? 'background:#fffde7;font-weight:bold;' : ''}"><td>3 – 4%</td><td>89%</td><td>89%</td><td>⚠️ Waspada — Derate 11%</td></tr>
            <tr style="${maxImb > 4 && maxImb <= 5 ? 'background:#fff3e0;font-weight:bold;' : ''}"><td>4 – 5%</td><td>82%</td><td>82%</td><td>⚠️ Kritis — Derate 18%</td></tr>
            <tr style="${maxImb > 5 && maxImb <= 6 ? 'background:#ffebee;font-weight:bold;' : ''}"><td>5 – 6%</td><td>75%</td><td>75%</td><td>🔴 Berbahaya — Derate 25%</td></tr>
            <tr style="${maxImb > 6 ? 'background:#ffebee;font-weight:bold;color:#c62828;' : ''}"><td>&gt; 6%</td><td>0%</td><td>—</td><td>🚨 TIDAK AMAN — Stop operasi motor!</td></tr>
          </tbody>
        </table>
        <p style="font-size:10pt; margin-top:8px;">
          <b>Nilai Aktual pada Kondisi Data Ini:</b><br>
          Ketidakseimbangan = <b>${maxImb.toFixed(1)}%</b> → Faktor Derating = <b>${imbComply ? (maxImb <= 2 ? '97-100%' : maxImb <= 3 ? '94%' : maxImb <= 4 ? '89%' : maxImb <= 5 ? '82%' : '75%') : '0% (STOP)'}</b><br>
          Estimasi Kapasitas Aman Motor (dari Peak ${avgkW.toFixed(1)} kW): <b>${(avgkW * (maxImb > 6 ? 0 : maxImb > 5 ? 0.75 : maxImb > 4 ? 0.82 : maxImb > 3 ? 0.89 : maxImb > 2 ? 0.94 : 0.97)).toFixed(1)} kW</b>
        </p>

        <br><br>
        <p class="footer">Generated by PowerVision Industrial Electrical Auditor &bull; www.powervision.id</p>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', docHtml], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Mesin_${fileName ? fileName.replace(".csv", "") : "PowerVision"}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <SectionHeader icon="📊" title="KPI Summary" sub="Parameter utama sistem kelistrikan" isDark={isDark} bg={bg} />
        {/* REPORT MENU */}
        <div style={{ position: "relative", display: "flex", gap: 12, alignItems: "center" }}>
          
          {/* Kalkulasi UI untuk Mode Mesin */}
          {measureMode === 'mesin' && (
            <div style={{
              display: "flex", gap: 16, background: isDark ? "rgba(0,160,80,0.15)" : "#e8fdf2",
              border: `1px solid ${isDark ? "rgba(0,160,80,0.4)" : "#a3ecc8"}`,
              borderRadius: 8, padding: "6px 14px", alignItems: "center"
            }}>
              <div style={{ fontSize: 11, color: bg.text }}>
                <span style={{ color: bg.muted, marginRight: 4 }}>Per Jam:</span>
                <b style={{ color: isDark ? "#00d478" : "#008040" }}>{kwhPerJam.toFixed(1)} kWh</b>
              </div>
              <div style={{ width: 1, height: 20, background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }} />
              <div style={{ fontSize: 11, color: bg.text }}>
                <span style={{ color: bg.muted, marginRight: 4 }}>Per Hari ({selectedShift}j):</span>
                <b style={{ color: isDark ? "#00d478" : "#008040" }}>{projectedDailyKwh.toFixed(1)} kWh</b>
              </div>
              <div style={{ width: 1, height: 20, background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }} />
              <div style={{ fontSize: 11, color: bg.text }}>
                <span style={{ color: bg.muted, marginRight: 4 }}>Per Bulan (22hr):</span>
                <b style={{ color: isDark ? "#00d478" : "#008040" }}>{projectedMonthlyKwh.toFixed(1)} kWh</b>
              </div>
            </div>
          )}

          {/* Shift selector - show only if hovered area */}
          {measureMode === 'mesin' && (
            <select
              value={selectedShift}
              onChange={(e) => setSelectedShift(Number(e.target.value))}
              style={{
                background: isDark ? "rgba(0,20,50,0.8)" : "#fff",
                border: `1px solid ${isDark ? "rgba(0,150,255,0.3)" : "rgba(0,80,180,0.2)"}`,
                borderRadius: 8,
                padding: "7px 10px",
                color: bg.text,
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600
              }}
            >
              <option value={8}>⏱ Shift 1 (8 Jam)</option>
              <option value={16}>⏱ Shift 2 (16 Jam)</option>
              <option value={24}>⏱ Full Day (24 Jam)</option>
            </select>
          )}
          {measureMode !== 'mesin' && (
            <button
              onClick={handleDownload}
              style={{
                background: "linear-gradient(135deg,#0050c8,#0080ff)",
                border: "none",
                borderRadius: 8,
                padding: "8px 14px",
                color: "#fff",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: 12,
                boxShadow: "0 0 10px rgba(0,80,200,0.4)",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: 6
              }}
            >
              🔌 Laporan Trafo
            </button>
          )}
          <button
            onClick={handleDownloadMesin}
            style={{
              background: "linear-gradient(135deg,#00a050,#00d478)",
              border: "none",
              borderRadius: 8,
              padding: "8px 14px",
              color: "#fff",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 12,
              boxShadow: "0 0 10px rgba(0,180,80,0.4)",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: 6
            }}
          >
            ⚙️ Laporan Mesin
          </button>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 32 }}>
        <KPICard
          title="Avg Voltage"
          value={stats.avgVoltage}
          unit="V"
          icon="⚡"
          status={stats.avgVoltage ? (stats.avgVoltage >= COMPLIANCE_LIMITS.voltage.minStable && stats.avgVoltage <= COMPLIANCE_LIMITS.voltage.maxStable ? "normal" : (stats.avgVoltage >= COMPLIANCE_LIMITS.voltage.minTolerated && stats.avgVoltage <= COMPLIANCE_LIMITS.voltage.maxTolerated) ? "warning" : "critical") : "info"}
          sub={`Range: ${stats.avgVoltage ? `${COMPLIANCE_LIMITS.voltage.minStable}-${COMPLIANCE_LIMITS.voltage.maxStable}V (ideal)` : "N/A"}`}
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="Avg Current"
          value={stats.avgCurrent}
          unit="A"
          icon="🌊"
          status="info"
          sub="3-phase average"
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="Avg Active Power"
          value={stats.avgkW}
          unit="kW"
          icon="🔋"
          status="info"
          sub={`Peak: ${stats.peakkW ? stats.peakkW.toFixed(1) : "N/A"} kW`}
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="Peak Load"
          value={stats.peakkW}
          unit="kW"
          icon="📈"
          status={measureMode === 'mesin' ? "info" : (peakTrafoLoading ? (peakTrafoLoading > COMPLIANCE_LIMITS.transformer.highLoading ? "critical" : peakTrafoLoading > COMPLIANCE_LIMITS.transformer.normalLoading ? "warning" : "normal") : "info")}
          sub={measureMode === 'mesin' ? "Max Peak kW Mesin" : (peakTrafoLoading ? `${peakTrafoLoading.toFixed(1)}% trafo load` : "Set trafo kVA")}
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="Total Energy"
          value={stats.totalKwh}
          unit="kWh"
          icon="⚡"
          status="info"
          sub="Net consumption"
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="Power Factor"
          value={stats.avgPF}
          unit=""
          icon="🎯"
          status={stats.avgPF ? (stats.avgPF >= COMPLIANCE_LIMITS.powerFactor.excellent ? "normal" : stats.avgPF >= COMPLIANCE_LIMITS.powerFactor.minimum ? "warning" : "critical") : "info"}
          sub={stats.avgPF ? (stats.avgPF >= COMPLIANCE_LIMITS.powerFactor.excellent ? "✓ Excellent" : stats.avgPF >= COMPLIANCE_LIMITS.powerFactor.minimum ? "⚠ Good" : "✗ Poor") : ""}
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="THD Voltage"
          value={stats.avgTHDV}
          unit="%"
          icon="〰️"
          status={stats.avgTHDV ? (stats.avgTHDV < COMPLIANCE_LIMITS.thdVoltage.safeLimit ? "normal" : stats.avgTHDV < COMPLIANCE_LIMITS.thdVoltage.elevatedLimit ? "warning" : "critical") : "info"}
          sub={`IEEE 519: <${COMPLIANCE_LIMITS.thdVoltage.safeLimit}%`}
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="THD Current"
          value={stats.avgTHDI}
          unit="%"
          icon="🌀"
          status={stats.avgTHDI ? (stats.avgTHDI < COMPLIANCE_LIMITS.thdCurrent.safeLimit ? "normal" : stats.avgTHDI < COMPLIANCE_LIMITS.thdCurrent.elevatedLimit ? "warning" : "critical") : "info"}
          sub={`IEEE 519: <${COMPLIANCE_LIMITS.thdCurrent.safeLimit}%`}
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="Frequency"
          value={stats.avgFreq}
          unit="Hz"
          icon="〜"
          status={stats.avgFreq ? (stats.avgFreq >= COMPLIANCE_LIMITS.frequency.minNormal && stats.avgFreq <= COMPLIANCE_LIMITS.frequency.maxNormal ? "normal" : "warning") : "info"}
          sub={`PLN: ${COMPLIANCE_LIMITS.frequency.minNormal}–${COMPLIANCE_LIMITS.frequency.maxNormal}Hz`}
          isDark={isDark}
          bg={bg}
        />
        <KPICard
          title="Current Imbalance"
          value={stats.maxImbalance}
          unit="%"
          icon="⚖️"
          status={stats.maxImbalance ? (stats.maxImbalance < COMPLIANCE_LIMITS.currentImbalance.idealLimit ? "normal" : stats.maxImbalance < COMPLIANCE_LIMITS.currentImbalance.maxAllowed ? "warning" : "critical") : "info"}
          sub={measureMode === 'mesin' && stats.maxImbalance
            ? `Derate Motor: ${nemaDerating.pct}% (NEMA MG-1)`
            : `Max unbalance (NEMA <${COMPLIANCE_LIMITS.currentImbalance.maxAllowed}%)`
          }
          isDark={isDark}
          bg={bg}
        />
      </div>

      {/* QUICK SUMMARY */}
      <SectionHeader icon="✅" title="System Status Summary" sub="Ringkasan kondisi sistem berdasarkan standar IEEE / PLN" isDark={isDark} bg={bg} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 10, marginBottom: 32 }}>
        {[
          { label: "Supply Voltage", ok: stats.avgVoltage && stats.avgVoltage >= COMPLIANCE_LIMITS.voltage.minTolerated && stats.avgVoltage <= COMPLIANCE_LIMITS.voltage.maxTolerated, na: !stats.avgVoltage, detail: stats.avgVoltage ? `${stats.avgVoltage.toFixed(1)}V` : "N/A" },
          { label: "Power Factor", ok: stats.avgPF && stats.avgPF >= COMPLIANCE_LIMITS.powerFactor.minimum, na: !stats.avgPF, detail: stats.avgPF ? stats.avgPF.toFixed(3) : "N/A" },
          { label: "THD Voltage", ok: stats.avgTHDV && stats.avgTHDV < COMPLIANCE_LIMITS.thdVoltage.safeLimit, na: !stats.avgTHDV, detail: stats.avgTHDV ? `${stats.avgTHDV.toFixed(2)}%` : "N/A" },
          { label: "THD Current", ok: stats.avgTHDI && stats.avgTHDI < COMPLIANCE_LIMITS.thdCurrent.safeLimit, na: !stats.avgTHDI, detail: stats.avgTHDI ? `${stats.avgTHDI.toFixed(2)}%` : "N/A" },
          { label: "Frequency", ok: stats.avgFreq && stats.avgFreq >= COMPLIANCE_LIMITS.frequency.minNormal && stats.avgFreq <= COMPLIANCE_LIMITS.frequency.maxNormal, na: !stats.avgFreq, detail: stats.avgFreq ? `${stats.avgFreq.toFixed(2)}Hz` : "N/A" },
          { label: "Current Balance", ok: stats.maxImbalance && stats.maxImbalance < COMPLIANCE_LIMITS.currentImbalance.maxAllowed, na: !stats.maxImbalance, detail: stats.maxImbalance ? `${stats.maxImbalance.toFixed(1)}%` : "N/A" },
          { label: measureMode === 'mesin' ? "Peak Power" : "Trafo Loading", ok: measureMode === 'mesin' ? true : (peakTrafoLoading && peakTrafoLoading < COMPLIANCE_LIMITS.transformer.normalLoading), na: measureMode === 'mesin' ? false : !peakTrafoLoading, detail: measureMode === 'mesin' ? `${stats.peakkW?.toFixed(1)} kW` : (peakTrafoLoading ? `${peakTrafoLoading.toFixed(1)}%` : "Set kVA") },
        ].map(item => {
          const color = item.na ? "#4a6a9a" : item.ok ? "#00d4aa" : "#ff6644";
          return (
            <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: isDark ? "rgba(0,20,50,0.7)" : "#fff", border: `1px solid ${color}30`, borderRadius: 8 }}>
              <div style={{ fontSize: 18 }}>{item.na ? "⚪" : item.ok ? "✅" : "❌"}</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: bg.text }}>{item.label}</div>
                <div style={{ fontSize: 11, color }}>{item.detail}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* NEMA MG-1 DERATING BLOCK — khusus mode mesin */}
      {measureMode === 'mesin' && stats.maxImbalance && (
        <div style={{
          background: imbalance > 5
            ? (isDark ? "rgba(255,30,30,0.1)" : "#fff0f0")
            : imbalance > 2
              ? (isDark ? "rgba(255,160,0,0.1)" : "#fffbe6")
              : (isDark ? "rgba(0,200,100,0.08)" : "#f0fdf4"),
          border: `1px solid ${imbalance > 5 ? "rgba(255,80,80,0.4)" : imbalance > 2 ? "rgba(255,160,0,0.4)" : "rgba(0,200,100,0.3)"}`,
          borderRadius: 12,
          padding: "20px 24px",
          marginBottom: 24
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: imbalance > 5 ? "#ff4444" : imbalance > 2 ? "#ffb400" : "#00c878", marginBottom: 6 }}>
                ⚙️ NEMA MG-1 — Analisa Ketidakseimbangan Arus Motor
              </div>
              <div style={{ fontSize: 12, color: bg.muted, marginBottom: 8 }}>
                Standar NEMA MG-1 mensyaratkan derating kapasitas motor jika ketidakseimbangan arus terdeteksi.
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: bg.text, marginBottom: 4 }}>
                Ketidakseimbangan Terukur: <span style={{ color: imbalance > 5 ? "#ff4444" : imbalance > 2 ? "#ffb400" : "#00c878" }}>{imbalance.toFixed(1)}%</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: bg.text, marginBottom: 4 }}>
                Status Derating: <span style={{ color: imbalance > 5 ? "#ff4444" : imbalance > 2 ? "#ffb400" : "#00c878" }}>{nemaDerating.label}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: bg.text }}>
                Faktor Derating Motor: <span style={{ color: imbalance > 5 ? "#ff4444" : "#00c878" }}>{nemaDerating.pct}% dari kapasitas nominal</span>
              </div>
              {deratedMaxPower && (
                <div style={{ fontSize: 13, color: bg.muted, marginTop: 4 }}>
                  Estimasi Batas Beban Aman: <b style={{ color: bg.text }}>{deratedMaxPower.toFixed(1)} kW</b> (dari Peak {stats.peakkW?.toFixed(1)} kW)
                </div>
              )}
            </div>
            <div style={{ textAlign: "center", minWidth: 100 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: imbalance > 5 ? "#ff4444" : imbalance > 2 ? "#ffb400" : "#00c878" }}>
                {nemaDerating.pct}%
              </div>
              <div style={{ fontSize: 10, color: bg.muted, textTransform: "uppercase", letterSpacing: 1 }}>Kapasitas Motor</div>
              <div style={{ fontSize: 9, color: bg.muted }}>Setelah Derating</div>
            </div>
          </div>
          {imbalance > 2 && (
            <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`, fontSize: 12, color: bg.muted }}>
              💡 <b>Rekomendasi NEMA MG-1:</b> {imbalance > 6
                ? "HENTIKAN operasi motor segera. Ketidakseimbangan >6% sangat merusak motor (overheating, kerusakan isolasi). Lakukan balancing beban antar fasa sebelum menghidupkan motor kembali."
                : imbalance > 4
                  ? "Segera lakukan pengecekan dan penyeimbangan distribusi beban di panel utama. Operasi berkepanjangan akan menyebabkan overheat dan memperpendek umur motor secara signifikan."
                  : "Lakukan monitoring dan penyeimbangan beban antar fasa. Pertimbangkan pemasangan Load Balancer atau redistribusi beban secara periodik."
              }
            </div>
          )}
        </div>
      )}
    </>
  );
};
