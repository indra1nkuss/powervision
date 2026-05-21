// ElectricalMeasurement Domain Model / Entity
// Represents a single row of electrical power measurement data

export class ElectricalMeasurement {
  constructor({
    index,
    timestamp,
    vL1, vL2, vL3,
    iL1, iL2, iL3,
    activePow,
    apparentPow,
    pf,
    freq,
    thdV,
    thdI,
    kwh
  }) {
    this.index = index;
    this.timestamp = timestamp || `Row ${index + 1}`;
    
    // Core parameters (parsed floating numbers or null)
    this.vL1 = vL1;
    this.vL2 = vL2;
    this.vL3 = vL3;
    this.iL1 = iL1;
    this.iL2 = iL2;
    this.iL3 = iL3;
    this.activePow = activePow;
    this.apparentPow = apparentPow;
    this.pf = pf;
    this.freq = freq;
    this.thdV = thdV;
    this.thdI = thdI;
    this.kwh = kwh;

    // Derived properties calculated using domain logic
    this.avgV = this.calculateAverageVoltage();
    this.avgI = this.calculateAverageCurrent();
    this.iImbalance = this.calculateCurrentImbalance();
  }

  calculateAverageVoltage() {
    const voltages = [this.vL1, this.vL2, this.vL3].filter(x => x !== null && x !== undefined);
    return voltages.length ? voltages.reduce((a, b) => a + b, 0) / voltages.length : null;
  }

  calculateAverageCurrent() {
    const currents = [this.iL1, this.iL2, this.iL3].filter(x => x !== null && x !== undefined);
    return currents.length ? currents.reduce((a, b) => a + b, 0) / currents.length : null;
  }

  calculateCurrentImbalance() {
    if (this.iL1 === null || this.iL2 === null || this.iL3 === null ||
        this.iL1 === undefined || this.iL2 === undefined || this.iL3 === undefined) {
      return null;
    }
    const currents = [this.iL1, this.iL2, this.iL3];
    const iAvg = currents.reduce((a, b) => a + b, 0) / 3;
    const iMax = Math.max(...currents);
    if (iAvg > 0) {
      return ((iMax - iAvg) / iAvg) * 100;
    }
    return null;
  }

  // Check if this measurement record is valid (has sufficient minimum data)
  isValid() {
    return this.avgV !== null || this.activePow !== null;
  }
}
