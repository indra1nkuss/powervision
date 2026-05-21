import { useState } from "react";
import { SectionHeader } from "../components/SectionHeader";
import { COMPLIANCE_LIMITS } from "../../core/domain/constants/ColumnPatterns";

const DOCUMENTS_DATA = {
  spln: {
    badge: "SPLN 1:1995",
    authority: "PLN Standard",
    title: "Tegangan-Tegangan Standar",
    category: "Standar Utilitas Nasional",
    status: "Aktual / Berlaku",
    desc: "Mengatur standar tegangan rendah fase tunggal 220V dan fase tiga 380V dengan batas variasi pelayanan +5% s.d. -10%.",
    icon: "⚡",
    color: "#00d4ff",
    sourceUrl: "/standards/spln_1_1995.pdf",
    officialUrl: "http://repository.polimedo.ac.id/5895/1/SPLN%201%201995.pdf",
    officialSource: "repository.polimedo.ac.id",
    sections: [
      {
        title: "Pasal 1: Ketentuan Umum Jaringan",
        content: "Standar ini mengatur batas tegangan nominal sistem penyaluran tenaga listrik PLN di Indonesia pada frekuensi 50 Hz. Berlaku bagi seluruh instalasi penyediaan daya rendah (TR), menegah (TM), hingga tinggi (TT)."
      },
      {
        title: "Pasal 2: Standar Tegangan Pelayanan TR",
        content: "Untuk jaringan tegangan rendah (TR), tegangan pelayanan yang dipasok ke titik transaksi konsumen adalah:\n• Fase Tunggal (L-N): 220 Volt nominal.\n• Fase Tiga (L-L): 380 Volt nominal.\nSistem ini dioperasikan secara terus menerus pada frekuensi pelayanan 50 Hz."
      },
      {
        title: "Pasal 3: Batas Toleransi Drop & Overvoltage",
        content: "Penyimpangan tegangan di titik serah (Point of Common Coupling) dibatasi demi keamanan instalasi konsumen:\n• Deviasi Minimum (Drop Tegangan): Maksimal -10% (198 Volt).\n• Deviasi Maksimum (Overvoltage): Maksimal +5% (231 Volt).\nTegangan di luar batas ini dapat menyebabkan kerusakan isolasi transformator atau menurunkan performa motor industri."
      }
    ]
  },
  esdm: {
    badge: "Permen ESDM 04/2009",
    authority: "ESDM RI",
    title: "Aturan Distribusi Tenaga Listrik",
    category: "Regulasi Kementerian",
    status: "Undang-Undang Resmi",
    desc: "Mengatur mutu dan keandalan jaringan distribusi nasional, toleransi tegangan kontingensi ±10%, dan batas faktor daya 0.85.",
    icon: "🏛️",
    color: "#ffb400",
    sourceUrl: "/standards/permen_esdm_04_2009.pdf",
    officialUrl: "https://jdih.esdm.go.id/index.php/web/peraturan/download/477/pdf",
    officialSource: "jdih.esdm.go.id",
    sections: [
      {
        title: "Bagian I: Hak & Kewajiban Mutu",
        content: "Mengatur tata cara operasi dan pemeliharaan jaringan distribusi nasional (Grid Code). Pemegang Izin Usaha Penyediaan Tenaga Listrik (PLN) wajib menjamin pasokan energi listrik dengan tingkat keandalan yang memenuhi indikator standar mutu."
      },
      {
        title: "Bagian II: Toleransi Kontingensi Tegangan",
        content: "Dalam kondisi tidak normal, pemulihan, atau kontingensi sistem distribusi, deviasi tegangan di titik serah masih ditoleransi maksimal ±10% dari tegangan nominal (rentang 198 V s.d. 242 V). Lebih dari itu dianggap sebagai pemadaman/gangguan kualitas."
      },
      {
        title: "Bagian III: Kepatuhan Faktor Daya Industri",
        content: "Konsumen industri wajib menjaga rata-rata Faktor Daya (Cos Phi) bulanan minimal sebesar 0.85 (lagging).\nJika Faktor Daya terukur di bawah 0.85, konsumen dikenakan tagihan denda kVARh bulanan. Pemasangan Capacitor Bank sangat direkomendasikan untuk menaikkan PF."
      }
    ]
  },
  ieee: {
    badge: "IEEE 519-2014",
    authority: "IEEE Std",
    title: "Harmonic Control in Power Systems",
    category: "Standar Internasional",
    status: "Standar Global Utama",
    desc: "Menetapkan pedoman internasional untuk distorsi harmonik sistem tenaga, membatasi THD Tegangan <5.0% dan THD Arus <15.0%.",
    icon: "📊",
    color: "#ff6644",
    sourceUrl: "/standards/IEEE-Std-519-2014.pdf",
    officialUrl: "https://www.eecoonline.com/wp-content/uploads/2018/03/IEEE-Std-519-2014.pdf",
    officialSource: "eecoonline.com",
    sections: [
      {
        title: "Section 1: Scope & Purpose",
        content: "IEEE 519-2014 menetapkan batas toleransi kandungan harmonik di Point of Common Coupling (PCC). Hal ini dirancang untuk mencegah distorsi tegangan dan arus bolak-balik yang dapat merusak peralatan sensitif milik konsumen lain."
      },
      {
        title: "Section 2: Batas THD Tegangan (THD-V)",
        content: "Untuk sistem distribusi bertegangan rendah (V <= 1.0 kV), batas kandungan harmonik adalah:\n• Total Harmonic Distortion (THD-V): Maksimal 5.0%.\n• Distorsi Harmonik Ordo Individu: Maksimal 3.0%.\nTHD-V yang melebihi batas ini dapat mengganggu kerja mikrokontroler dan PLC industri."
      },
      {
        title: "Section 3: Batas THD Arus (THD-I)",
        content: "Batas distorsi harmonik arus tergantung pada rasio kapasitas arus hubung singkat (Isc) di titik transaksi terhadap arus beban rata-rata (IL).\n• Standar Umum Industri Tegangan Rendah: Maksimal 15.0%.\nKandungan THD-I tinggi memicu pemanasan ekstrem pada winding trafo dan vibrasi berlebih."
      }
    ]
  },
  nema: {
    badge: "NEMA MG-1",
    authority: "NEMA Std",
    title: "Motors & Generators Performance",
    category: "Standar Pabrikan Elektrik",
    status: "Standar Industri Mesin",
    desc: "Mengatur pengaruh ketidakseimbangan tegangan terhadap panas motor induksi 3-fase, membatasi ketidakseimbangan arus <10.0%.",
    icon: "⚙️",
    color: "#00ff78",
    sourceUrl: "/standards/nema-mg1.pdf",
    officialUrl: "https://www.kurzwinders.com/wp-content/uploads/2016/11/nema-mg1-unbalance.pdf",
    officialSource: "kurzwinders.com",
    sections: [
      {
        title: "Section 14.35: Unbalance Arus 3-Fase",
        content: "Ketidakseimbangan arus pada sistem 3-fase didefinisikan sebagai deviasi maksimum arus fase dari rata-rata dibagi arus rata-rata.\n• Rekomendasi Kerja Aman: Di bawah 5.0%.\n• Batas Kritis Maksimum: 10.0%. Melebihi 10% menyebabkan getaran elektromagnetik destruktif."
      },
      {
        title: "Section 14.36: Derating Tegangan Tidak Seimbang",
        content: "Ketidakseimbangan tegangan (voltage unbalance) menyebabkan kerugian daya motor melesat cepat:\n• Unbalance Tegangan 1%: Motor beroperasi penuh.\n• Unbalance Tegangan 3%: Faktor penurunan kapasitas (Derating Factor) 0.90.\n• Unbalance Tegangan 5%: Derating Factor 0.75.\n• Unbalance >5%: Motor tidak boleh dijalankan karena isolasi motor akan meleleh (burn-out)."
      }
    ]
  },
  ieee_c57: {
    badge: "IEEE C57.91",
    authority: "IEEE Std",
    title: "Guide for Loading Transformers",
    category: "Standar Operasional Trafo",
    status: "Standar Internasional",
    desc: "Pedoman teknis batas beban transformator, merekomendasikan load ideal <80% untuk usia pakai optimal dan minimalisasi thermal stress.",
    icon: "🔋",
    color: "#ff3232",
    sourceUrl: "/standards/IEEE-Std-C57.91-2011.pdf",
    officialUrl: "https://standards.ieee.org/ieee/C57.91/10705/",
    officialSource: "standards.ieee.org",
    sections: [
      {
        title: "Section 4: Thermal Management",
        content: "IEEE C57.91 mengatur batas pembebanan berdasarkan temperatur oli dan belitan (winding). Pengoperasian transformator secara terus-menerus di atas batas rating nameplate akan mempercepat penuaan insulasi (aging)."
      },
      {
        title: "Section 5: Batas Pembebanan Normal",
        content: "Untuk keseimbangan efisiensi dan umur pakai maksimal, pembebanan operasional normal trafo direkomendasikan berada di bawah 80.0% dari kapasitas kVA terpasang.\nPada batas ini, titik panas (hot spot temperature) pada isolasi masih berada dalam batas rancangan aman."
      },
      {
        title: "Section 7: Risiko Overloading",
        content: "Pembebanan di rentang 80%-100% masih diizinkan namun meningkatkan rugi tembaga (I²R). Pembebanan >100% (overload) hanya diizinkan untuk durasi singkat.\nOverload jangka panjang memicu peningkatan suhu eksponensial, keretakan insulasi kertas, dan kegagalan trafo."
      }
    ]
  },
  ieee_141: {
    badge: "IEEE 141",
    authority: "IEEE Std",
    title: "Red Book (Distribution)",
    category: "Standar Distribusi Daya",
    status: "Standar Distribusi Industri",
    desc: "Recommended Practice for Electric Power Distribution for Industrial Plants. Mengatur pembagian beban fasa dan toleransi ketidakseimbangan arus pada trafo.",
    icon: "⚖️",
    color: "#b400ff",
    sourceUrl: "/standards/IEEE-Std-141-1993.pdf",
    officialUrl: "https://standards.ieee.org/ieee/141/10705/",
    officialSource: "standards.ieee.org",
    sections: [
      {
        title: "Current Unbalance Tolerance",
        content: "IEEE 141 (Red Book) menyarankan agar beban 1-fasa didistribusikan secara merata ke seluruh fase sistem 3-fase untuk menjaga keseimbangan tegangan dan arus.\nKetidakseimbangan arus pada trafo distribusi disarankan dijaga di bawah 10% hingga maksimum 20% bergantung pada kapasitas rating arus netral."
      },
      {
        title: "Dampak Neutral Overload",
        content: "Ketidakseimbangan beban antar fase memicu arus mengalir melalui konduktor netral. Jika arus unbalance melebihi rating ampacity netral, berisiko menyebabkan pemanasan kabel berlebih dan potensi kegagalan termal (kebakaran)."
      },
      {
        title: "Asymmetric Heating",
        content: "Pada transformator, fase yang mengalirkan arus tertinggi akan mengalami titik panas lokal (local hot spots). Ketidakseimbangan kronis >10% menurunkan total kapasitas kVA efektif yang dapat disuplai oleh trafo tanpa melebihi suhu rating salah satu kumparannya."
      }
    ]
  }
};

