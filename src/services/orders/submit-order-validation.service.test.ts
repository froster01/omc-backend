import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  getUniqueOrderItemIds,
  hasAllRequestedItems,
} from './submit-order-validation.service';

describe('Submit Order Validation Service', () => {
  describe('getUniqueOrderItemIds', () => {
    it('should return unique item IDs', () => {
      const items = [
        { itemId: 'item1' },
        { itemId: 'item2' },
        { itemId: 'item1' },
        { itemId: 'item3' },
      ];

      const result = getUniqueOrderItemIds(items);

      assert.strictEqual(result.length, 3);
      assert.ok(result.includes('item1'));
      assert.ok(result.includes('item2'));
      assert.ok(result.includes('item3'));
    });

    it('should handle empty array', () => {
      const result = getUniqueOrderItemIds([]);
      assert.strictEqual(result.length, 0);
    });
  });

  describe('hasAllRequestedItems', () => {
    it('should return true when all items are found', () => {
      const result = hasAllRequestedItems({
        requestedItemIds: ['item1', 'item2', 'item3'],
        foundItemIds: ['item1', 'item2', 'item3', 'item4'],
      });

      assert.strictEqual(result, true);
    });

    it('should return false when some items are missing', () => {
      const result = hasAllRequestedItems({
        requestedItemIds: ['item1', 'item2', 'item3'],
        foundItemIds: ['item1', 'item2'],
      });

      assert.strictEqual(result, false);
    });

    it('should handle duplicates in requested items', () => {
      const result = hasAllRequestedItems({
        requestedItemIds: ['item1', 'item1', 'item2'],
        foundItemIds: ['item1', 'item2'],
      });

      assert.strictEqual(result, true);
    });

    it('should handle empty arrays', () => {
      const result = hasAllRequestedItems({
        requestedItemIds: [],
        foundItemIds: [],
      });

      assert.strictEqual(result, true);
    });
  });
});
