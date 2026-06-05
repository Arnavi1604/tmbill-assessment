"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatusSchema = exports.getOrdersSchema = exports.createOrderSchema = void 0;
const zod_1 = require("zod");
exports.createOrderSchema = zod_1.z.object({
    body: zod_1.z.object({
        store_id: zod_1.z.string({ required_error: 'Store ID is required' }).min(1, 'Store ID is required'),
        items: zod_1.z
            .array(zod_1.z.object({
            item_id: zod_1.z.string({ required_error: 'Item ID is required' }).min(1, 'Item ID is required'),
            qty: zod_1.z
                .number({ required_error: 'Quantity is required' })
                .int('Quantity must be an integer')
                .positive('Quantity must be a positive integer'),
        }), { required_error: 'Items list is required' })
            .min(1, 'At least one item is required'),
    }),
});
exports.getOrdersSchema = zod_1.z.object({
    query: zod_1.z.object({
        store_id: zod_1.z.string({ required_error: 'Store ID is required' }).min(1, 'Store ID is required'),
        page: zod_1.z.coerce
            .number({ invalid_type_error: 'Page must be a number' })
            .int('Page must be an integer')
            .min(1, 'Page must be at least 1')
            .optional()
            .default(1),
        limit: zod_1.z.coerce
            .number({ invalid_type_error: 'Limit must be a number' })
            .int('Limit must be an integer')
            .min(1, 'Limit must be at least 1')
            .max(100, 'Limit cannot exceed 100')
            .optional()
            .default(10),
    }),
});
exports.updateOrderStatusSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string({ required_error: 'Order ID is required' }).uuid('Invalid order ID format'),
    }),
    body: zod_1.z.object({
        status: zod_1.z.enum(['PLACED', 'PREPARING', 'COMPLETED'], {
            errorMap: () => ({ message: 'Status must be PLACED, PREPARING, or COMPLETED' }),
        }),
    }),
});
