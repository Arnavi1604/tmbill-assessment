import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { socketService } from '../sockets/socket.service';
import { OrderStatus } from '@prisma/client';

const ITEM_PRICES: Record<string, number> = {
  item_1: 10.0,
  item_2: 15.5,
  item_3: 8.0,
  item_4: 4.5,
  item_5: 12.0,
};

const DEFAULT_ITEM_PRICE = 10.0;

export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { store_id, items } = req.body;

    let total_amount = 0;
    for (const item of items) {
      const price = ITEM_PRICES[item.item_id] ?? DEFAULT_ITEM_PRICE;
      total_amount += price * item.qty;
    }

    const order = await prisma.order.create({
      data: {
        store_id,
        total_amount: Math.round(total_amount * 100) / 100,
        status: OrderStatus.PLACED,
        items: {
          create: items.map((i: { item_id: string; qty: number }) => ({
            item_id: i.item_id,
            qty: i.qty,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    socketService.emitOrderCreated(store_id, order);

    res.status(201).json({
      status: 'success',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const store_id = req.query.store_id as string;
    const page = Number(req.query.page);
    const limit = Number(req.query.limit);

    const skip = (page - 1) * limit;

    const [orders, totalOrders] = await prisma.$transaction([
      prisma.order.findMany({
        where: { store_id },
        include: { items: true },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({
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
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existingOrder = await prisma.order.findUnique({
      where: { id },
    });

    if (!existingOrder) {
      res.status(404).json({
        status: 'fail',
        message: 'Order not found',
      });
      return;
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status: status as OrderStatus },
      include: { items: true },
    });

    socketService.emitOrderUpdated(updatedOrder.store_id, updatedOrder);

    res.status(200).json({
      status: 'success',
      data: updatedOrder,
    });
  } catch (error) {
    next(error);
  }
};
