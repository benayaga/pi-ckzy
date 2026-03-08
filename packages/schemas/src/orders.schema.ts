import { z } from 'zod';

export const CreateOrderSchema = z.object({
  merchantId: z.string().min(1),
  pickupTime: z.string().datetime(),
  specialInstructions: z.string().max(300).optional(),
  items: z.array(
    z.object({
      catalogItemId: z.string().min(1),
      quantity: z.number().int().positive()
    })
  ).min(1)
});

export const OrderByIdParamsSchema = z.object({
  id: z.string().min(1)
});

export const ListOrdersQuerySchema = z.object({
  status: z.string().optional(),
  page: z.coerce.number().optional(),
  per_page: z.coerce.number().optional()
});
