// Demo data. Companies, products, prices and platform figures are fictional samples.
// National figures (window.MIJ.national) are real and sourced. Text lives in i18n/*.js.
window.MIJ = {
  usdPerJod: 1.41,

  national: {
    exports: 8.893e9,        // JD, industrial exports 2025 (Jordan Chamber of Industry, Mar 2026)
    exportsShare: 92,        // % of national exports (JCI)
    establishments: 18000,   // industrial establishments incl. craft workshops (JCI)
    workers: 261000,         // industrial workers 2025 (JCI)
    estates: 9,              // JIEC estates listed on jiec.com: 8 operating + Zarqa (new). Jerash became a tourism city in 2023.
    estateCompanies: 997,    // companies in JIEC estates, mid-2026 (JIEC general manager, Al Rai, 28 Jul 2026)
    estateInvestment: 3.0e9, // "over JD 3 bn" (same source)
    estateJobs: 64867,       // jobs in JIEC estates, mid-2026 (same source)
    newContracts2025: 201, newInvestment2025: 186.9e6, newJobs2025: 3346 // JIEC "Latest achievements 2025" page
  },

  // Real, sourced figures for Market insights. Money in JD million; USD sources converted at 0.709 JD per USD.
  real: {
    usdToJod: 0.709,
    gdpShare: 24,             // industry's direct share of GDP, JCI (Mar–Jul 2026)
    importCover: 43,          // share of imports covered by industrial exports, JCI (24 Mar 2026)
    growth2025: 10.2,         // industrial exports growth 2025 vs revised 2024, JCI
    // Industrial exports per year (JCI). 2024 as revised by JCI in March 2026; 2019–2023 as first published.
    exportsYearly: [[2019, 4629], [2020, 4691], [2021, 5623], [2022, 7985], [2023, 7766], [2024, 8070], [2025, 8893]],
    // January-September 2026 (JCI chairman's statement, Jo24, 29 Nov 2026). JD million; growth against the same months of 2025.
    latest: {
      exports: 6930, growth: 7.9, share: 94, chem: 2110, chemGrowth: 13.6,
      markets: [['CH', 173, 184], ['CN', 321, 89], ['ID', 115, 63], ['NL', 116, 57], ['AE', 281, 28], ['SY', 218, 25], ['PS', 160, 25], ['IQ', 843, 24]]
    },
    // National (domestic) exports by destination, 2024, USD million (UN Comtrade, flow DX). 'other' includes free zones.
    exportsByDest: { year: 2024, usd: [['US', 3110.5], ['SA', 1584.9], ['IN', 1395.7], ['IQ', 1275.0], ['AE', 448.8], ['CN', 314.7], ['PS', 284.3], ['EG', 230.6], ['KW', 217.7], ['QA', 171.5], ['other', 3046.7]], total: 12080.4 },
    // Industrial exports by JCI sector, January–November 2025, JD million (JCI report, Feb 2026). Adds up to 7,969.
    exportsBySector: [['chem', 1786], ['eng', 1593], ['garments', 1589], ['mining', 1073], ['food', 835], ['pharma', 577], ['construction', 181], ['plastics', 172], ['packaging', 131], ['wood', 33]],
    // Biggest imports by HS chapter, 2024, USD million, excluding fuels (27) and unspecified (99) (UN Comtrade).
    imports: [['vehicles', '87', 2596.8], ['machinery', '84', 1896.0], ['precious', '71', 1493.9], ['electrical', '85', 1354.5], ['cereals', '10', 950.5], ['plastics', '39', 903.4], ['pharma', '30', 827.7], ['fabrics', '60', 736.3], ['steel', '72', 617.3], ['meat', '02', 515.7]],
    // Local industry's share of its own home market by JCI sector, % (JCI self-sufficiency report, Apr 2026).
    // Establishments and workers by JCI sector (JCI sector pages, Aug 2026; rounded, mixed years).
    sectorBase: [['eng', 4800, 35200], ['food', 2600, 66500], ['construction', 2203, 15000], ['wood', 1750, 8000], ['garments', 1000, 96000], ['packaging', 812, 11000], ['chem', 740, 16800], ['plastics', 600, 11000], ['pharma', 151, 10000], ['mining', 78, 8000]],
    localShare: [['eng', 6.8], ['garments', 46.4], ['plastics', 49.8], ['wood', 53.2], ['pharma', 59.6], ['food', 64.7], ['chem', 73.9], ['packaging', 77.2], ['construction', 82.2], ['mining', 99.8]]
  },

  sectors: [
    { id: 'food', hue: 96, listings: 3900 },
    { id: 'pharma', hue: 188, listings: 1650 },
    { id: 'chemicals', hue: 160, listings: 1480 },
    { id: 'mining', hue: 32, listings: 310 },
    { id: 'machinery', hue: 210, listings: 1720 },
    { id: 'electrical', hue: 48, listings: 1560 },
    { id: 'plastics', hue: 176, listings: 2240 },
    { id: 'textiles', hue: 340, listings: 2050 },
    { id: 'building', hue: 28, listings: 1380 },
    { id: 'furniture', hue: 22, listings: 920 },
    { id: 'cosmetics', hue: 300, listings: 870 },
    { id: 'paper', hue: 40, listings: 520 }
  ],

  // JIEC estates with JIEC's end-2024 figures (Annual Report 2024, p.18): companies, investment (JD m), workers.
  estates: [
    { id: 'irbid', lon: 35.93, lat: 32.50, cos: 141, inv: 583, jobs: 34748 },
    { id: 'zarqa', lon: 36.09, lat: 32.07, cos: null, isNew: true },
    { id: 'salt', lon: 35.72, lat: 32.05, cos: 32, inv: 34, jobs: 1080 },
    { id: 'sahab', lon: 35.995, lat: 31.872, cos: 413, inv: 1039, jobs: 14378 },
    { id: 'muwaqqar', lon: 36.10, lat: 31.80, cos: 103, inv: 641, jobs: 4758 },
    { id: 'madaba', lon: 35.79, lat: 31.72, cos: 40, inv: 50, jobs: 1319 },
    { id: 'karak', lon: 35.70, lat: 31.15, cos: 50, inv: 48, jobs: 904 },
    { id: 'tafila', lon: 35.60, lat: 30.84, cos: 23, inv: 19, jobs: 539 },
    { id: 'aqaba', lon: 35.02, lat: 29.47, cos: 173, inv: 700, jobs: 6000 }
  ],
  estatesTotal: { cos: 975, inv: 3114, jobs: 63726 },

  // Natural Earth outline of Jordan (lon, lat)
  outline: [[35.546, 32.394], [35.720, 32.709], [36.834, 32.313], [38.792, 33.379], [39.195, 32.161], [39.005, 32.010], [37.002, 31.508], [37.999, 30.509], [37.668, 30.339], [37.504, 30.004], [36.741, 29.865], [36.501, 29.505], [36.069, 29.197], [34.956, 29.357], [34.923, 29.501], [35.421, 31.100], [35.398, 31.489], [35.545, 31.783]],

  factories: [
    { id: 'f01', name: { en: 'Zeituna Agro-Foods', ar: 'زيتونة للصناعات الغذائية' }, sector: 'food', estate: 'irbid', founded: 1998, employees: 240, area: 18000, lines: 6, use: 72, rating: 4.8, plan: 'export', open: 'oem', certs: ['ISO 22000', 'HACCP', 'Halal', 'FDA reg.', 'JS'], markets: ['SA', 'AE', 'KW', 'QA', 'US', 'DE', 'GB', 'CA', 'IQ'] },
    { id: 'f02', name: { en: 'Nabatea Life Pharma', ar: 'أنباط لايف للأدوية' }, sector: 'pharma', estate: 'sahab', founded: 2004, employees: 620, area: 32000, lines: 9, use: 81, rating: 4.9, plan: 'export', open: 'expansion', certs: ['EU-GMP', 'ISO 9001', 'JFDA', 'SFDA'], markets: ['SA', 'IQ', 'DZ', 'KE', 'YE', 'SD', 'LY', 'AE'] },
    { id: 'f03', name: { en: 'Lisan Minerals & Cosmetics', ar: 'اللسان للمعادن ومستحضرات التجميل' }, sector: 'cosmetics', estate: 'karak', founded: 2011, employees: 85, area: 6500, lines: 3, use: 58, rating: 4.6, plan: 'growth', open: 'oem', certs: ['ISO 22716', 'GMP', 'Halal'], markets: ['DE', 'FR', 'GB', 'AE', 'SA', 'RU', 'CN', 'JP'] },
    { id: 'f04', name: { en: 'Basalt Line Engineering', ar: 'بازلت لاين للهندسة' }, sector: 'machinery', estate: 'muwaqqar', founded: 2001, employees: 310, area: 24000, lines: 5, use: 77, rating: 4.8, plan: 'export', open: null, certs: ['ISO 9001', 'CE', 'Eurovent'], markets: ['SA', 'AE', 'QA', 'IQ', 'EG', 'KW', 'OM'] },
    { id: 'f05', name: { en: 'Karak Agri-Machinery', ar: 'الكرك للآلات الزراعية' }, sector: 'machinery', estate: 'karak', founded: 1993, employees: 140, area: 12000, lines: 4, use: 61, rating: 4.7, plan: 'growth', open: 'expansion', certs: ['ISO 9001', 'CE'], markets: ['TN', 'MA', 'DZ', 'PS', 'IQ', 'SA'] },
    { id: 'f06', name: { en: 'Sahab Switchgear & Cables', ar: 'سحاب للوحات الكهربائية والكوابل' }, sector: 'electrical', estate: 'sahab', founded: 1996, employees: 450, area: 28000, lines: 7, use: 84, rating: 4.8, plan: 'export', open: null, certs: ['ISO 9001', 'IEC 61439', 'KEMA'], markets: ['SA', 'IQ', 'AE', 'PS', 'LB', 'EG', 'YE'] },
    { id: 'f07', name: { en: 'Zarqa Polymers', ar: 'الزرقاء للبوليمرات' }, sector: 'plastics', estate: 'zarqa', founded: 2015, employees: 190, area: 15000, lines: 6, use: 69, rating: 4.7, plan: 'growth', open: 'oem', certs: ['ISO 9001', 'FDA food contact', 'JS'], markets: ['IQ', 'SA', 'PS', 'LB'] },
    { id: 'f08', name: { en: 'Ramtha Apparel', ar: 'الرمثا للألبسة' }, sector: 'textiles', estate: 'irbid', founded: 2002, employees: 1100, area: 21000, lines: 14, use: 96, rating: 4.8, plan: 'export', open: 'partner', certs: ['WRAP', 'OEKO-TEX', 'ISO 9001'], markets: ['US', 'CA', 'DE', 'GB', 'NL'] },
    { id: 'f09', name: { en: 'Ajloun Stone & Gypsum', ar: 'عجلون للحجر والجبس' }, sector: 'building', estate: 'muwaqqar', founded: 1989, employees: 210, area: 40000, lines: 5, use: 66, rating: 4.8, plan: 'growth', open: null, certs: ['ISO 9001', 'EN 520', 'CE', 'JS'], markets: ['SA', 'AE', 'QA', 'KW', 'IQ', 'US'] },
    { id: 'f10', name: { en: 'Madaba Contract Furniture', ar: 'مادبا للأثاث التعاقدي' }, sector: 'furniture', estate: 'madaba', founded: 2008, employees: 260, area: 19000, lines: 6, use: 70, rating: 4.8, plan: 'growth', open: 'oem', certs: ['ISO 9001', 'FSC', 'BS 7176'], markets: ['SA', 'AE', 'QA', 'IQ', 'KW'] },
    { id: 'f11', name: { en: 'Aqaba Paper & Pack', ar: 'العقبة للورق والتغليف' }, sector: 'paper', estate: 'aqaba', founded: 2012, employees: 160, area: 22000, lines: 4, use: 63, rating: 4.6, plan: 'growth', open: null, certs: ['ISO 9001', 'FSC', 'BRCGS'], markets: ['SA', 'EG', 'IQ', 'PS', 'DJ'] },
    { id: 'f12', name: { en: 'Tafila Silica & Minerals', ar: 'الطفيلة للسيليكا والمعادن' }, sector: 'mining', estate: 'tafila', founded: 2017, employees: 70, area: 120000, lines: 2, use: 54, rating: 4.6, plan: 'starter', open: 'expansion', certs: ['ISO 9001'], markets: ['SA', 'AE', 'TR', 'IN', 'IT'] },
    { id: 'f13', name: { en: 'Salt Chemical Industries', ar: 'السلط للصناعات الكيماوية' }, sector: 'chemicals', estate: 'salt', founded: 2006, employees: 130, area: 14000, lines: 5, use: 74, rating: 4.7, plan: 'growth', open: 'oem', certs: ['ISO 9001', 'ISO 14001', 'JS'], markets: ['IQ', 'PS', 'SA', 'YE', 'LB'] }
  ],

  // price: JD per unit (null = on request). moq / cap: { q, u } with u a unit id. cap is per month.
  // specs: [labelKey, value]; a value starting with @ is a translation key, {k, n} fills a number.
  products: [
    { id: 'p01', f: 'f01', sector: 'food', hs: '1509.20', price: [4.2, 5.1, 'l'], moq: [2000, 'l'], cap: [300000, 'l'], lead: 14, rating: [4.8, 62], certs: ['ISO 22000', 'HACCP', 'FDA reg.', 'Halal'], trade: ['US FTA', 'EU', 'GAFTA'], markets: ['SA', 'AE', 'US', 'DE', 'CA', 'KW'], tags: 'olive oil evoo extra virgin nabali food', specs: [['acidity', '≤ 0.5%'], ['peroxide', '≤ 15 meq O₂/kg'], ['packSizes', '1 L · 5 L · 16 L'], ['harvest', '2026/27'], ['shelf', { k: 'v.months', n: 24 }]] },
    { id: 'p02', f: 'f01', sector: 'food', hs: '2008.19', price: [2.1, 2.6, 'kg'], moq: [1, 't'], cap: [120, 't'], lead: 10, rating: [4.7, 41], certs: ['ISO 22000', 'Halal', 'HACCP'], trade: ['EU', 'GAFTA'], markets: ['SA', 'IQ', 'PS', 'GB', 'US'], tags: 'tahini sesame paste halawa food', specs: [['ingredients', '@v.sesame'], ['texture', '@v.stoneground'], ['packSizes', '400 g · 800 g · 18 kg'], ['shelf', { k: 'v.months', n: 18 }]] },
    { id: 'p03', f: 'f02', sector: 'pharma', hs: '3004.10', price: null, moq: [50000, 'pc'], cap: [6000000, 'pc'], lead: 45, rating: [4.9, 23], certs: ['EU-GMP', 'JFDA', 'SFDA'], trade: ['GAFTA', 'EU'], markets: ['SA', 'IQ', 'YE', 'SD', 'KE'], tags: 'amoxicillin antibiotic capsules generic medicine pharmaceutical', specs: [['strength', '500 mg'], ['packCaps', '16 · 20 · 100'], ['standard', 'BP / USP'], ['shelf', { k: 'v.months', n: 36 }]] },
    { id: 'p04', f: 'f02', sector: 'pharma', hs: '3004.90', price: [3.8, 4.6, 'ktab'], moq: [500000, 'pc'], cap: [40000000, 'pc'], lead: 30, rating: [4.8, 19], certs: ['EU-GMP', 'JFDA'], trade: ['GAFTA'], markets: ['IQ', 'YE', 'LY', 'DZ', 'SD'], tags: 'paracetamol acetaminophen tablets painkiller medicine pharmaceutical', specs: [['strength', '500 mg'], ['packTabs', '20 · 24 · 1,000'], ['standard', 'BP / Ph. Eur.'], ['shelf', { k: 'v.months', n: 48 }]] },
    { id: 'p05', f: 'f03', sector: 'cosmetics', hs: '3304.99', price: [1.35, 1.9, 'pc'], moq: [3000, 'pc'], cap: [80000, 'pc'], lead: 21, rating: [4.6, 37], certs: ['ISO 22716', 'GMP', 'Halal'], trade: ['EU', 'UK', 'GAFTA'], markets: ['DE', 'FR', 'GB', 'RU', 'CN', 'AE'], tags: 'dead sea mud mask skincare cosmetics private label', specs: [['net', '250 g'], ['origin', '@v.deadsea'], ['skin', '@v.allSkin'], ['privateLabel', '@v.yes'], ['shelf', { k: 'v.months', n: 36 }]] },
    { id: 'p06', f: 'f03', sector: 'cosmetics', hs: '2501.00', price: [0.7, 1.1, 'kg'], moq: [2, 't'], cap: [200, 't'], lead: 14, rating: [4.7, 28], certs: ['ISO 22716', 'Halal'], trade: ['EU', 'UK', 'GAFTA'], markets: ['DE', 'JP', 'GB', 'SA', 'AE'], tags: 'dead sea bath salt spa minerals', specs: [['packSizes', '500 g · 1 kg · 25 kg'], ['grain', '1–3 mm'], ['origin', '@v.deadsea'], ['privateLabel', '@v.yes']] },
    { id: 'p07', f: 'f04', sector: 'machinery', hs: '8418.69', price: [21500, 26000, 'unit'], moq: [1, 'unit'], cap: [25, 'unit'], lead: 60, rating: [4.8, 17], certs: ['CE', 'Eurovent', 'ISO 9001'], trade: ['GAFTA', 'EU'], markets: ['SA', 'AE', 'QA', 'IQ', 'EG'], tags: 'industrial water chiller cooling hvac air cooled machine', specs: [['cooling', '120 kW'], ['refrigerant', 'R-454B'], ['compressors', '4 × scroll'], ['power', '400 V · 3 ph · 50 Hz'], ['efficiency', 'EER 3.1'], ['ambient', '52 °C']] },
    { id: 'p08', f: 'f04', sector: 'machinery', hs: '8415.83', price: null, moq: [1, 'unit'], cap: [60, 'unit'], lead: 45, rating: [4.7, 12], certs: ['Eurovent', 'CE'], trade: ['GAFTA'], markets: ['SA', 'QA', 'KW', 'IQ'], tags: 'air handling unit ahu hvac ventilation cleanroom hospital machine', specs: [['airflow', '2,000–40,000 m³/h'], ['panel', '50 mm'], ['filtration', 'ISO ePM1 70%'], ['recovery', '≤ 78%']] },
    { id: 'p09', f: 'f05', sector: 'machinery', hs: '8479.20', price: [145000, 190000, 'set'], moq: [1, 'set'], cap: [3, 'set'], lead: 120, rating: [4.9, 9], certs: ['CE', 'ISO 9001'], trade: ['GAFTA', 'EU', 'Agadir'], markets: ['TN', 'MA', 'PS', 'IQ', 'SA'], tags: 'olive oil mill press decanter line machine equipment', specs: [['throughput', '3 t/h'], ['phases', '2 / 3'], ['contactParts', 'AISI 304'], ['power', '55 kW'], ['yield', '≥ 89%']] },
    { id: 'p10', f: 'f05', sector: 'machinery', hs: '8422.30', price: [18000, 24000, 'unit'], moq: [1, 'unit'], cap: [8, 'unit'], lead: 75, rating: [4.6, 11], certs: ['CE'], trade: ['GAFTA', 'Agadir'], markets: ['IQ', 'SA', 'EG', 'DZ'], tags: 'packaging machine vffs form fill seal bagging snacks machine', specs: [['speed', '≤ 80'], ['bagWidth', '80–300 mm'], ['film', 'PE · PP · laminate'], ['power', '3.5 kW · 230 V']] },
    { id: 'p11', f: 'f06', sector: 'electrical', hs: '8537.10', price: null, moq: [1, 'unit'], cap: [150, 'unit'], lead: 40, rating: [4.8, 26], certs: ['IEC 61439', 'ISO 9001', 'KEMA'], trade: ['GAFTA'], markets: ['SA', 'IQ', 'AE', 'PS', 'LB'], tags: 'switchgear panel low voltage mcc distribution board electrical', specs: [['current', '≤ 4,000 A'], ['voltage', '690 V'], ['standard', 'IEC 61439-1/2'], ['protection', 'IP54'], ['separation', 'Form 4b']] },
    { id: 'p12', f: 'f06', sector: 'electrical', hs: '8544.49', price: [2.4, 38, 'm'], moq: [1000, 'm'], cap: [900000, 'm'], lead: 21, rating: [4.7, 33], certs: ['IEC 60502-1', 'ISO 9001'], trade: ['GAFTA', 'EU'], markets: ['SA', 'IQ', 'AE', 'EG', 'YE'], tags: 'power cable xlpe copper aluminium wire electrical cables', specs: [['voltage', '0.6/1 kV'], ['cores', '1–4 × 16–300 mm²'], ['conductor', 'Cu / Al'], ['standard', 'IEC 60502-1']] },
    { id: 'p13', f: 'f06', sector: 'electrical', hs: '7308.90', price: [38, 52, 'kwp'], moq: [100, 'kwp'], cap: [60000, 'kwp'], lead: 21, rating: [4.6, 14], certs: ['ISO 9001', 'EN 1090'], trade: ['GAFTA', 'EU'], markets: ['IQ', 'SA', 'PS', 'LB'], tags: 'solar pv mounting structure racking photovoltaic steel', specs: [['material', 'S350GD + ZM310'], ['wind', '45 m/s'], ['tilt', '10°–35°'], ['warranty', { k: 'v.years', n: 25 }]] },
    { id: 'p14', f: 'f07', sector: 'plastics', hs: '3923.30', price: [18, 34, 'kpc'], moq: [500000, 'pc'], cap: [60000000, 'pc'], lead: 14, rating: [4.7, 31], certs: ['ISO 9001', 'FDA food contact'], trade: ['GAFTA'], markets: ['IQ', 'SA', 'PS', 'LB'], tags: 'pet preforms bottles water juice plastic packaging', specs: [['neck', 'PCO 1881 · 28 mm'], ['weight', '9–52 g'], ['cavities', '72'], ['foodContact', 'FDA · EU 10/2011']] },
    { id: 'p15', f: 'f07', sector: 'plastics', hs: '3925.10', price: [95, 120, 'unit'], moq: [50, 'unit'], cap: [6000, 'unit'], lead: 7, rating: [4.8, 58], certs: ['JS', 'ISO 9001'], trade: ['GAFTA'], markets: ['IQ', 'PS', 'SA'], tags: 'water tank hdpe plastic rooftop storage', specs: [['volume', '2,000 L'], ['layers', '3'], ['uv', '@v.yes'], ['warranty', { k: 'v.years', n: 10 }]] },
    { id: 'p16', f: 'f08', sector: 'textiles', hs: '6203.42', price: [6.5, 8.9, 'pc'], moq: [3000, 'pc'], cap: [250000, 'pc'], lead: 60, rating: [4.8, 21], certs: ['WRAP', 'OEKO-TEX'], trade: ['US FTA', 'EU', 'UK', 'CA FTA'], markets: ['US', 'CA', 'DE', 'GB'], tags: 'chinos trousers pants garments apparel cotton clothing', specs: [['fabric', '@v.cottonEla'], ['fabricWeight', '280 g/m²'], ['sizes', '28–44']] },
    { id: 'p17', f: 'f08', sector: 'textiles', hs: '6211.33', price: [7.2, 9.4, 'set'], moq: [1000, 'set'], cap: [80000, 'set'], lead: 35, rating: [4.7, 16], certs: ['OEKO-TEX', 'ISO 9001'], trade: ['US FTA', 'EU', 'GAFTA'], markets: ['US', 'SA', 'AE', 'NL'], tags: 'medical scrubs uniforms hospital garments apparel clothing', specs: [['fabric', '@v.polyCotton'], ['fabricWeight', '180 g/m²'], ['sizes', 'XS–3XL'], ['wash', '75 °C']] },
    { id: 'p18', f: 'f09', sector: 'building', hs: '6802.92', price: [14, 22, 'm2'], moq: [200, 'm2'], cap: [30000, 'm2'], lead: 21, rating: [4.9, 44], certs: ['CE', 'JS'], trade: ['GAFTA', 'US FTA'], markets: ['SA', 'AE', 'QA', 'KW', 'US'], tags: 'limestone stone cladding facade marble building materials', specs: [['finish', '@v.finishes'], ['thickness', '2–5 cm'], ['density', '2,450 kg/m³'], ['absorption', '≤ 3%']] },
    { id: 'p19', f: 'f09', sector: 'building', hs: '6809.11', price: [2.9, 3.6, 'board'], moq: [1000, 'board'], cap: [400000, 'board'], lead: 7, rating: [4.6, 22], certs: ['EN 520', 'CE', 'JS'], trade: ['GAFTA'], markets: ['IQ', 'SA', 'PS'], tags: 'gypsum board drywall plasterboard ceiling building materials', specs: [['thickness', '9.5 · 12.5 · 15 mm'], ['boardSize', '1200 × 2400 mm'], ['standard', 'EN 520'], ['types', '@v.boardTypes']] },
    { id: 'p20', f: 'f10', sector: 'furniture', hs: '9403.30', price: [180, 420, 'unit'], moq: [20, 'unit'], cap: [3000, 'unit'], lead: 30, rating: [4.7, 19], certs: ['ISO 9001', 'FSC'], trade: ['GAFTA', 'EU'], markets: ['SA', 'AE', 'IQ'], tags: 'office desk workstation furniture', specs: [['desktop', '@v.desktop'], ['deskSize', '1200–1800 × 800 mm'], ['frame', '@v.steelFrame'], ['warranty', { k: 'v.years', n: 5 }]] },
    { id: 'p21', f: 'f10', sector: 'furniture', hs: '9403.50', price: null, moq: [50, 'room'], cap: [400, 'room'], lead: 90, rating: [4.9, 13], certs: ['BS 7176', 'FSC'], trade: ['GAFTA'], markets: ['SA', 'AE', 'QA', 'KW'], tags: 'hotel furniture bedroom fit-out ff&e contract furniture', specs: [['scope', '@v.hotelScope'], ['finishes', 'HPL · veneer · lacquer'], ['fire', 'BS 7176']] },
    { id: 'p22', f: 'f11', sector: 'paper', hs: '4819.10', price: [0.22, 0.65, 'pc'], moq: [10000, 'pc'], cap: [3500000, 'pc'], lead: 10, rating: [4.6, 27], certs: ['FSC', 'BRCGS'], trade: ['GAFTA'], markets: ['SA', 'EG', 'IQ', 'PS'], tags: 'corrugated cartons boxes packaging paper', specs: [['flute', 'B · C · BC · E'], ['printing', '@v.flexo'], ['ect', '≤ 14 kN/m'], ['sizes', '@v.custom']] },
    { id: 'p23', f: 'f11', sector: 'paper', hs: '4823.69', price: [28, 46, 'kpc'], moq: [50000, 'pc'], cap: [20000000, 'pc'], lead: 18, rating: [4.5, 18], certs: ['FSC', 'ISO 9001'], trade: ['GAFTA', 'EU'], markets: ['SA', 'EG', 'IQ', 'DJ'], tags: 'paper cups coffee cups double wall disposable', specs: [['cupSizes', '4 · 8 · 12 · 16 oz'], ['wall', '@v.doubleWall'], ['lining', 'PE / aqueous'], ['printing', '@v.flexo']] },
    { id: 'p24', f: 'f12', sector: 'mining', hs: '2505.10', price: [28, 41, 't'], moq: [500, 't'], cap: [25000, 't'], lead: 14, rating: [4.6, 8], certs: ['ISO 9001'], trade: ['GAFTA', 'EU'], markets: ['SA', 'TR', 'IN', 'IT', 'AE'], tags: 'silica sand quartz glass minerals', specs: [['sio2', '≥ 99.5%'], ['fe2o3', '≤ 0.02%'], ['grain', '0.1–0.6 mm'], ['uses', '@v.silicaUse']] },
    { id: 'p25', f: 'f12', sector: 'mining', hs: '2530.90', price: [55, 80, 't'], moq: [25, 't'], cap: [6000, 't'], lead: 10, rating: [4.5, 6], certs: ['ISO 9001'], trade: ['GAFTA', 'EU'], markets: ['SA', 'AE', 'IN'], tags: 'zeolite minerals agriculture water treatment', specs: [['cec', '≥ 150 meq/100 g'], ['grain', '0–1 · 1–3 · 3–5 mm'], ['uses', '@v.zeoliteUse']] },
    { id: 'p26', f: 'f13', sector: 'chemicals', hs: '3402.50', price: [1.1, 1.6, 'l'], moq: [5000, 'l'], cap: [900000, 'l'], lead: 14, rating: [4.6, 24], certs: ['ISO 9001', 'JS'], trade: ['GAFTA'], markets: ['IQ', 'PS', 'YE', 'LB'], tags: 'liquid detergent laundry cleaning chemicals private label', specs: [['packSizes', '1 L · 3 L · 4 L'], ['active', '15%'], ['ph', 'pH 7–8'], ['privateLabel', '@v.yes']] },
    { id: 'p27', f: 'f13', sector: 'chemicals', hs: '3105.20', price: [1150, 1380, 't'], moq: [5, 't'], cap: [2400, 't'], lead: 10, rating: [4.7, 15], certs: ['ISO 9001', 'ISO 14001'], trade: ['GAFTA', 'EU'], markets: ['IQ', 'SA', 'PS', 'YE', 'LB'], tags: 'npk fertilizer fertiliser water soluble agriculture chemicals', specs: [['grade', '20-20-20 + TE'], ['solubility', '100%'], ['packSizes', '1 kg · 10 kg · 25 kg'], ['chloride', '< 0.5%']] }
  ],

  // Investment opportunities. f = related factory (fills {f} in the text).
  opportunities: [
    { id: 'o1', type: 'new', sector: 'mining', estate: 'tafila', ticket: 18000000, jobs: 260 },
    { id: 'o2', type: 'new', sector: 'electrical', estate: 'muwaqqar', ticket: 7500000, jobs: 140 },
    { id: 'o3', type: 'expansion', sector: 'pharma', estate: 'sahab', ticket: 6500000, jobs: 90, f: 'f02' },
    { id: 'o4', type: 'new', sector: 'pharma', estate: 'irbid', ticket: 4200000, jobs: 120 },
    { id: 'o5', type: 'jv', sector: 'textiles', estate: 'irbid', ticket: 3000000, jobs: 450, f: 'f08' },
    { id: 'o6', type: 'expansion', sector: 'machinery', estate: 'karak', ticket: 2200000, jobs: 35, f: 'f05' }
  ],

  // Platform projection at the end of year two (targets, not real data)
  insights: { factories: 1240, products: 18600, quotes: 3420, countries: 64 },

  // Buying requests (sample). p = product asked for, or q = a search term when no factory makes it.
  // offers: [city, price in JD per unit, lead days, rating]
  requests: [
    { id: 'r1', sector: 'building', p: 'p18', qty: [4000, 'm2'], from: 'SA', buyer: 'contractor', cert: 'CE', days: 9, offers: [['muwaqqar', 15.2, 24, 4.9], ['tafila', 14.6, 38, 4.5], ['karak', 16.9, 18, 4.7]] },
    { id: 'r2', sector: 'cosmetics', p: 'p05', qty: [12000, 'pc'], from: 'DE', buyer: 'retail', cert: 'ISO 22716', days: 14, offers: [['karak', 1.42, 25, 4.6], ['salt', 1.36, 32, 4.4]] },
    { id: 'r3', sector: 'textiles', p: 'p17', qty: [3500, 'set'], from: 'AE', buyer: 'hospital', cert: 'OEKO-TEX', days: 6, offers: [['irbid', 8.1, 30, 4.7]] },
    { id: 'r4', sector: 'furniture', p: 'p21', qty: [180, 'room'], from: 'QA', buyer: 'hotel', cert: 'BS 7176', days: 21, offers: [['madaba', 1480, 85, 4.9], ['sahab', 1620, 70, 4.6]] },
    { id: 'r5', sector: 'paper', p: 'p22', qty: [250000, 'pc'], from: 'JO', buyer: 'food', cert: 'FSC', days: 5, offers: [['aqaba', 0.31, 9, 4.6], ['sahab', 0.29, 14, 4.5], ['irbid', 0.33, 8, 4.3], ['muwaqqar', 0.3, 12, 4.4]] },
    { id: 'r6', sector: 'mining', q: 'glass', qty: [600000, 'pc'], from: 'JO', buyer: 'food', cert: '', days: 18, offers: [], gap: true }
  ],

  // Sectors a factory can also serve besides its own (used by request matching)
  also: { f02: ['cosmetics'], f03: ['pharma', 'chemicals'], f04: ['electrical'], f06: ['machinery', 'building'], f07: ['paper', 'building'], f08: ['furniture'], f09: ['furniture', 'mining'], f10: ['building'], f11: ['plastics'], f12: ['building', 'chemicals'], f13: ['cosmetics'] },

  // Factory network (sample): from supplies to with product p
  links: [
    { id: 'l1', from: 'f11', to: 'f01', p: 'p22' },
    { id: 'l2', from: 'f07', to: 'f13', p: 'p14' },
    { id: 'l3', from: 'f12', to: 'f13', p: 'p25' },
    { id: 'l4', from: 'f06', to: 'f05', p: 'p11' },
    { id: 'l5', from: 'f11', to: 'f02', p: 'p22' }
  ],
  linkGap: { q: 'glass', need: ['f01', 'f03', 'f13'] },
  surplus: [
    { id: 's1', type: 'recycle', sector: 'food', city: 'irbid', qty: [40, 't'], price: [65, 't'] },
    { id: 's2', type: 'machine', sector: 'pharma', city: 'sahab', qty: [1, 'unit'], price: [48000, 'unit'] },
    { id: 's3', type: 'recycle', sector: 'plastics', city: 'zarqa', qty: [12, 't'], price: [410, 't'] },
    { id: 's4', type: 'material', sector: 'building', city: 'muwaqqar', qty: [300, 'm2'], price: [6.5, 'm2'] }
  ],
  pools: [
    { id: 'g1', sector: 'paper', joined: 7, goal: 10, save: 12 },
    { id: 'g2', sector: 'plastics', joined: 5, goal: 8, save: 9 },
    { id: 'g3', sector: 'machinery', joined: 11, goal: 12, save: 15 }
  ],

  plans: [
    { id: 'starter', price: 250, subs: 720 },
    { id: 'growth', price: 750, subs: 410 },
    { id: 'export', price: 1800, subs: 110 }
  ],

  queue: [
    { id: 'q1', type: 'newFactory', who: 'Azraq Steel Fabrication', what: 'est.muwaqqar', mins: 25 },
    { id: 'q2', type: 'newProduct', who: 'Zeituna Agro-Foods', what: 'adm.q2', mins: 70 },
    { id: 'q3', type: 'priceChange', who: 'Sahab Switchgear & Cables', what: 'adm.q3', mins: 140 },
    { id: 'q4', type: 'certificate', who: 'Zarqa Polymers', what: 'adm.q4', mins: 210 },
    { id: 'q5', type: 'newFactory', who: 'Dana Natural Soap', what: 'est.tafila', mins: 320 }
  ],

  recentQuotes: [
    { p: 'p07', from: 'SA', mins: 6 },
    { p: 'p18', from: 'AE', mins: 18 },
    { p: 'p01', from: 'DE', mins: 41 },
    { p: 'p12', from: 'IQ', mins: 65 },
    { p: 'p16', from: 'US', mins: 120 }
  ],

  // Arabic for certificate names, trade agreements, sources and sample names that are stored in English
  arText: {
    "4 × scroll": "4 ضواغط حلزونية",
    "PE · PP · laminate": "PE · PP · رقائق مركّبة",
    "HPL · veneer · lacquer": "HPL · قشرة خشب · لاكيه",
    "PE / aqueous": "PE / طلاء مائي",
    "Halal": "حلال",
    "FDA reg.": "تسجيل FDA",
    "FDA food contact": "FDA لملامسة الغذاء",
    "JS": "المواصفة الأردنية JS",
    "US FTA": "الولايات المتحدة",
    "EU": "الاتحاد الأوروبي",
    "UK": "المملكة المتحدة",
    "Canada": "كندا",
    "CA FTA": "كندا",
    "EFTA": "دول الإفتا",
    "GAFTA": "منطقة التجارة الحرة العربية",
    "Agadir": "اتفاقية أغادير",
    "Singapore": "سنغافورة",
    "UAE CEPA": "الإمارات",
    "Azraq Steel Fabrication": "الأزرق للصناعات الحديدية",
    "Dana Natural Soap": "ضانا للصابون الطبيعي",
    "JIEC, 07/2026": "تموز 2026",
    "JCI": "غرفة صناعة الأردن",
    "JCI (Mar–Jul 2026); JIEC (Al Rai, 28 Jul 2026)": "غرفة صناعة الأردن (آذار – تموز 2026)؛ شركة المدن الصناعية الأردنية (صحيفة الرأي، 28 تموز 2026)",
    "JCI (Jo24, 29 Nov 2026)": "غرفة صناعة الأردن (جو 24، 29 تشرين الثاني 2026)",
    "UN Comtrade (domestic exports, released Feb 2026)": "قاعدة بيانات الأمم المتحدة Comtrade، الصادرات الوطنية (نُشرت في شباط 2026)",
    "JCI, industrial exports report (Feb 2026)": "غرفة صناعة الأردن، تقرير الصادرات الصناعية (شباط 2026)",
    "JIEC Annual Report 2024": "التقرير السنوي لشركة المدن الصناعية الأردنية 2024",
    "JIEC, “Latest achievements 2025”": "شركة المدن الصناعية الأردنية، إنجازات 2025",
    "JCI, self-sufficiency report (Apr 2026)": "غرفة صناعة الأردن، تقرير الاكتفاء الذاتي (نيسان 2026)",
    "UN Comtrade, 2024": "قاعدة بيانات الأمم المتحدة Comtrade، 2024",
    "JCI sector pages (Aug 2026)": "غرفة صناعة الأردن، صفحات القطاعات (آب 2026)",
    "Jordan Chamber of Industry, 2025 results (Mar 2026)": "غرفة صناعة الأردن، نتائج 2025 (آذار 2026)",
    "JCI industrial exports report, Jan–Nov 2025": "غرفة صناعة الأردن، تقرير الصادرات الصناعية، كانون الثاني – تشرين الثاني 2025",
    "Department of Statistics, external trade (Mar 2026)": "دائرة الإحصاءات العامة، التجارة الخارجية (آذار 2026)",
    "UN Comtrade, Jordan 2024": "قاعدة بيانات الأمم المتحدة Comtrade، الأردن 2024",
    "JIEC figures, Al Rai (28 Jul 2026)": "أرقام شركة المدن الصناعية الأردنية، صحيفة الرأي (28 تموز 2026)",
    "JCI, January–September 2026 (Jo24, 29 Nov 2026)": "غرفة صناعة الأردن، كانون الثاني – أيلول 2026 (جو 24، 29 تشرين الثاني 2026)",
    "Jordan Times (18 Jul 2026)": "جوردان تايمز (18 تموز 2026)"
  },
  // Extra words people type when searching in Arabic
  arWords: {
    p01: 'زيوت زيتون مواد غذائية غذاء أغذية',
    p02: 'طحينية طحينة راشي حلاوة سمسم غذاء أغذية',
    p03: 'دواء أدوية مضاد حيوي مضادات حيوية كبسول حبوب',
    p04: 'دواء أدوية مسكن مسكنات بنادول حبوب',
    p05: 'طين ماسك تجميل كوزمتكس عناية بشرة',
    p06: 'أملاح ملح حمام سبا تجميل عناية',
    p07: 'مكيف مكيفات تكييف تبريد تشيلر تشلر مبردات ماكينة ماكينات',
    p08: 'مكيف مكيفات تكييف تهوية تبريد غرف نظيفة',
    p09: 'معصرة معاصر زيتون ماكينة ماكينات مكائن آلات',
    p10: 'ماكينة ماكينات مكائن آلات تعبئة تغليف أكياس',
    p11: 'لوحات كهربائية قواطع طبلون كهرباء',
    p12: 'كابل كابلات كيبل كوابل أسلاك سلك كهرباء',
    p13: 'طاقة شمسية ألواح شمسية خلايا هياكل حديد',
    p14: 'بلاستيك قوارير عبوات قناني بريفورم',
    p15: 'خزان خزانات تنك مياه بلاستيك',
    p16: 'بنطلون بنطال بناطيل بنطلونات ملابس ألبسة قطن',
    p17: 'ملابس ألبسة زي موحد يونيفورم سكراب مستشفيات',
    p18: 'حجر حجارة رخام واجهات بناء',
    p19: 'جبس جبصين جبسم بورد أسقف مستعارة بناء',
    p20: 'مكتب مكاتب أثاث طاولات طاولة كراسي',
    p21: 'أثاث فنادق غرف نوم سرير أسرة خزائن',
    p22: 'كرتون كراتين كرتونة صناديق علب تغليف',
    p23: 'كاسات كاسة أكواب كوب ورق قهوة',
    p24: 'رمل رمال سيليكا زجاج',
    p25: 'زيوليت زراعة أعلاف تربة',
    p26: 'منظفات منظف صابون غسيل',
    p27: 'سماد أسمدة زراعة ري'
  },

  // Search chips: key + English match term
  chips: [['oliveoil', 'olive oil'], ['chiller', 'chiller'], ['cables', 'cable'], ['antibiotics', 'antibiotic'], ['hotel', 'hotel'], ['pet', 'pet preforms']],

  languages: [
    ['ar', 'العربية'], ['en', 'English'], ['fr', 'Français'], ['de', 'Deutsch'], ['es', 'Español'],
    ['it', 'Italiano'], ['tr', 'Türkçe'], ['ru', 'Русский'], ['zh', '中文'], ['ja', '日本語']
  ]
};
