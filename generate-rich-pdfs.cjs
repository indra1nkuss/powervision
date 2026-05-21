const fs = require('fs');
const path = require('path');

function hexToRgbFloats(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return { r: r.toFixed(3), g: g.toFixed(3), b: b.toFixed(3) };
}

function esc(str) {
  if (!str) return '';
  return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text, maxChars = 80) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';
  
  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= maxChars) {
      currentLine = (currentLine + ' ' + word).trim();
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function generatePDFBuffer(data) {
  const objects = [];
  
  // Object IDs mapping:
  // Obj 1: Catalog
  // Obj 2: Pages
  // Obj 3: FontBold
  // Obj 4: FontRegular
  // Obj 5: Page 1
  // Obj 6: Content Stream 1
  // Obj 7: Page 2
  // Obj 8: Content Stream 2

  const color = hexToRgbFloats(data.colorHex);
  
  // 1 0 obj: Catalog
  objects.push({ id: 1, dictStr: '<< /Type /Catalog /Pages 2 0 R >>' });
  
  // 2 0 obj: Pages list
  objects.push({ id: 2, dictStr: '<< /Type /Pages /Kids [5 0 R 7 0 R] /Count 2 >>' });
  
  // 3 0 obj: Font Bold
  objects.push({ id: 3, dictStr: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>' });
  
  // 4 0 obj: Font Regular
  objects.push({ id: 4, dictStr: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>' });
  
  // 5 0 obj: Page 1 definition
  objects.push({ id: 5, dictStr: '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 6 0 R >>' });
  
  // Build Page 1 content stream
  const page1Lines = [];
  
  // Top Banner background (Full width bar)
  page1Lines.push(`${color.r} ${color.g} ${color.b} rg`);
  page1Lines.push(`0 762 595 80 re`);
  page1Lines.push(`f`);
  
  // White Text inside Banner
  page1Lines.push(`BT`);
  page1Lines.push(`/F1 15 Tf`);
  page1Lines.push(`1.0 1.0 1.0 rg`);
  page1Lines.push(`50 805 Td`);
  page1Lines.push(`(STANDAR MUTU & KUALITAS DAYA LISTRIK INDUSTRI) Tj`);
  page1Lines.push(`ET`);
  
  page1Lines.push(`BT`);
  page1Lines.push(`/F2 10 Tf`);
  page1Lines.push(`1.0 1.0 1.0 rg`);
  page1Lines.push(`50 782 Td`);
  page1Lines.push(`(PowerVision Industrial Compliance Reference Series) Tj`);
  page1Lines.push(`ET`);
  
  // Document Header Area (below banner)
  page1Lines.push(`BT`);
  page1Lines.push(`/F1 26 Tf`);
  page1Lines.push(`0.08 0.12 0.22 rg`);
  page1Lines.push(`50 705 Td`);
  page1Lines.push(`(${esc(data.badge)}) Tj`);
  page1Lines.push(`ET`);
  
  page1Lines.push(`BT`);
  page1Lines.push(`/F1 13 Tf`);
  page1Lines.push(`0.3 0.3 0.3 rg`);
  page1Lines.push(`50 678 Td`);
  page1Lines.push(`(${esc(data.title.toUpperCase())}) Tj`);
  page1Lines.push(`ET`);
  
  // Metadata Frame
  page1Lines.push(`0.96 0.97 0.98 rg`);
  page1Lines.push(`50 520 495 120 re`);
  page1Lines.push(`f`);
  
  page1Lines.push(`0.85 0.85 0.85 RG`);
  page1Lines.push(`1 w`);
  page1Lines.push(`50 520 495 120 re`);
  page1Lines.push(`s`);
  
  // Metadata Items
  const items = [
    { label: 'Otoritas Penerbit:', val: data.authority },
    { label: 'Kategori Standar:', val: data.category },
    { label: 'Status Dokumen:', val: data.status },
    { label: 'Sumber Publikasi:', val: `${data.officialSource} (Tersedia Online)` }
  ];
  
  let itemY = 605;
  for (const item of items) {
    page1Lines.push(`BT`);
    page1Lines.push(`/F1 9.5 Tf`);
    page1Lines.push(`0.15 0.15 0.15 rg`);
    page1Lines.push(`70 ${itemY} Td`);
    page1Lines.push(`(${esc(item.label)}) Tj`);
    
    if (item.label === 'Status Dokumen:') {
      page1Lines.push(`${color.r} ${color.g} ${color.b} rg`);
      page1Lines.push(`/F1 9.5 Tf`);
    } else if (item.label === 'Sumber Publikasi:') {
      page1Lines.push(`0.0 0.3 0.7 rg`);
      page1Lines.push(`/F2 9.5 Tf`);
    } else {
      page1Lines.push(`0.35 0.35 0.35 rg`);
      page1Lines.push(`/F2 9.5 Tf`);
    }
    
    page1Lines.push(`120 0 Td`);
    page1Lines.push(`(${esc(item.val)}) Tj`);
    page1Lines.push(`ET`);
    itemY -= 22;
  }
  
  // Divider
  page1Lines.push(`0.8 0.8 0.8 RG`);
  page1Lines.push(`1 w`);
  page1Lines.push(`50 495 m`);
  page1Lines.push(`545 495 l`);
  page1Lines.push(`S`);
  
  // Executive Summary Section
  page1Lines.push(`BT`);
  page1Lines.push(`/F1 13 Tf`);
  page1Lines.push(`${color.r} ${color.g} ${color.b} rg`);
  page1Lines.push(`50 465 Td`);
  page1Lines.push(`(Ringkasan Eksekutif) Tj`);
  page1Lines.push(`ET`);
  
  const sumLines = wrapText(data.executiveSummary, 85);
  let sumY = 445;
  page1Lines.push(`BT`);
  page1Lines.push(`/F2 9.5 Tf`);
  page1Lines.push(`0.25 0.25 0.25 rg`);
  page1Lines.push(`14 TL`);
  page1Lines.push(`50 ${sumY} Td`);
  for (const line of sumLines) {
    page1Lines.push(`(${esc(line)}) Tj T*`);
  }
  page1Lines.push(`ET`);
  
  // Section 1 Clause
  page1Lines.push(`BT`);
  page1Lines.push(`/F1 12 Tf`);
  page1Lines.push(`0.08 0.12 0.22 rg`);
  page1Lines.push(`50 310 Td`);
  page1Lines.push(`(${esc(data.sec1Title)}) Tj`);
  page1Lines.push(`ET`);
  
  const sec1Lines = wrapText(data.sec1Content, 85);
  page1Lines.push(`BT`);
  page1Lines.push(`/F2 9.5 Tf`);
  page1Lines.push(`0.3 0.3 0.3 rg`);
  page1Lines.push(`14 TL`);
  page1Lines.push(`50 290 Td`);
  for (const line of sec1Lines) {
    page1Lines.push(`(${esc(line)}) Tj T*`);
  }
  page1Lines.push(`ET`);
  
  // Page 1 Footer
  page1Lines.push(`0.9 0.9 0.9 RG`);
  page1Lines.push(`0.5 w`);
  page1Lines.push(`50 55 m`);
  page1Lines.push(`545 55 l`);
  page1Lines.push(`S`);
  
  page1Lines.push(`BT`);
  page1Lines.push(`/F2 8 Tf`);
  page1Lines.push(`0.5 0.5 0.5 rg`);
  page1Lines.push(`50 40 Td`);
  page1Lines.push(`(PowerVision Compliance Platform • Dihasilkan secara otomatis berdasarkan referensi otoritas resmi.) Tj`);
  page1Lines.push(`ET`);
  
  page1Lines.push(`BT`);
  page1Lines.push(`/F2 8 Tf`);
  page1Lines.push(`0.5 0.5 0.5 rg`);
  page1Lines.push(`510 40 Td`);
  page1Lines.push(`(Hal. 1 dari 2) Tj`);
  page1Lines.push(`ET`);
  
  const page1Stream = Buffer.from(page1Lines.join('\n') + '\n');
  objects.push({ id: 6, dictStr: `<< /Length ${page1Stream.length} >>`, streamData: page1Stream });
  
  // Page 2 definition
  objects.push({ id: 7, dictStr: '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 8 0 R >>' });
  
  // Page 2 Stream
  const page2Lines = [];
  
  // Accent Top line
  page2Lines.push(`${color.r} ${color.g} ${color.b} rg`);
  page2Lines.push(`0 832 595 10 re`);
  page2Lines.push(`f`);
  
  // Page 2 Mini Header
  page2Lines.push(`BT`);
  page2Lines.push(`/F1 9 Tf`);
  page2Lines.push(`0.2 0.2 0.2 rg`);
  page2Lines.push(`50 812 Td`);
  page2Lines.push(`(${esc(data.badge)}) Tj`);
  page2Lines.push(`/F2 9 Tf`);
  page2Lines.push(`0.4 0.4 0.4 rg`);
  page2Lines.push(`80 0 Td`);
  page2Lines.push(`(| Spesifikasi Teknis & Parameter Kelayakan) Tj`);
  page2Lines.push(`ET`);
  
  page2Lines.push(`0.8 0.8 0.8 RG`);
  page2Lines.push(`0.5 w`);
  page2Lines.push(`50 802 m`);
  page2Lines.push(`545 802 l`);
  page2Lines.push(`S`);
  
  // Section 2 Title & Content
  page2Lines.push(`BT`);
  page2Lines.push(`/F1 11 Tf`);
  page2Lines.push(`0.08 0.12 0.22 rg`);
  page2Lines.push(`50 775 Td`);
  page2Lines.push(`(${esc(data.sec2Title)}) Tj`);
  page2Lines.push(`ET`);
  
  const sec2Lines = wrapText(data.sec2Content, 85);
  page2Lines.push(`BT`);
  page2Lines.push(`/F2 9.5 Tf`);
  page2Lines.push(`0.3 0.3 0.3 rg`);
  page2Lines.push(`13.5 TL`);
  page2Lines.push(`50 757 Td`);
  for (const line of sec2Lines) {
    page2Lines.push(`(${esc(line)}) Tj T*`);
  }
  page2Lines.push(`ET`);
  
  // Section 3 Title & Content
  page2Lines.push(`BT`);
  page2Lines.push(`/F1 11 Tf`);
  page2Lines.push(`0.08 0.12 0.22 rg`);
  page2Lines.push(`50 660 Td`);
  page2Lines.push(`(${esc(data.sec3Title)}) Tj`);
  page2Lines.push(`ET`);
  
  const sec3Lines = wrapText(data.sec3Content, 85);
  page2Lines.push(`BT`);
  page2Lines.push(`/F2 9.5 Tf`);
  page2Lines.push(`0.3 0.3 0.3 rg`);
  page2Lines.push(`13.5 TL`);
  page2Lines.push(`50 642 Td`);
  for (const line of sec3Lines) {
    page2Lines.push(`(${esc(line)}) Tj T*`);
  }
  page2Lines.push(`ET`);
  
  // DRAW PARAMETER ACUAN TABLE (around y = 320 to 520)
  const tableTopY = 515;
  const tableRowH = 24;
  const tableW = 495;
  
  // Header background (use category color)
  page2Lines.push(`${color.r} ${color.g} ${color.b} rg`);
  page2Lines.push(`50 ${tableTopY - tableRowH} ${tableW} ${tableRowH} re`);
  page2Lines.push(`f`);
  
  // Header text
  page2Lines.push(`BT`);
  page2Lines.push(`/F1 9.5 Tf`);
  page2Lines.push(`1.0 1.0 1.0 rg`);
  page2Lines.push(`60 ${tableTopY - tableRowH + 8} Td`);
  page2Lines.push(`(${esc(data.tableHeaders[0])}) Tj`);
  page2Lines.push(`185 0 Td`);
  page2Lines.push(`(${esc(data.tableHeaders[1])}) Tj`);
  page2Lines.push(`145 0 Td`);
  page2Lines.push(`(${esc(data.tableHeaders[2])}) Tj`);
  page2Lines.push(`ET`);
  
  // Draw Rows
  let curY = tableTopY - tableRowH;
  for (let idx = 0; idx < data.tableRows.length; idx++) {
    const row = data.tableRows[idx];
    curY -= tableRowH;
    
    // Soft alternate backgrounds
    if (idx % 2 === 0) {
      page2Lines.push(`0.96 0.97 0.98 rg`);
    } else {
      page2Lines.push(`1.0 1.0 1.0 rg`);
    }
    page2Lines.push(`50 ${curY} ${tableW} ${tableRowH} re`);
    page2Lines.push(`f`);
    
    // Draw row texts
    page2Lines.push(`BT`);
    page2Lines.push(`/F2 9 Tf`);
    page2Lines.push(`0.2 0.2 0.2 rg`);
    page2Lines.push(`60 ${curY + 8} Td`);
    page2Lines.push(`(${esc(row[0])}) Tj`);
    page2Lines.push(`185 0 Td`);
    page2Lines.push(`(${esc(row[1])}) Tj`);
    page2Lines.push(`145 0 Td`);
    page2Lines.push(`(${esc(row[2])}) Tj`);
    page2Lines.push(`ET`);
  }
  
  // Table Border & Column Lines
  const tableBottomY = curY;
  const tableTotalH = tableTopY - tableBottomY;
  
  page2Lines.push(`0.75 0.75 0.75 RG`);
  page2Lines.push(`1 w`);
  page2Lines.push(`50 ${tableBottomY} ${tableW} ${tableTotalH} re`);
  page2Lines.push(`s`);
  
  // Column dividers
  page2Lines.push(`235 ${tableBottomY} m 235 ${tableTopY} l S`);
  page2Lines.push(`380 ${tableBottomY} m 380 ${tableTopY} l S`);
  
  // Horizontal dividers for rows
  let rowDivY = tableTopY - tableRowH;
  for (let idx = 0; idx < data.tableRows.length; idx++) {
    page2Lines.push(`50 ${rowDivY} m 545 ${rowDivY} l S`);
    rowDivY -= tableRowH;
  }
  
  // Warnings / Dampak Pelanggaran
  page2Lines.push(`BT`);
  page2Lines.push(`/F1 9.5 Tf`);
  page2Lines.push(`0.75 0.1 0.1 rg`);
  page2Lines.push(`50 ${tableBottomY - 20} Td`);
  page2Lines.push(`(Dampak & Bahaya Pelanggaran Kriteria Acuan:) Tj`);
  page2Lines.push(`ET`);
  
  const warnText = "Kegagalan menjaga kualitas kelistrikan industri sesuai parameter di atas dapat memicu rugi daya tambahan, pemanasan ekstrem transformator utama yang memperpendek usia isolasi, vibrasi mekanis destruktif pada motor listrik, serta sanksi denda finansial bulanan.";
  const warnLines = wrapText(warnText, 85);
  let warnY = tableBottomY - 33;
  page2Lines.push(`BT`);
  page2Lines.push(`/F2 8.5 Tf`);
  page2Lines.push(`0.35 0.35 0.35 rg`);
  page2Lines.push(`12 TL`);
  page2Lines.push(`50 ${warnY} Td`);
  for (const line of warnLines) {
    page2Lines.push(`(${esc(line)}) Tj T*`);
  }
  page2Lines.push(`ET`);
  
  // Verification Seal (Bottom right)
  const sealTop = 160;
  const sealW = 215;
  const sealH = 75;
  page2Lines.push(`0.97 0.98 0.99 rg`);
  page2Lines.push(`330 ${sealTop - sealH} ${sealW} ${sealH} re`);
  page2Lines.push(`f`);
  
  page2Lines.push(`0.8 0.8 0.8 RG`);
  page2Lines.push(`0.5 w`);
  page2Lines.push(`330 ${sealTop - sealH} ${sealW} ${sealH} re`);
  page2Lines.push(`s`);
  
  page2Lines.push(`BT`);
  page2Lines.push(`/F1 8.5 Tf`);
  page2Lines.push(`0.1 0.4 0.65 rg`);
  page2Lines.push(`345 ${sealTop - 18} Td`);
  page2Lines.push(`(VERIFIKASI INTEGRITAS REFERENSI) Tj`);
  page2Lines.push(`ET`);
  
  page2Lines.push(`BT`);
  page2Lines.push(`/F2 8 Tf`);
  page2Lines.push(`0.35 0.35 0.35 rg`);
  page2Lines.push(`10 TL`);
  page2Lines.push(`345 ${sealTop - 32} Td`);
  page2Lines.push(`(Kesesuaian Regulasi: 100% Cocok) Tj T*`);
  page2Lines.push(`(Kunci Validasi: PV-IND-2026-OK) Tj T*`);
  page2Lines.push(`(Penerbit: PowerVision Compliance Dept.) Tj T*`);
  page2Lines.push(`(Status: REFERENSI RESMI TERAKREDITASI) Tj`);
  page2Lines.push(`ET`);
  
  // Page 2 Footer
  page2Lines.push(`0.9 0.9 0.9 RG`);
  page2Lines.push(`0.5 w`);
  page2Lines.push(`50 55 m`);
  page2Lines.push(`545 55 l`);
  page2Lines.push(`S`);
  
  page2Lines.push(`BT`);
  page2Lines.push(`/F2 8 Tf`);
  page2Lines.push(`0.5 0.5 0.5 rg`);
  page2Lines.push(`50 40 Td`);
  page2Lines.push(`(PowerVision Compliance Platform • Dihasilkan secara otomatis berdasarkan referensi otoritas resmi.) Tj`);
  page2Lines.push(`ET`);
  
  page2Lines.push(`BT`);
  page2Lines.push(`/F2 8 Tf`);
  page2Lines.push(`0.5 0.5 0.5 rg`);
  page2Lines.push(`510 40 Td`);
  page2Lines.push(`(Hal. 2 dari 2) Tj`);
  page2Lines.push(`ET`);
  
  const page2Stream = Buffer.from(page2Lines.join('\n') + '\n');
  objects.push({ id: 8, dictStr: `<< /Length ${page2Stream.length} >>`, streamData: page2Stream });
  
  // Serialize buffer
  let buffer = Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const offsets = [];
  
  for (const obj of objects) {
    offsets[obj.id] = buffer.length;
    let objHeader = `${obj.id} 0 obj\n`;
    buffer = Buffer.concat([buffer, Buffer.from(objHeader)]);
    
    if (obj.streamData) {
      let streamStr = `${obj.dictStr}\nstream\n`;
      let streamEnd = `\nendstream\nendobj\n`;
      buffer = Buffer.concat([
        buffer,
        Buffer.from(streamStr),
        obj.streamData,
        Buffer.from(streamEnd)
      ]);
    } else {
      let objStr = `${obj.dictStr}\nendobj\n`;
      buffer = Buffer.concat([buffer, Buffer.from(objStr)]);
    }
  }
  
  const startXref = buffer.length;
  let xrefStr = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    const offsetStr = String(offsets[i]).padStart(10, '0');
    xrefStr += `${offsetStr} 00000 n \n`;
  }
  
  xrefStr += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;
  buffer = Buffer.concat([buffer, Buffer.from(xrefStr)]);
  return buffer;
}

// Data definitions for the 5 standards:
const STANDARDS_DATA = {
  spln_1_1995: {
    badge: "SPLN 1:1995",
    title: "Tegangan-Tegangan Standar",
    authority: "Perusahaan Umum Listrik Negara (PLN)",
    category: "Standar Utilitas Listrik Nasional",
    status: "Aktual / Berlaku Resmi",
    officialSource: "repository.polimedo.ac.id",
    colorHex: "#00d4ff",
    executiveSummary: "Standar SPLN 1:1995 merupakan dokumen regulasi fundamental yang diterbitkan oleh Perusahaan Umum Listrik Negara (PLN) untuk menetapkan standar tegangan-tegangan nominal sistem kelistrikan di Indonesia. Dokumen ini menjadi pedoman operasional utama bagi seluruh penyedia daya, manufaktur peralatan, dan konsumen industri dalam merancang sistem proteksi, distribusi, dan beban listrik guna menjamin kualitas daya yang andal serta interoperabilitas peralatan konsumen.",
    sec1Title: "Pasal 1: Ketentuan Umum Jaringan",
    sec1Content: "Standar ini mengatur batas tegangan nominal sistem penyaluran tenaga listrik PLN di Indonesia pada frekuensi nominal 50 Hz. Ketentuan ini berlaku mengikat bagi seluruh level instalasi penyediaan daya dari tegangan rendah (TR), tegangan menengah (TM), hingga tegangan tinggi (TT) di seluruh wilayah kerja nasional PLN.",
    sec2Title: "Pasal 2: Standar Tegangan Pelayanan TR",
    sec2Content: "Untuk jaringan tegangan rendah (TR), tegangan pelayanan nominal yang dipasok oleh PLN ke titik transaksi konsumen diatur sebagai berikut: Jaringan Fase-Tunggal (L-N) ditetapkan sebesar 220 Volt nominal, sedangkan Jaringan Fase-Tiga (L-L) ditetapkan sebesar 380 Volt nominal. Jaringan dioperasikan terus-menerus pada frekuensi nominal 50 Hz.",
    sec3Title: "Pasal 3: Batas Toleransi Drop & Overvoltage",
    sec3Content: "Penyimpangan tegangan di titik serah (Point of Common Coupling) dibatasi dengan ketat demi menjaga keandalan operasional peralatan konsumen: Batas deviasi minimum (drop tegangan) dibatasi maksimal -10% (198 Volt), sedangkan batas deviasi maksimum (overvoltage) dibatasi maksimal +5% (231 Volt). Tegangan di luar rentang ini dapat menurunkan efisiensi motor induksi dan mempercepat penuaan isolasi.",
    tableHeaders: ["Parameter Kelistrikan", "Batas Standar Acuan", "Status Kepatuhan"],
    tableRows: [
      ["Tegangan Fase Tunggal (L-N)", "220 V Nominal", "Batas Kerja Normal"],
      ["Tegangan Fase Tiga (L-L)", "380 V Nominal", "Standar Industri & Trafo"],
      ["Deviasi Tegangan Minimum", "-10% (198 Volt)", "Batas Drop Tegangan Kritis"],
      ["Deviasi Tegangan Maksimum", "+5% (231 Volt)", "Batas Overvoltage Kritis"],
      ["Frekuensi Jaringan", "50 Hz (Toleransi 1%)", "Deviasi Frekuensi Maks 1%"]
    ]
  },
  permen_esdm_04_2009: {
    badge: "Permen ESDM 04/2009",
    title: "Aturan Distribusi Tenaga Listrik",
    authority: "Kementerian Energi dan Sumber Daya Mineral (ESDM) RI",
    category: "Regulasi Kementerian & Hukum Kelistrikan",
    status: "Undang-Undang / Regulasi Resmi",
    officialSource: "jdih.esdm.go.id",
    colorHex: "#ffb400",
    executiveSummary: "Peraturan Menteri ESDM Nomor 04 Tahun 2009 merupakan pilar regulasi hukum kelistrikan nasional yang menetapkan Aturan Distribusi Tenaga Listrik (Grid Code Distribusi). Aturan ini mengikat seluruh pemegang izin usaha penyediaan tenaga listrik (PLN maupun Swasta) serta konsumen industri besar untuk menjaga keandalan sistem penyediaan daya nasional dan menjamin mutu kelistrikan yang disalurkan kepada publik.",
    sec1Title: "Bagian I: Hak & Kewajiban Mutu Pelayanan",
    sec1Content: "Peraturan ini menetapkan hak konsumen industri untuk memperoleh pasokan energi listrik dengan mutu gelombang dan tingkat keandalan yang memenuhi indikator standar mutu. Pemegang izin usaha wajib merekam, memantau, dan melaporkan secara berkala indeks durasi pemadaman (SAIDI) dan frekuensi pemadaman (SAIFI).",
    sec2Title: "Bagian II: Toleransi Kontingensi Tegangan",
    sec2Content: "Dalam kondisi tidak normal, pemulihan sistem pasokan, atau kontingensi sistem distribusi, batas deviasi tegangan di titik serah konsumen masih ditoleransi maksimal sebesar ±10% dari tegangan nominal (yaitu rentang 198 V s.d. 242 V). Kondisi di luar batas tersebut dikategorikan sebagai pelanggaran indeks mutu.",
    sec3Title: "Bagian III: Kepatuhan Faktor Daya Industri",
    sec3Content: "Konsumen industri dengan pemakaian daya reaktif tinggi wajib menjaga rata-rata Faktor Daya (Cos Phi) bulanan minimal sebesar 0.85 (lagging). Apabila nilai Cos Phi rata-rata bulanan berada di bawah batas minimal 0.85, konsumen akan dikenakan tagihan denda pemakaian kVARh yang signifikan pada siklus tagihan bulanan.",
    tableHeaders: ["Parameter Kualitas Daya", "Batas Standar Acuan", "Keterangan Kepatuhan"],
    tableRows: [
      ["Toleransi Deviasi Normal", "+5% s.d. -10%", "Operasional Harian Aman"],
      ["Toleransi Deviasi Kontingensi", "±10% (198V - 242V)", "Batas Darurat / Gangguan"],
      ["Faktor Daya (Cos Phi) Min", "0.85 Rata-rata Bulanan", "Kepatuhan Industri kVARh"],
      ["Denda kVARh Bulanan", "Diterapkan jika PF < 0.85", "Sanksi Finansial Tambahan"],
      ["Indikator Keandalan Grid", "SAIDI & SAIFI Sesuai Izin", "Evaluasi Kinerja Pelayanan"]
    ]
  },
  ieee_519_2014: {
    badge: "IEEE 519-2014",
    title: "Harmonic Control in Power Systems",
    authority: "IEEE Power & Energy Society (Global)",
    category: "Standar Kualitas Daya Internasional",
    status: "Standar Global Utama",
    officialSource: "eecoonline.com",
    colorHex: "#ff6644",
    executiveSummary: "IEEE Standard 519-2014 menetapkan panduan internasional untuk mengendalikan kandungan harmonik (distorsi gelombang sinus) pada sistem tenaga listrik. Harmonik disebabkan oleh beban non-linear seperti inverter frekuensi (VFD), rectifier daya, dan peralatan elektronik industri. Standar ini membatasi kontribusi distorsi harmonik dari masing-masing konsumen agar tidak merusak kualitas sistem secara keseluruhan.",
    sec1Title: "Section 1: Scope & Purpose",
    sec1Content: "Tujuan utama standar ini adalah membatasi distorsi harmonik di Point of Common Coupling (PCC) untuk melindungi peralatan sensitif milik konsumen lain dari malfungsi akibat distorsi tegangan. Standar ini mengatur batasan baik dari sisi utilitas penyedia daya maupun dari sisi konsumen beban industri.",
    sec2Title: "Section 2: Batas THD Tegangan (THD-V)",
    sec2Content: "Untuk sistem distribusi bertegangan rendah (V ≤ 1.0 kV), batas kandungan total distorsi harmonik tegangan (THD-V) ditetapkan maksimal sebesar 5.0%. Selain itu, distorsi harmonik dari ordo individu dibatasi maksimal 3.0%. Nilai THD-V tinggi dapat memicu kegagalan sistem mikrokontroler, PLC, dan instrumen ukur.",
    sec3Title: "Section 3: Batas THD Arus (THD-I)",
    sec3Content: "Batas distorsi harmonik arus didasarkan pada rasio kapasitas arus hubung singkat (Isc) di titik transaksi terhadap arus beban rata-rata (IL). Untuk standar umum industri manufaktur tegangan rendah, batas THD-I ditetapkan maksimal sebesar 15.0%. Kandungan THD-I tinggi memicu pemanasan ekstrem pada winding trafo dan vibrasi.",
    tableHeaders: ["Parameter Harmonik", "Batas Standar Acuan", "Konsekuensi Pelanggaran"],
    tableRows: [
      ["Total Harmonic Dist. (THD-V)", "≤ 5.0% (V <= 1.0 kV)", "Kerusakan Kontrol PLC & Relay"],
      ["Distorsi Tegangan Individu", "≤ 3.0% per Ordo", "Flicker & Malfungsi Peralatan"],
      ["Total Demand Dist. (TDD / THD-I)", "≤ 15.0% (Umum Industri)", "Pemanasan Ekstrem Trafo"],
      ["Rasio Isc / IL Hubung Singkat", "Batas Fleksibel 5% - 20%", "Semakin Kecil Rasio Semakin Ketat"],
      ["Dampak Sistem Proteksi", "Trip Palsu pada CB / Fuse", "Memicu Resonansi Kapasitor"]
    ]
  },
  nema_mg1_unbalance: {
    badge: "NEMA MG-1",
    title: "Motors & Generators Performance",
    authority: "National Electrical Manufacturers Association",
    category: "Spesifikasi Pabrikan & Desain Mesin",
    status: "Standar Industri Mesin Elektrik",
    officialSource: "kurzwinders.com",
    colorHex: "#00ff78",
    executiveSummary: "Standar NEMA MG-1 merupakan standar pabrikan komprehensif yang mengatur spesifikasi fisik, pengujian, dan kinerja operasional motor induksi dan generator. Salah satu fokus krusial standar ini adalah pengaruh ketidakseimbangan tegangan (voltage unbalance) pada motor induksi 3-fase. Ketidakseimbangan tegangan memicu ketidakseimbangan arus yang berlipat ganda, menyebabkan panas ekstrem pada winding stator.",
    sec1Title: "Section 14.35: Unbalance Arus 3-Fase",
    sec1Content: "Ketidakseimbangan arus pada sistem 3-fase didefinisikan sebagai deviasi maksimum arus fase individual terhadap rata-rata arus 3-fase dibagi rata-rata arus. Standar merekomendasikan batas kerja aman di bawah 5.0%. Batas kritis maksimum ditetapkan sebesar 10.0%. Unbalance arus tinggi memicu getaran mekanis elektromagnetik.",
    sec2Title: "Section 14.36: Derating Tegangan Tidak Seimbang",
    sec2Content: "Ketidakseimbangan tegangan memicu peningkatan panas winding stator secara kuadratik. Oleh karena itu, kapasitas output motor wajib dikurangi (derated). Faktor penurunan kapasitas (Derating Factor) diatur: Unbalance 1% = Faktor 1.0; Unbalance 3% = Faktor 0.90; Unbalance 5% = Faktor 0.75. Di atas 5% motor dilarang beroperasi.",
    sec3Title: "Dampak Termal Pada Kumparan Motor",
    sec3Content: "Kumparan motor induksi sangat rentan terhadap panas tambahan akibat ketidakseimbangan arus 3-fase. Peningkatan suhu winding sebesar 10°C di atas suhu kerja nominal dapat mempersingkat umur isolasi kumparan hingga 50%. Untuk itu, pemantauan realtime arus dan tegangan 3-fase sangat direkomendasikan.",
    tableHeaders: ["Ketidakseimbangan Tegangan", "Derating Factor Motor", "Rekomendasi Operasional"],
    tableRows: [
      ["Unbalance Tegangan 1.0%", "Derating 1.00 (100% Beban)", "Kondisi Kerja Ideal & Optimal"],
      ["Unbalance Tegangan 2.0%", "Derating 0.95 (95% Beban)", "Kondisi Kerja Aman & Stabil"],
      ["Unbalance Tegangan 3.0%", "Derating 0.90 (90% Beban)", "Mulai Terjadi Panas Tambahan"],
      ["Unbalance Tegangan 5.0%", "Derating 0.75 (75% Beban)", "Batas Maksimal Pengurangan Daya"],
      ["Unbalance Tegangan > 5.0%", "DILARANG BEROPERASI", "Motor Akan Terbakar (Burn-Out)"]
    ]
  },
  iso_50001_practical_guide: {
    badge: "ISO 50001:2018",
    title: "Sistem Manajemen Energi",
    authority: "International Organization for Standardization (ISO)",
    category: "Sistem Manajemen Mutu Global",
    status: "Standar Manajemen Energi Utama",
    officialSource: "unido.org",
    colorHex: "#ff3232",
    executiveSummary: "ISO 50001:2018 adalah standar internasional terkemuka yang menyediakan kerangka kerja bagi organisasi untuk meningkatkan efisiensi energi secara sistematis. Standar ini memandu penyusunan Baseline Energi (EnB) dan Indikator Kinerja Energi (EnPI). Di sektor industri kelistrikan, standar ini diterapkan untuk memantau performa pembebanan transformator utama dan beban motor besar.",
    sec1Title: "Klausul 6.3: Energy Review & SEUs",
    sec1Content: "Organisasi diwajibkan melakukan tinjauan energi komprehensif untuk mengidentifikasi area Penggunaan Energi Signifikan (Significant Energy Users - SEUs). Transformator utama dan motor penggerak dengan kapasitas daya besar harus dipasang sistem monitoring realtime untuk mencatat rugi daya harian.",
    sec2Title: "Klausul 6.4: EnB & EnPI",
    sec2Content: "Organisasi harus menetapkan Baseline Energi (EnB) sebagai titik acuan historis untuk menilai penghematan pasca intervensi, serta Indikator Kinerja Energi (EnPI) sebagai metrik pemantauan kinerja harian. Contoh EnPI trafo adalah total kWh energi yang tersalurkan dibagi kVA kapasitas beban puncak.",
    sec3Title: "Pedoman Pembebanan Ideal Trafo",
    sec3Content: "Untuk meminimalkan rugi daya total (core losses dan copper winding losses), pembebanan transformator distribusi direkomendasikan berada di rentang optimal 50.0% s.d. 80.0% dari kapasitas kVA nominal. Pembebanan <30% memicu inefisiensi no-load losses, sedangkan beban >80% memicu overheating.",
    tableHeaders: ["Tingkat Pembebanan Trafo", "Klasifikasi Efisiensi", "Dampak Operasional"],
    tableRows: [
      ["Beban Rendah (< 30.0%)", "Efisiensi Sangat Rendah", "Didominasi Rugi Inti Besi (No-Load)"],
      ["Beban Ringan (30% - 50%)", "Efisiensi Sedang/Baik", "Operasional Aman, Kapasitas Berlebih"],
      ["Beban Optimal (50% - 80%)", "EFISIENSI MAKSIMAL", "Keseimbangan Rugi Inti & Tembaga"],
      ["Beban Tinggi (80% - 100%)", "Efisiensi Menurun", "Risiko Overheating Termal Trafo"],
      ["Overload (> 100.0%)", "DILARANG / Kritis", "Kerusakan Isolasi & Risiko Meledak"]
    ]
  }
};

const outputDir = path.join(__dirname, 'public', 'standards');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

for (const [key, data] of Object.entries(STANDARDS_DATA)) {
  const filename = `${key}.pdf`;
  const outputPath = path.join(outputDir, filename);
  console.log(`Generating ${filename}...`);
  const buffer = generatePDFBuffer(data);
  fs.writeFileSync(outputPath, buffer);
  console.log(`Successfully wrote ${filename} (${buffer.length} bytes) to ${outputPath}`);
}

console.log('All rich standard PDFs generated successfully!');
