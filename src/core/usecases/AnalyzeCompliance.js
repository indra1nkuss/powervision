// Use Case: AnalyzeCompliance
// Evaluates measured statistics against standard thresholds to generate engineering insights and transformer health status

import { COMPLIANCE_LIMITS } from "../domain/constants/ColumnPatterns";

export function GenerateEngineeringInsights(stats, trafoKVA) {
  const insights = [];
  const limits = COMPLIANCE_LIMITS;

  if (stats.avgVoltage !== null) {
    const v = stats.avgVoltage;
    if (v >= limits.voltage.minStable && v <= limits.voltage.maxStable) {
      insights.push({
        type: "success",
        icon: "⚡",
        title: "Tegangan Stabil",
        msg: `Rata-rata tegangan ${v.toFixed(1)}V berada dalam rentang standar PLN ±5% (${limits.voltage.minStable}–${limits.voltage.maxStable}V). Kualitas supply power sangat baik.`
      });
    } else if (v < limits.voltage.minTolerated || v > limits.voltage.maxTolerated) {
      insights.push({
        type: "critical",
        icon: "🔴",
        title: "Tegangan Abnormal",
        msg: `Rata-rata tegangan ${v.toFixed(1)}V melebihi batas toleransi PLN (${limits.voltage.minTolerated}–${limits.voltage.maxTolerated}V). Segera periksa supply PLN dan kondisi trafo distribusi.`
      });
    } else {
      insights.push({
        type: "warning",
        icon: "⚠️",
        title: "Tegangan Mendekati Batas",
        msg: `Tegangan ${v.toFixed(1)}V mendekati batas toleransi. Monitor secara berkala dan periksa tap changer trafo.`
      });
    }
  }

  if (stats.avgPF !== null) {
    const pf = stats.avgPF;
    if (pf >= limits.powerFactor.excellent) {
      insights.push({
        type: "success",
        icon: "✅",
        title: "Power Factor Excellent",
        msg: `Power factor rata-rata ${pf.toFixed(3)} menunjukkan efisiensi sistem sangat baik (>= ${limits.powerFactor.excellent}). Tidak diperlukan pemasangan kapasitor bank.`
      });
    } else if (pf >= limits.powerFactor.minimum) {
      insights.push({
        type: "warning",
        icon: "⚠️",
        title: "Power Factor Perlu Perhatian",
        msg: `Power factor ${pf.toFixed(3)} masih acceptable namun ada ruang untuk perbaikan. Pertimbangkan pemasangan kapasitor bank untuk meningkatkan efisiensi.`
      });
    } else {
      insights.push({
        type: "critical",
        icon: "🔴",
        title: "Power Factor Buruk",
        msg: `Power factor ${pf.toFixed(3)} di bawah standar minimum ${limits.powerFactor.minimum}. Segera pasang kapasitor bank — denda PLN kVARh mungkin berlaku.`
      });
    }
  }

  if (stats.avgTHDV !== null) {
    const thd = stats.avgTHDV;
    if (thd < limits.thdVoltage.safeLimit) {
      insights.push({
        type: "success",
        icon: "📊",
        title: "THD Tegangan Aman",
        msg: `THD voltage ${thd.toFixed(2)}% berada di bawah batas IEEE 519-2014 (${limits.thdVoltage.safeLimit}%). Kualitas daya listrik sangat baik.`
      });
    } else if (thd < limits.thdVoltage.elevatedLimit) {
      insights.push({
        type: "warning",
        icon: "⚠️",
        title: "THD Tegangan Elevated",
        msg: `THD voltage ${thd.toFixed(2)}% melebihi batas IEEE 519 (${limits.thdVoltage.safeLimit}%). Investigasi sumber harmonic — kemungkinan dari VFD, UPS, atau beban non-linear.`
      });
    } else {
      insights.push({
        type: "critical",
        icon: "🔴",
        title: "THD Tegangan Tinggi",
        msg: `THD voltage ${thd.toFixed(2)}% sangat tinggi! Berpotensi merusak peralatan sensitif. Pasang harmonic filter segera.`
      });
    }
  }

  if (stats.avgTHDI !== null) {
    const thdi = stats.avgTHDI;
    if (thdi < limits.thdCurrent.safeLimit) {
      insights.push({
        type: "success",
        icon: "📈",
        title: "THD Current dalam Batas IEEE 519",
        msg: `THD current ${thdi.toFixed(2)}% berada di bawah batas IEEE 519-2014 (${limits.thdCurrent.safeLimit}%). Sistem harmonic dalam kondisi baik.`
      });
    } else if (thdi < limits.thdCurrent.elevatedLimit) {
      insights.push({
        type: "warning",
        icon: "⚠️",
        title: "THD Current Tinggi",
        msg: `THD current ${thdi.toFixed(2)}% melebihi batas IEEE 519 (${limits.thdCurrent.safeLimit}%). Investigasi beban non-linear seperti drive, converter, atau rectifier.`
      });
    } else {
      insights.push({
        type: "critical",
        icon: "🔴",
        title: "THD Current Sangat Tinggi",
        msg: `THD current ${thdi.toFixed(2)}% berbahaya! Risiko overheating kabel, transformator, dan motor. Pasang harmonic filter atau active power conditioner.`
      });
    }
  }

  if (stats.maxImbalance !== null) {
    const imb = stats.maxImbalance;
    if (imb < limits.currentImbalance.idealLimit) {
      insights.push({
        type: "success",
        icon: "⚖️",
        title: "Current Balance Sangat Baik",
        msg: `Ketidakseimbangan arus maksimum ${imb.toFixed(1)}% — sistem 3-fase berada dalam kondisi seimbang sangat baik (< ${limits.currentImbalance.idealLimit}%).`
      });
    } else if (imb < limits.currentImbalance.maxAllowed) {
      insights.push({
        type: "warning",
        icon: "⚠️",
        title: "Slight Current Unbalance",
        msg: `Terdapat ketidakseimbangan arus ${imb.toFixed(1)}%. Periksa distribusi beban antar fase untuk menghindari overheating motor dan trafo.`
      });
    } else {
      insights.push({
        type: "critical",
        icon: "🔴",
        title: "Current Unbalance Signifikan",
        msg: `Ketidakseimbangan arus ${imb.toFixed(1)}% di atas batas ${limits.currentImbalance.maxAllowed}%! Redistribusi beban segera diperlukan untuk mencegah kerusakan motor dan trafo.`
      });
    }
  }

  if (trafoKVA && stats.peakkVA) {
    const loading = (stats.peakkVA / trafoKVA) * 100;
    const avgLoading = stats.avgkVA ? (stats.avgkVA / trafoKVA) * 100 : null;
    
    if (loading < limits.transformer.idealLoading) {
      insights.push({
        type: "success",
        icon: "🔋",
        title: "Beban Trafo Sangat Ideal",
        msg: `Peak loading trafo ${loading.toFixed(1)}% (rata-rata ${avgLoading ? avgLoading.toFixed(1)+'%' : 'N/A'}). Sangat ideal — trafo beroperasi efisien dengan margin keamanan penuh.`
      });
    } else if (loading < limits.transformer.normalLoading) {
      insights.push({
        type: "success",
        icon: "🔋",
        title: "Beban Trafo Normal",
        msg: `Peak loading trafo ${loading.toFixed(1)}%. Masih dalam batas aman (< ${limits.transformer.normalLoading}%). Lakukan monitoring berkala untuk growth load.`
      });
    } else if (loading < limits.transformer.highLoading) {
      insights.push({
        type: "warning",
        icon: "⚠️",
        title: "Beban Trafo Tinggi",
        msg: `Peak loading trafo ${loading.toFixed(1)}% mendekati batas kapasitas! Rencanakan upgrade trafo atau load shedding untuk menghindari overload.`
      });
    } else {
      insights.push({
        type: "critical",
        icon: "🔴",
        title: "OVERLOAD TRAFO!",
        msg: `Trafo dalam kondisi OVERLOAD (${loading.toFixed(1)}%)! Risiko trips, kerusakan isolasi, dan kebakaran. Segera lakukan load shedding!`
      });
    }
  }

  if (stats.avgFreq !== null) {
    const f = stats.avgFreq;
    if (f >= limits.frequency.minNormal && f <= limits.frequency.maxNormal) {
      insights.push({
        type: "success",
        icon: "〰️",
        title: "Frekuensi Stabil",
        msg: `Frekuensi rata-rata ${f.toFixed(2)}Hz dalam batas normal PLN (${limits.frequency.minNormal}–${limits.frequency.maxNormal}Hz). Stabilitas grid sangat baik.`
      });
    } else {
      insights.push({
        type: "warning",
        icon: "⚠️",
        title: "Frekuensi Tidak Normal",
        msg: `Frekuensi ${f.toFixed(2)}Hz di luar batas normal. Koordinasikan dengan PLN atau periksa generator/UPS.`
      });
    }
  }

  return insights;
}

