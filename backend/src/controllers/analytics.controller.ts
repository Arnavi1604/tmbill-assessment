import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

export const getOrdersPerDay = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const isPostgres = process.env.DATABASE_URL?.startsWith('postgres') || false;

    let activeDaily: Array<{ date: string; count: number }> = [];
    let archivedDaily: Array<{ date: string; count: number }> = [];

    if (isPostgres) {
      activeDaily = await prisma.$queryRawUnsafe(`
        SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS date, COUNT(*)::int AS count 
        FROM "Order" 
        GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD') 
        ORDER BY date ASC
      `);

      archivedDaily = await prisma.$queryRawUnsafe(`
        SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS date, COUNT(*)::int AS count 
        FROM "OrderArchive" 
        GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD') 
        ORDER BY date ASC
      `);
    } else {
      activeDaily = await prisma.$queryRawUnsafe(`
        SELECT strftime('%Y-%m-%d', created_at) AS date, COUNT(*) AS count 
        FROM "Order" 
        GROUP BY strftime('%Y-%m-%d', created_at) 
        ORDER BY date ASC
      `);

      archivedDaily = await prisma.$queryRawUnsafe(`
        SELECT strftime('%Y-%m-%d', created_at) AS date, COUNT(*) AS count 
        FROM "OrderArchive" 
        GROUP BY strftime('%Y-%m-%d', created_at) 
        ORDER BY date ASC
      `);
    }

    const mergedMap: Record<string, number> = {};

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
  } catch (error) {
    next(error);
  }
};

export const getRevenuePerStore = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const activeRevenue = await prisma.order.groupBy({
      by: ['store_id'],
      _sum: {
        total_amount: true,
      },
    });

    const archivedRevenue = await prisma.orderArchive.groupBy({
      by: ['store_id'],
      _sum: {
        total_amount: true,
      },
    });

    const revenueMap: Record<string, number> = {};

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
  } catch (error) {
    next(error);
  }
};

export const getTopItems = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const activeItems = await prisma.orderItem.groupBy({
      by: ['item_id'],
      _sum: {
        qty: true,
      },
    });

    const itemSalesMap: Record<string, number> = {};

    activeItems.forEach((item) => {
      itemSalesMap[item.item_id] = (itemSalesMap[item.item_id] || 0) + (item._sum.qty || 0);
    });

    const archives = await prisma.orderArchive.findMany({
      select: {
        items: true,
      },
    });

    archives.forEach((archive) => {
      try {
        const itemsList: Array<{ item_id: string; qty: number }> = JSON.parse(archive.items);
        itemsList.forEach((item) => {
          itemSalesMap[item.item_id] = (itemSalesMap[item.item_id] || 0) + item.qty;
        });
      } catch (err) {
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
  } catch (error) {
    next(error);
  }
};
