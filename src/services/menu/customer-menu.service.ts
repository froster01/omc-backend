import { prisma } from '../../config/database';
import { getCurrentShift } from '../shifts/current-shift.service';

export interface CustomerMenuItem {
  id: string;
  name: string;
  description: string | null;
  basePrice: string;
  imageUrl: string | null;
  isAvailable: boolean;
  variants: Array<{
    id: string;
    name: string;
    priceAdjustment: string;
  }>;
  modifiers: Array<{
    id: string;
    name: string;
    priceAdjustment: string;
  }>;
}

export interface CustomerMenuCategory {
  id: string;
  name: string;
  imageUrl: string | null;
  asksTemperature: boolean;
  items: CustomerMenuItem[];
}

export interface CustomerMenuResponse {
  table: {
    code: string;
    number: number;
    name: string | null;
    isActive: boolean;
  };
  shift: {
    id: string;
    status: string;
    shiftNumber: number;
  } | null;
  menu: {
    categories: CustomerMenuCategory[];
  };
}

/**
 * Get customer menu with table validation and shift status
 */
export async function getCustomerMenu(tableCode: string): Promise<CustomerMenuResponse> {
  // Validate table
  const table = await prisma.table.findUnique({
    where: { code: tableCode },
  });

  if (!table) {
    throw new Error('Table not found');
  }

  if (!table.isActive) {
    throw new Error('Table is not active');
  }

  // Get current shift
  const shift = await getCurrentShift();

  // Get menu categories with items (only visible categories)
  const categories = await prisma.category.findMany({
    where: {
      isVisibleInMenu: true,
    },
    include: {
      items: {
        where: {
          isAvailable: true,
        },
        include: {
          variants: {
            orderBy: { sortOrder: 'asc' },
          },
          modifiers: true,
        },
        orderBy: { name: 'asc' },
      },
    },
    orderBy: { sortOrder: 'asc' },
  });

  // Serialize menu data
  const serializedCategories: CustomerMenuCategory[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    imageUrl: category.imageUrl,
    asksTemperature: category.asksTemperature,
    items: category.items.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      basePrice: item.basePrice.toString(),
      imageUrl: item.imageUrl,
      isAvailable: item.isAvailable,
      variants: item.variants.map((variant) => ({
        id: variant.id,
        name: variant.name,
        priceAdjustment: variant.priceAdjustment.toString(),
      })),
      modifiers: item.modifiers.map((modifier) => ({
        id: modifier.id,
        name: modifier.name,
        priceAdjustment: modifier.priceAdjustment.toString(),
      })),
    })),
  }));

  return {
    table: {
      code: table.code,
      number: table.number,
      name: table.name,
      isActive: table.isActive,
    },
    shift: shift
      ? {
          id: shift.id,
          status: shift.status,
          shiftNumber: shift.shiftNumber,
        }
      : null,
    menu: {
      categories: serializedCategories,
    },
  };
}
