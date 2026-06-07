import { describe, it } from 'node:test';
import assert from 'node:assert';
import { calculateCashChange } from './cash-change.service';

describe('Cash Change Service', () => {
  it('should calculate change when cash received is more than total', () => {
    const result = calculateCashChange({
      total: 10.50,
      received: 20.00,
    });

    assert.strictEqual(result.change, 9.50);
    assert.strictEqual(result.remaining, 0);
    assert.strictEqual(result.isEnough, true);
  });

  it('should calculate remaining when cash received is less than total', () => {
    const result = calculateCashChange({
      total: 10.50,
      received: 5.00,
    });

    assert.strictEqual(result.change, 0);
    assert.strictEqual(result.remaining, 5.50);
    assert.strictEqual(result.isEnough, false);
  });

  it('should handle exact payment', () => {
    const result = calculateCashChange({
      total: 10.50,
      received: 10.50,
    });

    assert.strictEqual(result.change, 0);
    assert.strictEqual(result.remaining, 0);
    assert.strictEqual(result.isEnough, true);
  });

  it('should round money correctly', () => {
    const result = calculateCashChange({
      total: 10.33,
      received: 20.00,
    });

    assert.strictEqual(result.change, 9.67);
    assert.strictEqual(result.isEnough, true);
  });
});
