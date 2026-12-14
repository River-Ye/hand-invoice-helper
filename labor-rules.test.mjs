import test from 'node:test';
import assert from 'node:assert/strict';
import { getLaborRules, LATEST_LABOR_YEAR } from './labor-rules.mjs';
import { calculateLabor, reverseLabor } from './calculations.mjs';

test('unverified payment years cannot silently use the previous year', () => {
  assert.equal(LATEST_LABOR_YEAR, 2027);
  assert.equal(getLaborRules(2026).minimumWage, 29_500);
  for (const year of [2025, 2028, NaN, '2026', null]) {
    assert.equal(getLaborRules(year), null);
    assert.throws(() => calculateLabor({ gross: 50_000, year }), /年度/);
    assert.throws(() => reverseLabor({ net: 50_000, year }), /年度/);
  }
});

test('nonresident NHI must be confirmed; tax can be shown before confirmation', () => {
  const base = { gross: 50_000, residency: 'nonresident', year: 2026 };
  assert.deepEqual(calculateLabor(base), { gross: 50_000, tax: 10_000, nhi: null, net: null });
  assert.deepEqual(calculateLabor({ ...base, nhiStatus: 'unknown' }), { gross: 50_000, tax: 10_000, nhi: null, net: null });
  assert.deepEqual(calculateLabor({ ...base, nhiStatus: 'none' }), { gross: 50_000, tax: 10_000, nhi: 0, net: 40_000 });
  assert.deepEqual(calculateLabor({ ...base, nhiStatus: 'general' }), { gross: 50_000, tax: 10_000, nhi: 1_055, net: 38_945 });
  assert.throws(() => reverseLabor({ net: 40_000, residency: 'nonresident' }), /健保/);
  const result = reverseLabor({ net: 40_000, residency: 'nonresident', nhiStatus: 'none' });
  // Flooring 49,999 × 20% to 9,999 yields the same net as 50,000; choose the minimum.
  assert.equal(result.gross, 49_999);
  assert.deepEqual(result, calculateLabor({ ...base, gross: result.gross, nhiStatus: 'none' }));
  assert.deepEqual(calculateLabor({ ...base, category: '92' }), { gross: 50_000, tax: 0, nhi: 0, net: 50_000 });
});

test('2027 part-time NHI starts at 30,900; the 2026 threshold is preserved', () => {
  const amounts = [29_499, 29_500, 30_899, 30_900];
  const premiums = year => amounts.map(gross => calculateLabor({ gross, year, category: '50' }).nhi);
  assert.deepEqual(premiums(2026), [0, 622, 652, 652]);
  assert.deepEqual(premiums(2027), [0, 0, 0, 652]);
  assert.equal(calculateLabor({ gross: 30_899, year: 2027, category: '9A', nhiStatus: 'vulnerable' }).nhi, 0);
  assert.equal(calculateLabor({ gross: 30_900, year: 2027, category: '9A', nhiStatus: 'vulnerable' }).nhi, 652);
});

test('2027 resident salary withholding follows the official 0-dependent bracket', () => {
  const options = { year: 2027, category: '50' };
  assert.equal(calculateLabor({ ...options, gross: 90_500 }).tax, 0);
  assert.equal(calculateLabor({ ...options, gross: 90_501 }).tax, 4_525);
});

test('nonresident single-payment tax bands and reverse calculations differ by year', () => {
  const options = { category: '50', residency: 'nonresident', nhiStatus: 'general', singlePayment: true };
  for (const [year, gross, tax] of [[2026, 44_250, 2_655], [2026, 44_251, 7_965],
    [2027, 44_251, 2_655], [2027, 46_350, 2_781], [2027, 46_351, 8_343]]) {
    const result = calculateLabor({ ...options, year, gross });
    assert.equal(result.tax, tax);
    const reversed = reverseLabor({ ...options, year, net: result.net });
    assert.ok(reversed && reversed.gross <= gross);
    assert.deepEqual(reversed, calculateLabor({ ...options, year, gross: reversed.gross }));
    assert.equal(reversed.net, result.net);
  }
  assert.throws(() => calculateLabor({ ...options, year: 2027, gross: 46_350, singlePayment: false }), /當月.*一次/);
});
