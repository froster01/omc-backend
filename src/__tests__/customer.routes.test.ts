import request from 'supertest';
import express from 'express';
import customerRoutes from '../routes/customer.routes';
import { prisma } from '../config/database';

// Mock the database
jest.mock('../config/database', () => ({
  prisma: {
    table: {
      findUnique: jest.fn(),
    },
    category: {
      findMany: jest.fn(),
    },
    shift: {
      findFirst: jest.fn(),
    },
    order: {
      findUnique: jest.fn(),
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    item: {
      findMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

// Mock the shift service
jest.mock('../services/shifts/current-shift.service');

import { getCurrentShift } from '../services/shifts/current-shift.service';
const mockGetCurrentShift = getCurrentShift as jest.MockedFunction<typeof getCurrentShift>;

const app = express();
app.use(express.json());
app.use('/api/customer', customerRoutes);

describe('Customer API Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/customer/menu', () => {
    it('should return 400 if tableCode is missing', async () => {
      const response = await request(app).get('/api/customer/menu');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Table code is required');
    });

    it('should return 404 if table not found', async () => {
      (prisma.table.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/customer/menu?tableCode=T1');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Table not found');
    });

    it('should return 400 if table is not active', async () => {
      (prisma.table.findUnique as jest.Mock).mockResolvedValue({
        code: 'T1',
        number: 1,
        name: 'Table 1',
        isActive: false,
      });

      const response = await request(app).get('/api/customer/menu?tableCode=T1');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Table is not active');
    });

    it('should return menu data for valid table', async () => {
      const mockTable = {
        code: 'T1',
        number: 1,
        name: 'Table 1',
        isActive: true,
      };

      const mockShift = {
        id: 'shift-1',
        status: 'OPEN',
        shiftNumber: 5,
      };

      const mockCategories = [
        {
          id: 'cat-1',
          name: 'Coffee',
          imageUrl: null,
          asksTemperature: true,
          isVisibleInMenu: true,
          items: [
            {
              id: 'item-1',
              name: 'Latte',
              description: 'Espresso with steamed milk',
              basePrice: 45.0,
              imageUrl: null,
              isAvailable: true,
              variants: [
                {
                  id: 'var-1',
                  name: 'Large',
                  priceAdjustment: 10.0,
                  sortOrder: 1,
                },
              ],
              modifiers: [
                {
                  id: 'mod-1',
                  name: 'Extra Shot',
                  priceAdjustment: 15.0,
                },
              ],
            },
          ],
        },
      ];

      (prisma.table.findUnique as jest.Mock).mockResolvedValue(mockTable);
      mockGetCurrentShift.mockResolvedValue(mockShift as any);
      (prisma.category.findMany as jest.Mock).mockResolvedValue(mockCategories);

      const response = await request(app).get('/api/customer/menu?tableCode=T1');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('table');
      expect(response.body).toHaveProperty('shift');
      expect(response.body).toHaveProperty('menu');
      expect(response.body.table.code).toBe('T1');
      expect(response.body.shift.status).toBe('OPEN');
      expect(response.body.menu.categories).toHaveLength(1);
      expect(response.body.menu.categories[0].name).toBe('Coffee');
    });
  });

  describe('POST /api/customer/orders', () => {
    it('should return 400 if required fields are missing', async () => {
      const response = await request(app).post('/api/customer/orders').send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 if table not found', async () => {
      (prisma.table.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .post('/api/customer/orders')
        .send({
          tableCode: 'T1',
          customerName: 'John Doe',
          items: [
            {
              itemId: 'item-1',
              quantity: 1,
              modifierIds: [],
            },
          ],
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('not found');
    });

    it('should create order successfully', async () => {
      const mockTable = {
        code: 'T1',
        number: 1,
        name: 'Table 1',
        isActive: true,
      };

      const mockItem = {
        id: 'item-1',
        name: 'Latte',
        basePrice: 45.0,
        isAvailable: true,
        variants: [],
        modifiers: [],
      };

      const mockOrder = {
        id: 'order-1',
        orderNumber: 42,
        shiftOrderNumber: 5,
        status: 'AWAITING_PAYMENT',
      };

      (prisma.table.findUnique as jest.Mock).mockResolvedValue(mockTable);
      (prisma.item.findMany as jest.Mock).mockResolvedValue([mockItem]);
      (prisma.$transaction as jest.Mock).mockResolvedValue({
        success: true,
        orderId: mockOrder.id,
        orderNumber: mockOrder.orderNumber,
        shiftOrderNumber: mockOrder.shiftOrderNumber,
        status: mockOrder.status,
      });

      const response = await request(app)
        .post('/api/customer/orders')
        .send({
          tableCode: 'T1',
          customerName: 'John Doe',
          items: [
            {
              itemId: 'item-1',
              quantity: 1,
              modifierIds: [],
            },
          ],
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('orderId');
      expect(response.body).toHaveProperty('orderNumber');
    });
  });

  describe('GET /api/customer/orders/:orderId', () => {
    it('should return 404 if order not found', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/customer/orders/invalid-id');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error', 'Order not found');
    });

    it('should return order details', async () => {
      const mockOrder = {
        id: 'order-1',
        orderNumber: 42,
        shiftOrderNumber: 5,
        customerName: 'John Doe',
        status: 'AWAITING_PAYMENT',
        subtotal: 45.0,
        tax: 0.0,
        total: 45.0,
        customerPaymentMethod: 'COUNTER',
        table: {
          code: 'T1',
          number: 1,
          name: 'Table 1',
        },
        items: [
          {
            id: 'oi-1',
            quantity: 1,
            unitPrice: 45.0,
            notes: null,
            item: {
              id: 'item-1',
              name: 'Latte',
              description: 'Espresso with milk',
            },
            variant: null,
            modifiers: [],
          },
        ],
        createdAt: new Date('2024-01-01T10:00:00Z'),
        updatedAt: new Date('2024-01-01T10:00:00Z'),
      };

      (prisma.order.findUnique as jest.Mock).mockResolvedValue(mockOrder);

      const response = await request(app).get('/api/customer/orders/order-1');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', 'order-1');
      expect(response.body).toHaveProperty('orderNumber', 42);
      expect(response.body).toHaveProperty('customerName', 'John Doe');
      expect(response.body).toHaveProperty('items');
    });
  });

  describe('GET /api/customer/orders/:orderId/status', () => {
    it('should return 404 if order not found', async () => {
      (prisma.order.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/customer/orders/invalid-id/status');

      expect(response.status).toBe(404);
    });

    it('should return order status', async () => {
      const mockOrder = {
        id: 'order-1',
        status: 'PREPARING',
        updatedAt: new Date('2024-01-01T10:05:00Z'),
      };

      (prisma.order.findUnique as jest.Mock).mockResolvedValue(mockOrder);

      const response = await request(app).get('/api/customer/orders/order-1/status');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', 'order-1');
      expect(response.body).toHaveProperty('status', 'PREPARING');
      expect(response.body).toHaveProperty('updatedAt');
    });
  });
});
