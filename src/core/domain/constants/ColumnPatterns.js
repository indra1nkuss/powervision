// Domain Constants for PowerVision
// IEEE 519-2014, PLN, and NEMA standards limits and regex patterns

export const COLUMN_PATTERNS = {
  timestamp: [/time/i, /date/i, /timestamp/i, /jam/i, /waktu/i, /datetime/i],
  voltageL1: [/voltage.?l1\b/i, /phase.?neutral.?l1\b/i, /vl1\b/i, /v_l1\b/i, /u_l1\b/i, /volt.*l1\b/i, /u12/i, /u1\b/i, /v12/i],
  voltageL2: [/voltage.?l2\b/i, /phase.?neutral.?l2\b/i, /vl2\b/i, /v_l2\b/i, /u_l2\b/i, /volt.*l2\b/i, /u23/i, /u2\b/i, /v23/i],
  voltageL3: [/voltage.?l3\b/i, /phase.?neutral.?l3\b/i, /vl3\b/i, /v_l3\b/i, /u_l3\b/i, /volt.*l3\b/i, /u31/i, /u3\b/i, /v31/i],
  currentL1: [/current.?l1\b/i, /arus.?l1\b/i, /il1\b/i, /i_l1\b/i, /amp.*l1\b/i, /current_l1\b/i, /\bi1\b/i, /i1_rms/i],
  currentL2: [/current.?l2\b/i, /arus.?l2\b/i, /il2\b/i, /i_l2\b/i, /amp.*l2\b/i, /current_l2\b/i, /\bi2\b/i, /i2_rms/i],
  currentL3: [/current.?l3\b/i, /arus.?l3\b/i, /il3\b/i, /i_l3\b/i, /amp.*l3\b/i, /current_l3\b/i, /\bi3\b/i, /i3_rms/i],
  activePower: [/active.?power.*iii/i, /active.?power.*total/i, /kw.*total/i, /p.*total/i, /daya.*aktif/i, /active_power/i, /kw$/i, /p_sum/i, /p.*sum/i, /active.*sum/i],
  apparentPower: [/apparent.?power.*iii/i, /apparent.?power.*total/i, /kva.*total/i, /s.*total/i, /apparent_power/i, /kva$/i, /s_sum/i, /apparent.*sum/i, /s.*sum/i],
  powerFactor: [/power.?factor/i, /pf/i, /cos.?phi/i, /faktor.?daya/i, /cos_phi/i, /pf_sum/i, /pf.*sum/i],
  frequency: [/freq/i, /hz/i, /frekuensi/i, /frequency/i],
  thdVoltage: [/thd.*volt/i, /distortion.*volt/i, /volt.*thd/i, /thd_v/i, /thd.*u/i, /harmonic.*volt/i, /u.*thd/i, /v.*thd/i],
  thdCurrent: [/thd.*curr/i, /distortion.*curr/i, /curr.*thd/i, /thd_i/i, /harmonic.*curr/i, /thd.*amp/i, /i.*thd/i, /a.*thd/i],
  activeEnergy: [/active.?energy/i, /kwh/i, /energy.?t1/i, /energy.*total/i, /energi/i, /wh/i, /wp\+/i, /wp_sum/i, /wp\b/i],
};

export const COMPLIANCE_LIMITS = {
  voltage: {
    minStable: 209,    // 220V - 5% (Batas bawah ideal/stabil)
    maxStable: 231,    // 220V + 5% (Batas atas pelayanan PLN)
    minTolerated: 198, // 220V - 10% (Batas bawah pelayanan PLN - SPLN 1:1995)
    maxTolerated: 242, // 220V + 10% (Batas atas ekstrim toleransi ESDM)
  },
  powerFactor: {
    excellent: 0.95,
    minimum: 0.85,
  },
  thdVoltage: {
    safeLimit: 5.0, // IEEE 519-2014 limit
    elevatedLimit: 8.0,
  },
  thdCurrent: {
    safeLimit: 15.0, // IEEE 519-2014 limit
    elevatedLimit: 20.0,
  },
  currentImbalance: {
    idealLimit: 5.0,
    maxAllowed: 10.0, // NEMA MG-1
  },
  transformer: {
    idealLoading: 60.0,
    normalLoading: 80.0,
    highLoading: 100.0,
  },
  frequency: {
    minNormal: 49.5,
    maxNormal: 50.5,
  }
};