export const AnalysisTab = ({ analysis, stats, peakTrafoLoading, isDark, bg, measureMode }) => {
  const [selectedDoc, setSelectedDoc] = useState("spln");
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);

  const handleDownloadDoc = (docType) => {
    let docTitle;
    let docContent;

    switch (docType) {
      case "spln":
        docTitle = "SPLN_1_1995_Tegangan_Standar_PLN";
        docContent = `================================================================================
DOKUMEN REFERENSI TEKNIS: STANDAR PLN - SPLN 1: 1995
Topik: Tegangan-Tegangan Standar untuk Jaringan Distribusi Rendah (TR)
================================================================================

1. INFORMASI UMUM
   - Judul Dokumen   : SPLN 1: 1995 (Tegangan-Tegangan Standar)
   - Otoritas Penerbit : Perusahaan Umum Listrik Negara (PLN)
   - Lingkup Regulasi  : Menetapkan standar tegangan untuk sistem kelistrikan di Indonesia, 
                        baik tegangan nominal transmisi, distribusi, maupun pelayanan.

2. STANDAR TEGANGAN RENDAH (TR) DI INDONESIA
   Berdasarkan SPLN 1: 1995, standar tegangan pelayanan pada sistem distribusi rendah adalah:
   - Sistem Fase-Tunggal (Single-Phase) : 220 V (antara Fase dan Netral)
   - Sistem Fase-Tiga (Three-Phase)    : 380 V (antara Fase dan Fase)
   - Frekuensi Nominal                 : 50 Hz

3. TOLERANSI VARIASI TEGANGAN PELAYANAN (POINT OF COMMON COUPLING - PCC)
   PLN menetapkan batas variasi tegangan pelayanan untuk memastikan peralatan konsumen
   dapat beroperasi dengan aman dan efisien:
   - Batas Minimum (Drop Voltage) : -10% dari Tegangan Nominal (yaitu 198 V Jaringan TR)
   - Batas Maksimum (Overvoltage)  : +5% dari Tegangan Nominal (yaitu 231 V Jaringan TR)
   
   *Catatan Operasional:
   - Tegangan di bawah 198 V dapat menyebabkan malfungsi pada peralatan motor induksi dan
     meningkatkan rugi-rugi tembaga akibat peningkatan arus (amperase).
   - Tegangan di atas 231 V berpotensi merusak winding trafo isolasi dan peralatan elektronik.

4. STANDAR TOLERANSI FREKUENSI
   - Rentang Normal Operasional    : 49.5 Hz hingga 50.5 Hz (Deviasi ±1.0%)
   - Kondisi Ideal Kualitas Daya    : 50.0 Hz ±0.2 Hz

================================================================================
Dihasilkan secara otomatis oleh PowerVision Industrial Platform • www.powervision.id
================================================================================`;
        break;
      case "esdm":
        docTitle = "Permen_ESDM_04_2009_Aturan_Distribusi";
        docContent = `================================================================================
DOKUMEN REFERENSI TEKNIS: PERATURAN MENTERI ESDM NO. 04 TAHUN 2009
Topik: Aturan Distribusi Tenaga Listrik (Grid Code Distribusi Nasional)
================================================================================

1. INFORMASI UMUM
   - Judul Dokumen   : Peraturan Menteri ESDM Republik Indonesia Nomor 04 Tahun 2009
   - Otoritas Penerbit : Kementerian Energi dan Sumber Daya Mineral (ESDM) RI
   - Lingkup Regulasi  : Mengatur hak, kewajiban, dan standar keandalan serta kualitas
                        daya dalam pengoperasian jaringan distribusi tenaga listrik nasional.

2. ATURAN KUALITAS TEGANGAN (VOLTAGE QUALITY STANDARDS)
   Di titik serah/transaksi antara pemegang izin usaha penyediaan tenaga listrik (PLN) 
   dan konsumen (Point of Common Coupling - PCC):
   - Deviasi Tegangan Maksimum Kontingensi/Darurat: ±10% dari Tegangan Nominal 
     (yaitu rentang 198 V s.d. 242 V untuk nominal 220V).
   - Penyimpangan tegangan di luar batas ini dikategorikan sebagai pelanggaran indeks
     kualitas keandalan distribusi (SAIDI/SAIFI) dan dapat dikenakan pinalti/kompensasi.

3. KEPATUHAN FAKTOR DAYA (POWER FACTOR / COSPHI)
   - Standar Minimum Faktor Daya (Cos Phi) : 0.85 (Lagging)
   - Konsekuensi Kepatuhan:
     Konsumen industri wajib menjaga Cos Phi rata-rata bulanan minimal pada nilai 0.85.
     Apabila nilai Cos Phi di bawah 0.85, maka konsumen akan dikenakan denda biaya
     kelebihan daya reaktif (kVARh) yang ditagihkan langsung dalam rekening listrik bulanan.
   - Solusi Teknik: Pemasangan Automatic Capacitor Bank yang terkalibrasi secara dinamis
     untuk mengompensasi beban induktif (motor, transformator, las listrik).

================================================================================
Dihasilkan secara otomatis oleh PowerVision Industrial Platform • www.powervision.id
================================================================================`;
        break;
      case "ieee":
        docTitle = "IEEE_519_2014_Harmonic_Control_Power_Systems";
        docContent = `================================================================================
DOKUMEN REFERENSI TEKNIS: STANDAR IEEE 519-2014
Topik: Harmonic Control in Electric Power Systems (Batas Distorsi Harmonik)
================================================================================

1. INFORMASI UMUM
   - Judul Dokumen   : IEEE Std 519-2014 (Recommended Practices for Harmonic Control)
   - Otoritas Penerbit : Institute of Electrical and Electronics Engineers (IEEE)
   - Lingkup Regulasi  : Standar internasional utama yang menetapkan batas distorsi harmonik 
                        tegangan dan arus guna melindungi sistem utilitas dan konsumen.

2. BATAS TOTAL DISTORSI HARMONIK TEGANGAN (THD-V)
   Distorsi harmonik tegangan diukur di Point of Common Coupling (PCC) pada tegangan nominal
   rendah (V <= 1.0 kV):
   - Batas THD Tegangan Maksimum Aman : 5.0%
   - Batas Maksimum Individu Harmonik  : 3.0% (untuk masing-masing ordo harmonik ganjil)

   *Efek THD-V Tinggi:
   - Menyebabkan malfungsi pada rangkaian kendali elektronik sensitif (PLC, mikrokomputer).
   - Kesalahan pembacaan pada alat ukur digital.

3. BATAS TOTAL DISTORSI HARMONIK ARUS (THD-I)
   Batas distorsi harmonik arus pada konsumen didasarkan pada rasio arus hubung singkat
   terhadap arus beban puncak (Isc/IL):
   - Standar General Industri TR      : < 15.0% (di PCC)
   - Untuk sistem sensitif / rumah sakit : < 5.0%
   - Untuk sistem industri berat        : < 20.0%

   *Efek THD-I Tinggi:
   - Overheating (panas berlebih) hebat pada winding transformator dan kabel netral 3-fase.
   - Penuaan dini isolasi motor dan kerugian histeresis besi yang tinggi.
   - Kegagalan kapasitor bank akibat resonansi harmonik.

4. REKOMENDASI SOLUSI MITIGASI HARMONIK
   - Pemasangan Active Harmonic Filter (AHF) untuk menginjeksi arus kompensasi harmonik.
   - Penggunaan Passive L-C Filter untuk menyerap ordo harmonik spesifik (misal ke-5 dan ke-7).
   - Penggunaan isolasi trafo D-Y (Delta-Wye) untuk memblokir harmonik urutan nol (ke-3, 9, 15).

================================================================================
Dihasilkan secara otomatis oleh PowerVision Industrial Platform • www.powervision.id
================================================================================`;
        break;
      case "nema":
        docTitle = "NEMA_MG_1_Motors_and_Generators_Unbalance";
        docContent = `================================================================================
DOKUMEN REFERENSI TEKNIS: STANDAR NEMA MG-1
Topik: Standar Ketidakseimbangan Arus & Tegangan pada Motor Induksi 3-Fase
================================================================================

1. INFORMASI UMUM
   - Judul Dokumen   : NEMA MG-1 (Motors and Generators)
   - Otoritas Penerbit : National Electrical Manufacturers Association (NEMA)
   - Lingkup Regulasi  : Mengatur karakteristik mekanis, fisik, dan elektris motor induksi 
                        serta generator guna menjamin performa operasional yang aman.

2. KETIDAKSEIMBANGAN ARUS 3-FASE (CURRENT UNBALANCE)
   Ketidakseimbangan arus didefinisikan sebagai deviasi maksimum arus fase dari rata-rata 
   dibagi dengan arus rata-rata 3-fase:
   - Batas Ketidakseimbangan Ideal      : < 5.0%
   - Batas Maksimum yang Diizinkan      : 10.0% (NEMA MG-1 Seksi 14.35)

   *Bahaya Ketidakseimbangan Arus Tinggi:
   - Menyebabkan panas berlebih yang terlokalisir pada belitan stator motor.
   - Menimbulkan torsi negatif (counter-torque) yang menurunkan efisiensi mekanis motor.
   - Mempercepat kerusakan bearing akibat vibrasi elektromagnetik.

3. DERATING MOTOR AKIBAT KETIDAKSEIMBANGAN TEGANGAN
   NEMA MG-1 membuat de-rating (penurunan kapasitas beban maksimal) pada motor induksi 3-fase
   apabila terjadi ketidakseimbangan tegangan suplai:
   - Unbalance Tegangan 1% : Motor beroperasi normal.
   - Unbalance Tegangan 3% : Kapasitas motor harus diturunkan (Derating Factor = 0.90).
   - Unbalance Tegangan 5% : Kapasitas motor diturunkan ekstrem (Derating Factor = 0.75).
   - Unbalance Tegangan > 5% : Pengoperasian motor dilarang keras karena risiko burn-out seketika.

4. TINDAKAN KOREKTIF (LOAD BALANCING)
   - Lakukan redistribusi beban fase-tunggal secara merata di panel pembagi utama (L1, L2, L3).
   - Monitor suhu terminal menggunakan thermography secara berkala.

================================================================================
Dihasilkan secara otomatis oleh PowerVision Industrial Platform • www.powervision.id
================================================================================`;
        break;
      case "ieee_c57":
        docTitle = "IEEE_C57_91_Transformer_Loading_Guide";
        docContent = `================================================================================
DOKUMEN REFERENSI TEKNIS: STANDAR IEEE C57.91
Topik: Guide for Loading Mineral-Oil-Immersed Transformers
================================================================================

1. INFORMASI UMUM
   - Judul Dokumen   : IEEE C57.91-2011 (Guide for Loading Mineral-Oil-Immersed Transformers)
   - Otoritas Penerbit : Institute of Electrical and Electronics Engineers (IEEE)
   - Lingkup Regulasi  : Memberikan pedoman teknis perhitungan batas termal, siklus beban,
                        dan penuaan (aging) transformator berinsulasi oli.

2. PENGARUH PEMBEBANAN TERHADAP USIA PAKAI (LIFE EXPECTANCY)
   - Batas Pembebanan Normal / Aman (< 80.0%):
     Transformator beroperasi dengan profil temperatur belitan dan oli di bawah ambang
     batas deteriorasi termal. Usia insulasi (kertas/oli) dapat mencapai > 20 tahun.
   - Peningkatan Pembebanan (80.0% - 100.0%):
     Rugi-rugi tembaga meningkat secara kuadratik terhadap arus (I²R). Diperlukan monitoring
     suhu ketat atau bantuan sistem pendingin tambahan (Force Air / Force Oil).

3. KONDISI OVERLOAD (DI ATAS 100%)
   - Pengoperasian darurat (emergency loading) di atas 100% menyebabkan titik panas
     (hot-spot) melebihi batas 110°C - 120°C.
   - Dampak Kritis: Mempercepat pembentukan gas (bubbling), penurunan fungsi insulasi,
     serta risiko kegagalan dielektrik secara tiba-tiba.

4. REKOMENDASI AUDIT KELISTRIKAN
   - Jaga rata-rata pembebanan harian pada rentang efisiensi puncak (umumnya 50-70%).
   - Jangan membiarkan trafo utama beroperasi konstan > 80% untuk menghindari risiko kegagalan.

================================================================================
Dihasilkan secara otomatis oleh PowerVision Industrial Platform • www.powervision.id
================================================================================`;
        break;
      default:
        return;
    }

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${docTitle}</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; color: #333; line-height: 1.5; }
        hr { border: 0; border-top: 1px solid #ccc; margin: 15px 0; }
        .header-hr { border-top: 2px solid #0050c8; }
      </style>
      </head>
      <body>
        ${docContent
          .replace(/================================================================================/g, '<hr class="header-hr">')
          .replace(/--------------------------------------------------------------------------------/g, '<hr>')
          .replace(/\n/g, '<br>')}
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${docTitle}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeDocData = DOCUMENTS_DATA[selectedDoc];

  const handleReadDoc = (docKey) => {
    setSelectedDoc(docKey);
    setActiveSectionIdx(0);
    setTimeout(() => {
      document.getElementById("doc-reader-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  let docCompliance = null;
  if (stats) {
    if (selectedDoc === "spln") {
      docCompliance = (stats.avgVoltage >= COMPLIANCE_LIMITS.voltage.minTolerated && stats.avgVoltage <= COMPLIANCE_LIMITS.voltage.maxTolerated);
    } else if (selectedDoc === "esdm") {
      docCompliance = (stats.avgPF >= COMPLIANCE_LIMITS.powerFactor.minimum);
    } else if (selectedDoc === "ieee") {
      docCompliance = (stats.avgTHDV < COMPLIANCE_LIMITS.thdVoltage.safeLimit && stats.avgTHDI < COMPLIANCE_LIMITS.thdCurrent.safeLimit);
    } else if (selectedDoc === "nema") {
      docCompliance = (stats.maxImbalance < COMPLIANCE_LIMITS.currentImbalance.maxAllowed);
    } else if (selectedDoc === "ieee_c57") {
      docCompliance = (peakTrafoLoading < COMPLIANCE_LIMITS.transformer.normalLoading);
    }
  }

  // Warna status mengikuti warna loading profile bar
  let statusColor, statusText;
  if (selectedDoc === "ieee_c57" && peakTrafoLoading != null) {
    if (peakTrafoLoading <= COMPLIANCE_LIMITS.transformer.idealLoading) {
      statusColor = "#00d4aa";  // Hijau — Ideal (0–60%)
      statusText = "✅ IDEAL (< 60%)";
    } else if (peakTrafoLoading <= COMPLIANCE_LIMITS.transformer.normalLoading) {
      statusColor = "#ffb400";  // Kuning — Normal (60–80%)
      statusText = "⚠ NORMAL (60–80%)";
    } else if (peakTrafoLoading <= COMPLIANCE_LIMITS.transformer.highLoading) {
      statusColor = "#ff6644";  // Oranye — Warning (80–100%)
      statusText = "⚠ WARNING (80–100%)";
    } else {
      statusColor = "#ff3232";  // Merah — OVERLOAD (>100%)
      statusText = "🔴 OVERLOAD (> 100%)";
    }
  } else {
    statusColor = docCompliance === true ? "#00d4aa" : docCompliance === false ? "#ff4444" : activeDocData.color;
    statusText = docCompliance === true ? "✅ MEMENUHI STANDAR" : docCompliance === false ? "❌ TIDAK MEMENUHI" : activeDocData.status;
  }


  return (
    <>
      <SectionHeader icon="🔍" title="Engineering Analysis" sub="Analisa otomatis berdasarkan standar IEEE 519, PLN, dan IEC" isDark={isDark} bg={bg} />
      <div style={{ display: "grid", gap: 12, marginBottom: 32 }}>
        {analysis.map((ins, i) => {
          const c = ins.type === "success" ? "#00d4aa" : ins.type === "warning" ? "#ffb400" : "#ff4444";
          return (
            <div
              key={i}
              style={{
                background: isDark ? `rgba(0,20,50,0.8)` : "#fff",
                border: `1px solid ${c}30`,
                borderLeft: `4px solid ${c}`,
                borderRadius: 10,
                padding: "16px 20px",
                display: "flex",
                gap: 16
              }}
            >
              <div style={{ fontSize: 22, flexShrink: 0 }}>{ins.icon}</div>
              <div>
                <div style={{ fontWeight: 700, color: c, fontSize: 14, marginBottom: 4 }}>{ins.title}</div>
                <div style={{ fontSize: 13, color: bg.text, lineHeight: 1.6 }}>{ins.msg}</div>
              </div>
            </div>
          );
        })}
        {analysis.length === 0 && (
          <div style={{ color: bg.muted, fontSize: 14, padding: 20 }}>
            Tidak cukup data untuk analisis engineering. Pastikan CSV memiliki kolom yang dapat dideteksi.
          </div>
        )}
      </div>

      <SectionHeader icon="📋" title="Standards Compliance Check" sub="Verifikasi terhadap IEEE 519-2014, IEC 61000, dan standar PLN" isDark={isDark} bg={bg} />
      <div style={{ background: isDark ? "rgba(0,20,50,0.8)" : "#fff", border: `1px solid ${bg.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 40 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: isDark ? "rgba(0,50,120,0.4)" : "rgba(0,80,180,0.08)" }}>
              {["Parameter", "Nilai Aktual", "Standar", "Status", "Referensi"].map(h => (
                <th
                  key={h}
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    color: isDark ? "#6a9fd8" : "#0050c8",
                    fontWeight: 600,
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: 0.5
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { param: "Voltage (avg)", val: stats.avgVoltage ? `${stats.avgVoltage.toFixed(1)} V` : "N/A", std: `220 V (${COMPLIANCE_LIMITS.voltage.minTolerated}–${COMPLIANCE_LIMITS.voltage.maxTolerated} V)`, ok: stats.avgVoltage && stats.avgVoltage >= COMPLIANCE_LIMITS.voltage.minTolerated && stats.avgVoltage <= COMPLIANCE_LIMITS.voltage.maxTolerated, ref: "PLN SPLN 1:1995 / ESDM" },
              { param: "Frequency (avg)", val: stats.avgFreq ? `${stats.avgFreq.toFixed(2)} Hz` : "N/A", std: `${COMPLIANCE_LIMITS.frequency.minNormal}–${COMPLIANCE_LIMITS.frequency.maxNormal} Hz`, ok: stats.avgFreq && stats.avgFreq >= COMPLIANCE_LIMITS.frequency.minNormal && stats.avgFreq <= COMPLIANCE_LIMITS.frequency.maxNormal, ref: "PLN Standard" },
              { param: "Power Factor (avg)", val: stats.avgPF ? stats.avgPF.toFixed(3) : "N/A", std: `> ${COMPLIANCE_LIMITS.powerFactor.minimum} (min)`, ok: stats.avgPF && stats.avgPF >= COMPLIANCE_LIMITS.powerFactor.minimum, ref: "PLN / IEEE 1459" },
              { param: "THD Voltage", val: stats.avgTHDV ? `${stats.avgTHDV.toFixed(2)}%` : "N/A", std: `< ${COMPLIANCE_LIMITS.thdVoltage.safeLimit}%`, ok: stats.avgTHDV && stats.avgTHDV < COMPLIANCE_LIMITS.thdVoltage.safeLimit, ref: "IEEE 519-2014" },
              { param: "THD Current", val: stats.avgTHDI ? `${stats.avgTHDI.toFixed(2)}%` : "N/A", std: `< ${COMPLIANCE_LIMITS.thdCurrent.safeLimit}%`, ok: stats.avgTHDI && stats.avgTHDI < COMPLIANCE_LIMITS.thdCurrent.safeLimit, ref: "IEEE 519-2014" },
              { param: "Current Imbalance", val: stats.maxImbalance ? `${stats.maxImbalance.toFixed(1)}%` : "N/A", std: `< ${COMPLIANCE_LIMITS.currentImbalance.maxAllowed}%`, ok: stats.maxImbalance && stats.maxImbalance < COMPLIANCE_LIMITS.currentImbalance.maxAllowed, ref: measureMode === 'trafo' ? "IEEE 141 (Red Book)" : "NEMA MG-1" },
              ...(measureMode !== 'trafo' ? [
                { param: "Max Current Imbalance", val: stats.maxImbalance ? `${stats.maxImbalance.toFixed(1)}%` : "N/A", std: `< ${COMPLIANCE_LIMITS.currentImbalance.maxAllowed}% (NEMA)`, ok: stats.maxImbalance && stats.maxImbalance < COMPLIANCE_LIMITS.currentImbalance.maxAllowed, ref: "NEMA MG-1" }
              ] : []),
              ...(measureMode !== 'mesin' ? [{ param: "Trafo Peak Loading", val: peakTrafoLoading ? `${peakTrafoLoading.toFixed(1)}%` : "N/A", std: `< ${COMPLIANCE_LIMITS.transformer.normalLoading}% (ideal)`, ok: peakTrafoLoading && peakTrafoLoading < COMPLIANCE_LIMITS.transformer.normalLoading, ref: "IEEE C57.91 / ISO 50001" }] : []),
            ].map((row, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${bg.border}`, background: i % 2 === 0 ? "transparent" : isDark ? "rgba(0,30,70,0.3)" : "rgba(0,60,150,0.03)" }}>
                <td style={{ padding: "12px 16px", fontWeight: 600, color: bg.text }}>{row.param}</td>
                <td style={{ padding: "12px 16px", fontFamily: "monospace", color: row.val === "N/A" ? bg.muted : bg.text }}>{row.val}</td>
                <td style={{ padding: "12px 16px", color: bg.muted, fontSize: 12 }}>{row.std}</td>
                <td style={{ padding: "12px 16px" }}>
                  {row.val === "N/A" ? (
                    <span style={{ color: bg.muted, fontSize: 12 }}>N/A</span>
                  ) : row.ok ? (
                    <span style={{ color: "#00d4aa", fontWeight: 700, fontSize: 12 }}>✓ PASS</span>
                  ) : (
                    <span style={{ color: "#ff4444", fontWeight: 700, fontSize: 12 }}>✗ FAIL</span>
                  )}
                </td>
                <td style={{ padding: "12px 16px", color: bg.muted, fontSize: 11 }}>{row.ref}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* NEW REGULATORY REFERENCE SECTION */}
      <div style={{ marginTop: 20, marginBottom: 30 }}>
        <SectionHeader
          icon="📚"
          title="Dokumen Referensi Standar & Regulasi"
          sub="Unduh dokumen asli resmi dari web sumber, ringkasan lokal, dan telaah secara interaktif"
          isDark={isDark}
          bg={bg}
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 16, marginBottom: 28 }}>
          {Object.entries(DOCUMENTS_DATA)
            .filter(([key]) => !(measureMode === 'mesin' && (key === 'ieee_c57' || key === 'ieee_141')))
            .filter(([key]) => !(measureMode === 'trafo' && key === 'nema'))
            .map(([key, doc]) => (
            <div
              key={key}
              style={{
                background: isDark ? "rgba(0,20,50,0.8)" : "#fff",
                border: `1px solid ${bg.border}`,
                borderRadius: 12,
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "all 0.3s ease",
                position: "relative",
                overflow: "hidden"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = doc.color + "80";
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = `0 8px 24px ${doc.color}15`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = bg.border;
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span
                    style={{
                      background: `${doc.color}15`,
                      color: doc.color,
                      padding: "4px 8px",
                      borderRadius: 6,
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 0.5,
                      border: `1px solid ${doc.color}30`
                    }}
                  >
                    {doc.badge}
                  </span>
                  <span style={{ fontSize: 11, color: bg.muted }}>{doc.authority}</span>
                </div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: bg.text, margin: "0 0 8px", display: "flex", alignItems: "center", gap: 6 }}>
                  <span>{doc.icon}</span> {doc.title}
                </h4>
                <p style={{ fontSize: 12, color: bg.muted, lineHeight: 1.6, margin: "0 0 20px" }}>{doc.desc}</p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {/* PRIMARY DOWNLAOD BUTTON - DIRECT OFFICIAL PDF FROM WEB SOURCE */}
                <a
                  href={doc.sourceUrl}
                  download={`${doc.badge.replace(/[:\s]/g, "_")}.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: doc.color,
                    border: `1px solid ${doc.color}`,
                    borderRadius: 8,
                    padding: "10px 14px",
                    color: "#fff",
                    textDecoration: "none",
                    fontWeight: 600,
                    fontSize: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    textAlign: "center",
                    cursor: "pointer",
                    boxShadow: `0 4px 10px ${doc.color}30`,
                    transition: "all 0.2s ease"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.filter = "brightness(1.1)";
                    e.currentTarget.style.boxShadow = `0 6px 14px ${doc.color}50`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.filter = "brightness(1.0)";
                    e.currentTarget.style.boxShadow = `0 4px 10px ${doc.color}30`;
                  }}
                >
                  🚀 Unduh PDF Asli ({doc.officialSource})
                </a>

                {/* SECONDARY ACTION GROUP */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <button
                    onClick={() => handleDownloadDoc(key)}
                    style={{
                      background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                      border: `1px solid ${bg.border}`,
                      borderRadius: 8,
                      padding: "8px 10px",
                      color: bg.text,
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: 11,
                      transition: "all 0.2s ease",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
                      e.currentTarget.style.borderColor = isDark ? "#fff" : "#999";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)";
                      e.currentTarget.style.borderColor = bg.border;
                    }}
                  >
                    📄 Ringkasan (.txt)
                  </button>

                  <button
                    onClick={() => handleReadDoc(key)}
                    style={{
                      background: isDark ? "rgba(0,200,255,0.1)" : "rgba(0,80,180,0.05)",
                      border: `1px solid ${doc.color}30`,
                      borderRadius: 8,
                      padding: "8px 10px",
                      color: isDark ? "#00d4ff" : "#0050c8",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: 11,
                      transition: "all 0.2s ease",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = isDark ? "rgba(0,200,255,0.2)" : "rgba(0,80,180,0.1)";
                      e.currentTarget.style.borderColor = doc.color;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isDark ? "rgba(0,200,255,0.1)" : "rgba(0,80,180,0.05)";
                      e.currentTarget.style.borderColor = doc.color + "30";
                    }}
                  >
                    📖 Baca Dokumen
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* INTERACTIVE DOCUMENT READER PANEL */}
        <div
          id="doc-reader-panel"
          style={{
            background: isDark ? "rgba(0,12,32,0.9)" : "#fff",
            border: `2px solid ${activeDocData.color}40`,
            borderRadius: 16,
            boxShadow: isDark ? `0 12px 36px rgba(0,0,0,0.6)` : `0 12px 36px rgba(0,80,180,0.08)`,
            overflow: "hidden",
            transition: "all 0.3s ease"
          }}
        >
          {/* Header Reader */}
          <div
            style={{
              background: isDark ? "rgba(0,20,50,0.9)" : `linear-gradient(135deg, ${activeDocData.color}15, rgba(255,255,255,0.9))`,
              borderBottom: `1px solid ${bg.border}`,
              padding: "20px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span
                  style={{
                    background: activeDocData.color,
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 10,
                    padding: "3px 8px",
                    borderRadius: 4,
                    letterSpacing: 0.5
                  }}
                >
                  {activeDocData.badge}
                </span>
                <span style={{ fontSize: 12, color: bg.muted, fontWeight: 500 }}>
                  {activeDocData.category}
                </span>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: bg.text, margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                <span>{activeDocData.icon}</span> {activeDocData.title}
              </h3>
            </div>
            
            <div style={{ display: "flex", gap: 8 }}>
              {/* STATUS STAMP */}
              <div
                style={{
                  border: `1px dashed ${statusColor}`,
                  color: statusColor,
                  padding: "6px 12px",
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  transform: "rotate(-2deg)",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  background: `${statusColor}15`
                }}
              >
                {statusText}
              </div>
            </div>
          </div>

          {/* Reader Body (Split View) */}
          <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", minHeight: "360px" }}>
            {/* Left Nav (List of Sections) */}
            <div
              style={{
                borderRight: `1px solid ${bg.border}`,
                background: isDark ? "rgba(0,16,40,0.5)" : "#f7f9fc",
                padding: 16
              }}
            >
              <h5 style={{ fontSize: 11, color: bg.muted, textTransform: "uppercase", letterSpacing: 0.5, margin: "0 0 12px" }}>
                Daftar Pasal / Bagian
              </h5>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {activeDocData.sections.map((sec, idx) => {
                  const isActive = idx === activeSectionIdx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveSectionIdx(idx)}
                      style={{
                        textAlign: "left",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: "none",
                        background: isActive ? activeDocData.color : "transparent",
                        color: isActive ? "#fff" : bg.text,
                        fontWeight: isActive ? 600 : 500,
                        fontSize: 12,
                        cursor: "pointer",
                        transition: "all 0.2s ease"
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)";
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) e.currentTarget.style.background = "transparent";
                      }}
                    >
                      {sec.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Display (Active Content) */}
            <div style={{ padding: "24px 32px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <h4
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: isDark ? "#fff" : activeDocData.color,
                    margin: "0 0 16px",
                    borderBottom: `2px solid ${activeDocData.color}20`,
                    paddingBottom: 8
                  }}
                >
                  {activeDocData.sections[activeSectionIdx]?.title}
                </h4>
                <p
                  style={{
                    fontSize: 14,
                    color: bg.text,
                    lineHeight: 1.8,
                    whiteSpace: "pre-line",
                    fontFamily: "Outfit, Inter, system-ui, sans-serif",
                    margin: 0
                  }}
                >
                  {activeDocData.sections[activeSectionIdx]?.content}
                </p>
              </div>

              {/* Legal / Engineering Compliance Insight Alert Box */}
              <div
                style={{
                  marginTop: 32,
                  padding: "14px 18px",
                  background: isDark ? "rgba(0,30,80,0.3)" : `rgba(0,80,180,0.03)`,
                  borderLeft: `4px solid ${activeDocData.color}`,
                  borderRadius: 8,
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start"
                }}
              >
                <span style={{ fontSize: 18 }}>💡</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: bg.text, marginBottom: 2 }}>
                    Analisis Kepatuhan PowerVision
                  </div>
                  <div style={{ fontSize: 12, color: bg.muted, lineHeight: 1.5 }}>
                    Bagian ini digunakan oleh algoritma PowerVision untuk menghitung persentase kelayakan deviasi kelistrikan secara otomatis berdasarkan parameter CSV yang Anda upload.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reader Footer Controls */}
          <div
            style={{
              background: isDark ? "rgba(0,10,25,0.8)" : "#f7f9fc",
              borderTop: `1px solid ${bg.border}`,
              padding: "12px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12
            }}
          >
            <div style={{ fontSize: 12, color: bg.muted, display: "flex", alignItems: "center", gap: 6 }}>
              <span>🌐</span> Sumber Web:{" "}
              <a
                href={activeDocData.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: activeDocData.color, textDecoration: "none", fontWeight: 600 }}
              >
                {activeDocData.officialSource}
              </a>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => handleDownloadDoc(selectedDoc)}
                style={{
                  background: "transparent",
                  border: `1px solid ${bg.border}`,
                  borderRadius: 6,
                  padding: "6px 12px",
                  color: bg.text,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                📥 Unduh Ringkasan (.txt)
              </button>
              
              <a
                href={activeDocData.sourceUrl}
                download={`${activeDocData.badge.replace(/[:\s]/g, "_")}.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: activeDocData.color,
                  border: "none",
                  borderRadius: 6,
                  padding: "6px 12px",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 600,
                  textDecoration: "none",
                  cursor: "pointer"
                }}
              >
                🚀 Unduh Dokumen Asli (PDF)
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
