import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  formatOrderDisplayNumber,
  getNextShiftNumber,
  getShiftOrderAssignment,
  canCloseShift,
  validateShiftCashAmount,
  calculateCashVariance,
} from './shift-rules.service';

describe('Shift Rules Service', () => {
  describe('formatOrderDisplayNumber', () => {
    it('should format with shift order number when available', () => {
      const result = formatOrderDisplayNumber({
        shiftOrderNumber: 5,
        orderNumber: 123,
      });

      assert.strictEqual(result, '#0005');
    });

    it('should fall back to order number when shift order number is null', () => {
      const result = formatOrderDisplayNumber({
        shiftOrderNumber: null,
        orderNumber: 123,
      });

      assert.strictEqual(result, '#123');
    });
  });

  describe('getNextShiftNumber', () => {
    it('should return 1 for first shift', () => {
      const result = getNextShiftNumber([]);
      assert.strictEqual(result, 1);
    });

    it('should return max shift number + 1', () => {
      const shifts = [
        { shiftNumber: 1 },
        { shiftNumber: 5 },
        { shiftNumber: 3 },
      ];
      const result = getNextShiftNumber(shifts);
      assert.strictEqual(result, 6);
    });
  });

  describe('getShiftOrderAssignment', () => {
    it('should assign order number and increment counter', () => {
      const result = getShiftOrderAssignment({ nextOrderNumber: 1 });

      assert.strictEqual(result.shiftOrderNumber, 1);
      assert.strictEqual(result.nextOrderNumber, 2);
    });
  });

  describe('canCloseShift', () => {
    it('should return true when all orders are final', () => {
      const orders = [
        { status: 'DONE' },
        { status: 'CANCELLED' },
        { status: 'DONE' },
      ];

      assert.strictEqual(canCloseShift(orders), true);
    });

    it('should return false when any order is not final', () => {
      const orders = [
        { status: 'DONE' },
        { status: 'PREPARING' },
        { status: 'DONE' },
      ];

      assert.strictEqual(canCloseShift(orders), false);
    });
  });

  describe('validateShiftCashAmount', () => {
    it('should validate and round valid amount', () => {
      const result = validateShiftCashAmount(100.567);
      assert.strictEqual(result, 100.57);
    });

    it('should throw error for negative amount', () => {
      assert.throws(() => {
        validateShiftCashAmount(-10);
      }, /Cash amount cannot be negative/);
    });

    it('should throw error for invalid amount', () => {
      assert.throws(() => {
        validateShiftCashAmount(NaN);
      }, /Enter a valid cash amount/);
    });

    it('should accept zero', () => {
      const result = validateShiftCashAmount(0);
      assert.strictEqual(result, 0);
    });
  });

  describe('calculateCashVariance', () => {
    it('should calculate positive variance', () => {
      const result = calculateCashVariance({
        expectedCash: 100.00,
        actualCash: 110.00,
      });

      assert.strictEqual(result, 10.00);
    });

    it('should calculate negative variance', () => {
      const result = calculateCashVariance({
        expectedCash: 100.00,
        actualCash: 95.50,
      });

      assert.strictEqual(result, -4.50);
    });

    it('should handle zero variance', () => {
      const result = calculateCashVariance({
        expectedCash: 100.00,
        actualCash: 100.00,
      });

      assert.strictEqual(result, 0);
    });
  });
});
