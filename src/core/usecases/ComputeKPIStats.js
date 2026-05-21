// Use Case: ComputeKPIStats
// Computes comprehensive statistics and KPIs across a set of ElectricalMeasurements

export function ComputeKPIStats(data) {
  if (!data || data.length === 0) return null;

  const avg = (arr) => {
    const f = arr.filter(x => x !== null && x !== undefined);
    return f.length ? f.reduce((a, b) => a + b, 0) / f.length : null;
  };

  const max = (arr) => {
    const f = arr.filter(x => x !== null && x !== undefined);
    return f.length ? Math.max(...f) : null;
  };

  const min = (arr) => {
    const f = arr.filter(x => x !== null && x !== undefined);
    return f.length ? Math.min(...f) : null;
  };

  const calculateTotalEnergy = () => {
    // Standar IEC 61557-12 untuk Power Metering Devices
    const kwhArr = data.map(r => r.kwh).filter(x => x !== null && x !== undefined);
    
    if (kwhArr.length > 1) {
      // Deteksi apakah data bersifat Akumulatif (Meter Register)
      let isAccumulative = true;
      for (let i = 1; i < kwhArr.length; i++) {
        if (kwhArr[i] < kwhArr[i-1]) {
          isAccumulative = false;
          break;
        }
      }

      if (isAccumulative && (kwhArr[kwhArr.length - 1] - kwhArr[0] > 0)) {
        // Metode 1: Pengurangan Register (Paling Akurat - Mencegah error pembulatan interval)
        return kwhArr[kwhArr.length - 1] - kwhArr[0];
      } else {
        // Metode 2: Summation / Penjumlahan per Interval (Jika alat ukur me-reset kWh per log)
        return kwhArr.reduce((sum, val) => sum + val, 0);
      }
    }

    // Metode 3: Riemann Sum Integration (Jika file CSV tidak punya kolom kWh sama sekali)
    // Menghitung luasan area di bawah kurva Daya Aktif (kW) terhadap Waktu
    const validPowerRows = data.filter(r => r.activePow !== null && r.activePow !== undefined && r.timestamp);
    if (validPowerRows.length > 1) {
      let integratedKwh = 0;
      for (let i = 1; i < validPowerRows.length; i++) {
        const p1 = validPowerRows[i-1].activePow;
        const p2 = validPowerRows[i].activePow;
        const t1 = new Date(validPowerRows[i-1].timestamp).getTime();
        const t2 = new Date(validPowerRows[i].timestamp).getTime();
        const hoursDelta = (t2 - t1) / 3600000; // konversi ms ke jam
        
        if (hoursDelta > 0 && hoursDelta < 24) { // Filter out invalid time jumps
          // Trapezoidal rule untuk akurasi integrasi yang lebih baik
          integratedKwh += ((p1 + p2) / 2) * hoursDelta;
        }
      }
      return integratedKwh > 0 ? integratedKwh : null;
    }

    return null;
  };

  return {
    avgVoltage: avg(data.map(r => r.avgV)),
    avgCurrent: avg(data.map(r => r.avgI)),
    avgkW: avg(data.map(r => r.activePow)),
    peakkW: max(data.map(r => r.activePow)),
    minkW: min(data.map(r => r.activePow)),
    avgkVA: avg(data.map(r => r.apparentPow)),
    peakkVA: max(data.map(r => r.apparentPow)),
    totalKwh: calculateTotalEnergy(),
    avgPF: avg(data.map(r => r.pf)),
    avgFreq: avg(data.map(r => r.freq)),
    avgTHDV: avg(data.map(r => r.thdV)),
    avgTHDI: avg(data.map(r => r.thdI)),
    avgImbalance: avg(data.map(r => r.iImbalance)),
    maxImbalance: max(data.map(r => r.iImbalance)),
  };
}
