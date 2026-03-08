import { z } from 'zod';

export const ListMerchantsQuerySchema = z.object({
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  radius: z.coerce.number().default(5),
  page: z.coerce.number().optional(),
  per_page: z.coerce.number().optional()
});

export const MerchantByIdParamsSchema = z.object({
  id: z.string().min(1)
});
