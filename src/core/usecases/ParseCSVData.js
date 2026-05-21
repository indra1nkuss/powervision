// Use Case: ParseCSVData
// Coordinates column detection and mapping, translates raw CSV data into domain entities (ElectricalMeasurement)

import { COLUMN_PATTERNS } from "../domain/constants/ColumnPatterns";
import { ElectricalMeasurement } from "../domain/models/ElectricalMeasurement";

// Helper function to detect column mappings based on patterns
export function detectColumns(headers) {
  const map = {};
  for (const [key, patterns] of Object.entries(COLUMN_PATTERNS)) {
    for (const h of headers) {
      if (patterns.some(p => p.test(h))) {
        if (!map[key]) {
          map[key] = h;
        }
      }
    }
  }
  return map;
}

// Helper to safely parse strings to float values
function parseNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = parseFloat(String(v).replace(",", "."));
  return isNaN(n) ? null : n;
}

export function ParseCSVData(rawData, colMap) {
  if (!rawData || !Array.isArray(rawData)) return [];
  
  return rawData.map((row, i) => {
    // Robust separate Date and Time combining for HIOKI and custom formats
    let ts;
    if (row["Date"] && row["Time"]) {
      ts = `${row["Date"]} ${row["Time"]}`;
    } else if (row["date"] && row["time"]) {
      ts = `${row["date"]} ${row["time"]}`;
    } else if (row["Tanggal"] && row["Jam"]) {
      ts = `${row["Tanggal"]} ${row["Jam"]}`;
    } else if (row["Date/time"]) {
      ts = row["Date/time"];
    } else if (row["date/time"]) {
      ts = row["date/time"];
    } else {
      ts = row[colMap.timestamp] || `Row ${i + 1}`;
    }

    const measurement = new ElectricalMeasurement({
      index: i,
      timestamp: ts,
      vL1: parseNum(row[colMap.voltageL1]),
      vL2: parseNum(row[colMap.voltageL2]),
      vL3: parseNum(row[colMap.voltageL3]),
      iL1: parseNum(row[colMap.currentL1]),
      iL2: parseNum(row[colMap.currentL2]),
      iL3: parseNum(row[colMap.currentL3]),
      activePow: parseNum(row[colMap.activePower]),
      apparentPow: parseNum(row[colMap.apparentPower]),
      pf: parseNum(row[colMap.powerFactor]),
      freq: parseNum(row[colMap.frequency]),
      thdV: parseNum(row[colMap.thdVoltage]),
      thdI: parseNum(row[colMap.thdCurrent]),
      kwh: parseNum(row[colMap.activeEnergy])
    });

    return measurement;
  }).filter(r => r.isValid());
}