export function GetTransformerStatus(stats, trafoKVA) {
  const issues = [];
  const limits = COMPLIANCE_LIMITS;

  if (stats.avgPF !== null && stats.avgPF < limits.powerFactor.minimum) issues.push("critical");
  if (stats.avgTHDV !== null && stats.avgTHDV > limits.thdVoltage.elevatedLimit) issues.push("critical");
  if (stats.avgTHDI !== null && stats.avgTHDI > limits.thdCurrent.elevatedLimit) issues.push("critical");
  if (trafoKVA && stats.peakkVA && (stats.peakkVA / trafoKVA) > 1.0) issues.push("critical");

  if (stats.maxImbalance !== null && stats.maxImbalance > limits.currentImbalance.maxAllowed) issues.push("warning");
  if (stats.avgPF !== null && stats.avgPF < limits.powerFactor.excellent && stats.avgPF >= limits.powerFactor.minimum) issues.push("warning");
  if (stats.avgTHDV !== null && stats.avgTHDV >= limits.thdVoltage.safeLimit) issues.push("warning");
  if (trafoKVA && stats.peakkVA && (stats.peakkVA / trafoKVA) > 0.8) issues.push("warning");

  if (issues.includes("critical")) return "CRITICAL";
  if (issues.includes("warning")) return "WARNING";
  return "NORMAL";
}
