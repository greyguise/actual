// ─────────────────────────────────────────────────────────────────────────────
// FORK-SPECIFIC GUARD — this file is NOT part of upstream actualbudget/actual.
//
// The KRW decimalPlaces patch ('krw: treat won as 2-decimal currency') is the
// only load-bearing change this fork carries. Without an assertion, reverting it
// is SILENT: the upstream suite passes with KRW declared at 0 or at 2 decimal
// places alike, so a rebase that resolves the hunk in upstream's favour, or a
// 'sync with master', reintroduces 100x-inflated won amounts with CI green.
//
// This lives in its own file, rather than as an edit to currencies.test.ts,
// so that a rebase onto upstream does not conflict with a file upstream owns.
// Asserting the exact contract (not merely 'KRW is not 0') means a future
// upstream change to getDecimalPlaces name or signature fails loudly here,
// which is the entire point of keeping the test.
//
// If this test fails, do NOT relax it. Re-apply the patch, then investigate.
// ─────────────────────────────────────────────────────────────────────────────

import { currencies, getDecimalPlaces } from './currencies';

describe('fork patch: KRW is treated as a 2-decimal currency', () => {
  it('getDecimalPlaces(KRW) is 2, overriding upstream default of 0', () => {
    expect(getDecimalPlaces('KRW')).toBe(2);
  });

  it('the KRW registry entry declares decimalPlaces 2', () => {
    const krw = currencies.find(c => c.code === 'KRW');
    expect(krw).toBeDefined();
    expect(krw?.decimalPlaces).toBe(2);
  });

  it('KRW is no longer grouped with the zero-decimal currencies', () => {
    // Upstream declares JPY, IRR and KRW all at 0. The fork moves KRW out of
    // that group and leaves the others alone. If either half of that changes,
    // the patch has been damaged.
    expect(getDecimalPlaces('JPY')).toBe(0);
    expect(getDecimalPlaces('IRR')).toBe(0);
    expect(getDecimalPlaces('KRW')).not.toBe(0);
  });
});
