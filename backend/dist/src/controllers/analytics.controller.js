"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTopItems = exports.getRevenuePerStore = exports.getOrdersPerDay = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const getOrdersPerDay = async (req, res, next) => {
    try {
        const isPostgres = process.env.DATABASE_URL?.startsWith('postgres') || false;
        let activeDaily = [];
        let archivedDaily = [];
        if (isPostgres) {
            activeDaily = await prisma_1.default.$queryRawUnsafe(`
        SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS date, COUNT(*)::int AS count 
        FROM "Order" 
        GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD') 
        ORDER BY date ASC
      `);
            archivedDaily = await prisma_1.default.$queryRawUnsafe(`
        SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS date, COUNT(*)::int AS count 
        FROM "OrderArchive" 
        GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD') 
        ORDER BY date ASC
      `);
        }
        else {
            activeDaily = await prisma_1.default.$queryRawUnsafe(`
        SELECT strftime('%Y-%m-%d', created_at) AS date, COUNT(*) AS count 
        FROM "Order" 
        GROUP BY strftime('%Y-%m-%d', created_at) 
        ORDER BY date ASC
      `);
            archivedDaily = await prisma_1.default.$queryRawUnsafe(`
        SELECT strftime('%Y-%m-%d', created_at) AS date, COUNT(*) AS count 
        FROM "OrderArchive" 
        GROUP BY strftime('%Y-%m-%d', created_at) 
        ORDER BY date ASC
      `);
        }
        const mergedMap = {};
        activeDaily.forEach((item) => {
            const count = Number(item.count);
            mergedMap[item.date] = (mergedMap[item.date] || 0) + count;
        });
        archivedDaily.forEach((item) => {
            const count = Number(item.count);
            mergedMap[item.date] = (mergedMap[item.date] || 0) + count;
        });
        const result = Object.entries(mergedMap)
            .map(([date, count]) => ({ date, count }))
            .sort((a, b) => a.date.localeCompare(b.date));
        res.status(200).json({
            status: 'success',
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getOrdersPerDay = getOrdersPerDay;
const getRevenuePerStore = async (req, res, next) => {
    try {
        const activeRevenue = await prisma_1.default.order.groupBy({
            by: ['store_id'],
            _sum: {
                total_amount: true,
            },
        });
        const archivedRevenue = await prisma_1.default.orderArchive.groupBy({
            by: ['store_id'],
            _sum: {
                total_amount: true,
            },
        });
        const revenueMap = {};
        activeRevenue.forEach((item) => {
            revenueMap[item.store_id] = (revenueMap[item.store_id] || 0) + (item._sum.total_amount || 0);
        });
        archivedRevenue.forEach((item) => {
            revenueMap[item.store_id] = (revenueMap[item.store_id] || 0) + (item._sum.total_amount || 0);
        });
        const result = Object.entries(revenueMap).map(([store_id, revenue]) => ({
            store_id,
            revenue: Math.round(revenue * 100) / 100,
        }));
        res.status(200).json({
            status: 'success',
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getRevenuePerStore = getRevenuePerStore;
const getTopItems = async (req, res, next) => {
    try {
        const activeItems = await prisma_1.default.orderItem.groupBy({
            by: ['item_id'],
            _sum: {
                qty: true,
            },
        });
        const itemSalesMap = {};
        activeItems.forEach((item) => {
            itemSalesMap[item.item_id] = (itemSalesMap[item.item_id] || 0) + (item._sum.qty || 0);
        });
        const archives = await prisma_1.default.orderArchive.findMany({
            select: {
                items: true,
            },
        });
        archives.forEach((archive) => {
            try {
                const itemsList = JSON.parse(archive.items);
                itemsList.forEach((item) => {
                    itemSalesMap[item.item_id] = (itemSalesMap[item.item_id] || 0) + item.qty;
                });
            }
            catch (err) {
                console.error('Failed to parse archived items JSON', err);
            }
        });
        const result = Object.entries(itemSalesMap)
            .map(([item_id, qty]) => ({ item_id, qty }))
            .sort((a, b) => b.qty - a.qty)
            .slice(0, 5);
        res.status(200).json({
            status: 'success',
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getTopItems = getTopItems;
