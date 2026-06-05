"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.archiveOldOrders = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const archiveOldOrders = async (req, res, next) => {
    try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - 30);
        const oldOrders = await prisma_1.default.order.findMany({
            where: {
                created_at: {
                    lt: cutoffDate,
                },
            },
            include: {
                items: true,
            },
        });
        if (oldOrders.length === 0) {
            res.status(200).json({
                status: 'success',
                message: 'No orders older than 30 days found to archive.',
                count: 0,
            });
            return;
        }
        await prisma_1.default.$transaction([
            prisma_1.default.orderArchive.createMany({
                data: oldOrders.map((order) => ({
                    id: order.id,
                    store_id: order.store_id,
                    total_amount: order.total_amount,
                    status: order.status,
                    created_at: order.created_at,
                    items: JSON.stringify(order.items.map((item) => ({
                        item_id: item.item_id,
                        qty: item.qty,
                    }))),
                })),
            }),
            prisma_1.default.order.deleteMany({
                where: {
                    id: {
                        in: oldOrders.map((o) => o.id),
                    },
                },
            }),
        ]);
        res.status(200).json({
            status: 'success',
            message: `Successfully archived ${oldOrders.length} orders.`,
            count: oldOrders.length,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.archiveOldOrders = archiveOldOrders;
