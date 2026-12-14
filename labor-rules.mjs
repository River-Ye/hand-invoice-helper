// Add a year only after checking all official sources and the boundary tests.
// Monitoring reports changes; it never edits or activates financial rules.
export const LABOR_RULES = {
  2026: {
    year: 2026,
    checkedAt: '2026-09-12',
    minimumWage: 29_500,
    salaryThreshold: 90_501,
    nonresidentSalaryThreshold: 44_250,
    residentProfessionalRate: 1_000,
    residentSalaryRate: 500,
    residentTaxExemption: 2_000,
    nonresidentProfessionalRate: 2_000,
    nonresidentRoyaltyExemption: 5_000,
    nonresidentSalaryLowRate: 600,
    nonresidentSalaryHighRate: 1_800,
    nhiRate: 211,
    nhiThreshold: 20_000,
    nhiCap: 10_000_000,
    sources: [
      'https://law-out.mof.gov.tw/LawContent.aspx?id=FL005962',
      'https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/individual-income-tax/withheld-rule/rule/n3x6znM',
      'https://www.nhi.gov.tw/ch/cp-3283-34642-2589-1.html',
      'https://www.mol.gov.tw/1607/28162/28166/28180/70460/76761/76833/post',
    ],
  },
  2027: {
    year: 2027,
    checkedAt: '2026-12-14',
    minimumWage: 30_900,
    // 116年度扣繳表：0 位配偶及受扶養親屬欄，首筆非零級距自 90,501 元起。
    salaryThreshold: 90_501,
    nonresidentSalaryThreshold: 46_350,
    residentProfessionalRate: 1_000,
    residentSalaryRate: 500,
    residentTaxExemption: 2_000,
    nonresidentProfessionalRate: 2_000,
    nonresidentRoyaltyExemption: 5_000,
    nonresidentSalaryLowRate: 600,
    nonresidentSalaryHighRate: 1_800,
    nhiRate: 211,
    nhiThreshold: 20_000,
    nhiCap: 10_000_000,
    sources: [
      'https://www.dot.gov.tw/singlehtml/ch_313?cntId=e0b58bf8365b46069b38672f16e99d41',
      'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0060027',
      'https://law-out.mof.gov.tw/LawContent.aspx?id=FL005962',
      'https://www.etax.nat.gov.tw/etwmain/tax-info/understanding/tax-q-and-a/national/individual-income-tax/withheld-rule/rule/n3x6znM',
      'https://www.nhi.gov.tw/ch/cp-4516-74b0f-2613-1.html',
      'https://www.mol.gov.tw/1607/28162/28166/28180/99861/28184/29016/',
    ],
  },
};

// Rates are in basis points (211 = 2.11%). No fallback to another payment year.
export const LATEST_LABOR_YEAR = Math.max(...Object.keys(LABOR_RULES).map(Number));
export function getLaborRules(year) {
  return Number.isInteger(year) ? LABOR_RULES[year] ?? null : null;
}
