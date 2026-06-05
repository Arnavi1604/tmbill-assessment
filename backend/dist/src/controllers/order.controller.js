"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getOrders = exports.createOrder = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const socket_service_1 = require("../sockets/socket.service");
const client_1 = require("@prisma/client");
const ITEM_PRICES = {
    item_1: 10.0,
    item_2: 15.5,
    item_3: 8.0,
    item_4: 4.5,
    item_5: 12.0,
};
const DEFAULT_ITEM_PRICE = 10.0;
const createOrder = async (req, res, next) => {
    try {
        const { store_id, items } = req.body;
        let total_amount = 0;
        for (const item of items) {
            const price = ITEM_PRICES[item.item_id] ?? DEFAULT_ITEM_PRICE;
            total_amount += price * item.qty;
        }
        const order = await prisma_1.default.order.create({
            data: {
                store_id,
                total_amount: Math.round(total_amount * 100) / 100,
                status: client_1.OrderStatus.PLACED,
                items: {
                    create: items.map((i) => ({
                        item_id: i.item_id,
                        qty: i.qty,
                    })),
                },
            },
            include: {
                items: true,
            },
        });
        socket_service_1.socketService.emitOrderCreated(store_id, order);
        res.status(201).json({
            status: 'success',
            data: order,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createOrder = createOrder;
const getOrders = async (req, res, next) => {
    try {
        const store_id = req.query.store_id;
        const page = Number(req.query.page);
        const limit = Number(req.query.limit);
        const skip = (page - 1) * limit;
        const [orders, totalOrders] = await prisma_1.default.$transaction([
            prisma_1.default.order.findMany({
                where: { store_id },
                include: { items: true },
                orderBy: { created_at: 'desc' },
                skip,
                take: limit,
            }),
            prisma_1.default.order.count({
                where: { store_id },
            }),
        ]);
        const totalPages = Math.ceil(totalOrders / limit);
        res.status(200).json({
            status: 'success',
            data: orders,
            meta: {
                totalOrders,
                totalPages,
                currentPage: page,
                limit,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getOrders = getOrders;
const updateOrderStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const existingOrder = await prisma_1.default.order.findUnique({
            where: { id },
        });
        if (!existingOrder) {
            res.status(404).json({
                status: 'fail',
                message: 'Order not found',
            });
            return;
        }
        const updatedOrder = await prisma_1.default.order.update({
            where: { id },
            data: { status: status },
            include: { items: true },
        });
        socket_service_1.socketService.emitOrderUpdated(updatedOrder.store_id, updatedOrder);
        res.status(200).json({
            status: 'success',
            data: updatedOrder,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateOrderStatus = updateOrderStatus;
