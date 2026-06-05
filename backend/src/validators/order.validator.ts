import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    store_id: z.string({ required_error: 'Store ID is required' }).min(1, 'Store ID is required'),
    items: z
      .array(
        z.object({
          item_id: z.string({ required_error: 'Item ID is required' }).min(1, 'Item ID is required'),
          qty: z
            .number({ required_error: 'Quantity is required' })
            .int('Quantity must be an integer')
            .positive('Quantity must be a positive integer'),
        }),
        { required_error: 'Items list is required' }
      )
      .min(1, 'At least one item is required'),
  }),
});

export const getOrdersSchema = z.object({
  query: z.object({
    store_id: z.string({ required_error: 'Store ID is required' }).min(1, 'Store ID is required'),
    page: z.coerce
      .number({ invalid_type_error: 'Page must be a number' })
      .int('Page must be an integer')
      .min(1, 'Page must be at least 1')
      .optional()
      .default(1),
    limit: z.coerce
      .number({ invalid_type_error: 'Limit must be a number' })
      .int('Limit must be an integer')
      .min(1, 'Limit must be at least 1')
      .max(100, 'Limit cannot exceed 100')
      .optional()
      .default(10),
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: z.string({ required_error: 'Order ID is required' }).uuid('Invalid order ID format'),
  }),
  body: z.object({
    status: z.enum(['PLACED', 'PREPARING', 'COMPLETED'], {
      errorMap: () => ({ message: 'Status must be PLACED, PREPARING, or COMPLETED' }),
    }),
  }),
});
