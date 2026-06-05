import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

export const archiveOldOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 30);

    const oldOrders = await prisma.order.findMany({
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

    await prisma.$transaction([
      prisma.orderArchive.createMany({
        data: oldOrders.map((order) => ({
          id: order.id,
          store_id: order.store_id,
          total_amount: order.total_amount,
          status: order.status,
          created_at: order.created_at,
          items: JSON.stringify(
            order.items.map((item) => ({
              item_id: item.item_id,
              qty: item.qty,
            }))
          ),
        })),
      }),
      prisma.order.deleteMany({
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
  } catch (error) {
    next(error);
  }
};
