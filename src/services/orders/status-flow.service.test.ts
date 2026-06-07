import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  getCheckoutOrderStatus,
  getPaidOrderStatus,
  getReceiptSyncFailedOrderStatus,
  getStaffStatusActions,
} from './status-flow.service';

describe('Status Flow Service', () => {
  describe('Status getters', () => {
    it('should return AWAITING_PAYMENT for checkout', () => {
      assert.strictEqual(getCheckoutOrderStatus(), 'AWAITING_PAYMENT');
    });

    it('should return PREPARING for paid order', () => {
      assert.strictEqual(getPaidOrderStatus(), 'PREPARING');
    });

    it('should return PREPARING for receipt sync failed', () => {
      assert.strictEqual(getReceiptSyncFailedOrderStatus(), 'PREPARING');
    });
  });

  describe('getStaffStatusActions', () => {
    it('should return actions for PENDING status', () => {
      const actions = getStaffStatusActions('PENDING');

      assert.strictEqual(actions.length, 2);
      assert.strictEqual(actions[0].label, 'Accept');
      assert.strictEqual(actions[0].nextStatus, 'ACCEPTED');
      assert.strictEqual(actions[1].label, 'Cancel');
      assert.strictEqual(actions[1].nextStatus, 'CANCELLED');
      assert.strictEqual(actions[1].variant, 'destructive');
    });

    it('should return actions for ACCEPTED status', () => {
      const actions = getStaffStatusActions('ACCEPTED');

      assert.strictEqual(actions.length, 2);
      assert.strictEqual(actions[0].label, 'Start Preparing');
      assert.strictEqual(actions[0].nextStatus, 'PREPARING');
    });

    it('should return actions for AWAITING_PAYMENT status', () => {
      const actions = getStaffStatusActions('AWAITING_PAYMENT');

      assert.strictEqual(actions.length, 2);
      assert.strictEqual(actions[0].label, 'Collect Payment');
      assert.strictEqual(actions[0].nextStatus, 'AWAITING_PAYMENT');
    });

    it('should return actions for PREPARING status', () => {
      const actions = getStaffStatusActions('PREPARING');

      assert.strictEqual(actions.length, 1);
      assert.strictEqual(actions[0].label, 'Mark Done');
      assert.strictEqual(actions[0].nextStatus, 'DONE');
    });

    it('should return empty array for unknown status', () => {
      const actions = getStaffStatusActions('UNKNOWN_STATUS');
      assert.strictEqual(actions.length, 0);
    });
  });
});
