import { prisma } from '../../config/database';
import { getCurrentShift } from '../shifts/current-shift.service';
import { Prisma } from '@prisma/client';

export interface CustomerOrderItem {
  itemId: string;
  variantId?: string;
  quantity: number;
  modifierIds: string[];
  notes?: string;
  temperature?: 'hot' | 'cold';
}

export interface CreateCustomerOrderData {
  tableCode: string;
  customerName: string;
  items: CustomerOrderItem[];
}

export interface CreateCustomerOrderResult {
  success: boolean;
  orderId: string;
  orderNumber: number;
  shiftOrderNumber: number;
  status: string;
}

/**
 * Validate and create a customer order
 */
export async function createCustomerOrder(
  data: CreateCustomerOrderData
): Promise<CreateCustomerOrderResult> {
  // Validate input
  if (!data.tableCode || !data.customerName || !data.items || data.items.length === 0) {
    throw new Error('Missing required fields');
  }

  if (data.customerName.trim().length === 0) {
    throw new Error('Customer name is required');
  }

  if (data.items.length === 0) {
    throw new Error('At least one item is required');
  }

  // Validate table exists and is active
  const table = await prisma.table.findUnique({
    where: { code: data.tableCode },
  });

  if (!table) {
    throw new Error('Table not found');
  }

  if (!table.isActive) {
    throw new Error('Table is not active');
  }

  // Get all item IDs to validate
  const itemIds = data.items.map((item) => item.itemId);
  const items = await prisma.item.findMany({
    where: { id: { in: itemIds } },
    include: {
      variants: true,
      modifiers: true,
    },
  });

  if (items.length !== itemIds.length) {
    throw new Error('One or more items not found');
  }

  // Create map for quick lookup
  const itemMap = new Map(items.map((item) => [item.id, item]));

  // Validate all items exist and are available
  for (const orderItem of data.items) {
    const item = itemMap.get(orderItem.itemId);
    if (!item) {
      throw new Error(`Item ${orderItem.itemId} not found`);
    }
    if (!item.isAvailable) {
      throw new Error(`Item ${item.name} is not available`);
    }
  }

  // Use transaction to create order
  return await prisma.$transaction(async (tx) => {
    // Get current shift
    const shift = await tx.shift.findFirst({
      where: { status: 'OPEN' },
    });

    if (!shift) {
      throw new Error('No open shift. Please contact staff.');
    }

    // Get next order number for this shift
    const shiftOrderNumber = shift.nextOrderNumber;

    // Update shift to increment order number
    await tx.shift.update({
      where: { id: shift.id },
      data: { nextOrderNumber: { increment: 1 } },
    });

    // Calculate order totals
    let subtotal = new Prisma.Decimal(0);
    const orderItemsData = [];

    for (const orderItem of data.items) {
      const item = itemMap.get(orderItem.itemId)!;
      let unitPrice = item.basePrice;

      // Add variant price adjustment
      if (orderItem.variantId) {
        const variant = item.variants.find((v) => v.id === orderItem.variantId);
        if (variant) {
          unitPrice = unitPrice.add(variant.priceAdjustment);
        }
      }

      // Add modifier price adjustments
      for (const modifierId of orderItem.modifierIds || []) {
        const modifier = item.modifiers.find((m) => m.id === modifierId);
        if (modifier) {
          unitPrice = unitPrice.add(modifier.priceAdjustment);
        }
      }

      const itemTotal = unitPrice.mul(orderItem.quantity);
      subtotal = subtotal.add(itemTotal);

      orderItemsData.push({
        itemId: orderItem.itemId,
        variantId: orderItem.variantId || null,
        quantity: orderItem.quantity,
        unitPrice,
        notes: orderItem.notes || null,
        modifiers: orderItem.modifierIds
          ? {
              create: orderItem.modifierIds.map((modifierId) => ({
                modifierId,
              })),
            }
          : undefined,
      });
    }

    // Tax calculation (if applicable)
    const tax = new Prisma.Decimal(0); // No tax for now
    const total = subtotal.add(tax);

    // Get global order number
    const lastOrder = await tx.order.findFirst({
      orderBy: { orderNumber: 'desc' },
      select: { orderNumber: true },
    });
    const orderNumber = (lastOrder?.orderNumber || 0) + 1;

    // Create order
    const order = await tx.order.create({
      data: {
        orderNumber,
        shiftId: shift.id,
        shiftOrderNumber,
        tableCode: data.tableCode,
        customerName: data.customerName.trim(),
        status: 'AWAITING_PAYMENT',
        subtotal,
        tax,
        total,
        customerPaymentMethod: 'COUNTER',
        items: {
          create: orderItemsData,
        },
      },
    });

    return {
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      shiftOrderNumber: order.shiftOrderNumber!,
      status: order.status,
    };
  });
}

/**
 * Get order details for customer confirmation page
 */
export async function getCustomerOrderDetails(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          item: true,
          variant: true,
          modifiers: {
            include: {
              modifier: true,
            },
          },
        },
      },
      table: true,
    },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    shiftOrderNumber: order.shiftOrderNumber,
    customerName: order.customerName,
    status: order.status,
    subtotal: order.subtotal.toString(),
    tax: order.tax.toString(),
    total: order.total.toString(),
    customerPaymentMethod: order.customerPaymentMethod,
    table: {
      code: order.table.code,
      number: order.table.number,
      name: order.table.name,
    },
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toString(),
      notes: item.notes,
      item: {
        id: item.item.id,
        name: item.item.name,
        description: item.item.description,
      },
      variant: item.variant
        ? {
            id: item.variant.id,
            name: item.variant.name,
          }
        : null,
      modifiers: item.modifiers.map((m) => ({
        id: m.modifier.id,
        name: m.modifier.name,
      })),
    })),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

/**
 * Get order status only (lightweight for polling)
 */
export async function getCustomerOrderStatus(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      status: true,
      updatedAt: true,
    },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  return {
    id: order.id,
    status: order.status,
    updatedAt: order.updatedAt.toISOString(),
  };
}
