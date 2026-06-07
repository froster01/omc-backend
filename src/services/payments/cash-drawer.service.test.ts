import { describe, it } from 'node:test';
import assert from 'node:assert';
import { 
  validateCashPayment, 
  isCashPaymentType,
  summarizeCashDrawer,
  calculateCashDrawerTotals 
} from './cash-drawer.service';

describe('Cash Drawer Service', () => {
  describe('isCashPaymentType', () => {
    it('should return true for CASH payment type', () => {
      const paymentType = { name: 'Cash', type: 'CASH' };
      assert.strictEqual(isCashPaymentType(paymentType), true);
    });

    it('should return false for non-CASH payment type', () => {
      const paymentType = { name: 'Card', type: 'CARD' };
      assert.strictEqual(isCashPaymentType(paymentType), false);
    });
  });

  describe('validateCashPayment', () => {
    it('should return null values for non-cash payment', () => {
      const result = validateCashPayment({
        paymentType: { name: 'Card', type: 'CARD' },
        total: 10.50,
        cashReceived: undefined,
      });

      assert.strictEqual(result.cashReceived, null);
      assert.strictEqual(result.cashChange, null);
    });

    it('should throw error when cash received is missing for cash payment', () => {
      assert.throws(() => {
        validateCashPayment({
          paymentType: { name: 'Cash', type: 'CASH' },
          total: 10.50,
          cashReceived: undefined,
        });
      }, /Cash received is required/);
    });

    it('should throw error when cash received is insufficient', () => {
      assert.throws(() => {
        validateCashPayment({
          paymentType: { name: 'Cash', type: 'CASH' },
          total: 10.50,
          cashReceived: 5.00,
        });
      }, /Cash received is short by/);
    });

    it('should calculate change for valid cash payment', () => {
      const result = validateCashPayment({
        paymentType: { name: 'Cash', type: 'CASH' },
        total: 10.50,
        cashReceived: 20.00,
      });

      assert.strictEqual(result.cashReceived, 20.00);
      assert.strictEqual(result.cashChange, 9.50);
    });
  });

  describe('summarizeCashDrawer', () => {
    it('should summarize cash orders correctly', () => {
      const orders = [
        {
          status: 'PAID',
          total: 10.50,
          cashReceived: 20.00,
          cashChange: 9.50,
          paymentType: { name: 'Cash', type: 'CASH' },
        },
        {
          status: 'PAID',
          total: 5.25,
          cashReceived: 10.00,
          cashChange: 4.75,
          paymentType: { name: 'Cash', type: 'CASH' },
        },
      ];

      const summary = summarizeCashDrawer(orders);

      assert.strictEqual(summary.orderCount, 2);
      assert.strictEqual(summary.salesTotal, 15.75);
      assert.strictEqual(summary.cashReceivedTotal, 30.00);
      assert.strictEqual(summary.changeGivenTotal, 14.25);
      assert.strictEqual(summary.expectedCashImpact, 15.75);
    });

    it('should exclude cancelled orders', () => {
      const orders = [
        {
          status: 'CANCELLED',
          total: 10.50,
          cashReceived: 20.00,
          cashChange: 9.50,
          paymentType: { name: 'Cash', type: 'CASH' },
        },
      ];

      const summary = summarizeCashDrawer(orders);

      assert.strictEqual(summary.orderCount, 0);
      assert.strictEqual(summary.salesTotal, 0);
    });

    it('should exclude non-cash orders', () => {
      const orders = [
        {
          status: 'PAID',
          total: 10.50,
          cashReceived: null,
          cashChange: null,
          paymentType: { name: 'Card', type: 'CARD' },
        },
      ];

      const summary = summarizeCashDrawer(orders);

      assert.strictEqual(summary.orderCount, 0);
      assert.strictEqual(summary.salesTotal, 0);
    });
  });

  describe('calculateCashDrawerTotals', () => {
    it('should calculate totals with orders and movements', () => {
      const orders = [
        {
          status: 'PAID',
          total: 10.50,
          cashReceived: 20.00,
          cashChange: 9.50,
          paymentType: { name: 'Cash', type: 'CASH' },
        },
      ];

      const movements = [
        { type: 'CASH_IN' as const, amount: 50.00 },
        { type: 'CASH_OUT' as const, amount: 10.00 },
      ];

      const totals = calculateCashDrawerTotals({
        startingCash: 100.00,
        orders,
        movements,
      });

      assert.strictEqual(totals.startingCash, 100.00);
      assert.strictEqual(totals.cashInTotal, 50.00);
      assert.strictEqual(totals.cashOutTotal, 10.00);
      assert.strictEqual(totals.salesTotal, 10.50);
      assert.strictEqual(totals.expectedCash, 150.50); // 100 + 10.50 + 50 - 10
    });
  });
});
