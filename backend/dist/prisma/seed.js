"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Starting database seed...');
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.orderArchive.deleteMany({});
    console.log(' Cleaned existing records.');
    const now = new Date();
    const fortyFiveDaysAgo = new Date();
    fortyFiveDaysAgo.setDate(now.getDate() - 45);
    const fortyDaysAgo = new Date();
    fortyDaysAgo.setDate(now.getDate() - 40);
    console.log('Seeding active orders...');
    await prisma.order.create({
        data: {
            store_id: 'store_A',
            total_amount: 35.5,
            status: 'PLACED',
            created_at: now,
            items: {
                create: [
                    { item_id: 'item_1', qty: 2 },
                    { item_id: 'item_2', qty: 1 },
                ],
            },
        },
    });
    await prisma.order.create({
        data: {
            store_id: 'store_A',
            total_amount: 17.0,
            status: 'PREPARING',
            created_at: now,
            items: {
                create: [
                    { item_id: 'item_3', qty: 1 },
                    { item_id: 'item_4', qty: 2 },
                ],
            },
        },
    });
    await prisma.order.create({
        data: {
            store_id: 'store_B',
            total_amount: 31.0,
            status: 'PLACED',
            created_at: now,
            items: {
                create: [{ item_id: 'item_2', qty: 2 }],
            },
        },
    });
    await prisma.order.create({
        data: {
            store_id: 'store_B',
            total_amount: 24.5,
            status: 'COMPLETED',
            created_at: now,
            items: {
                create: [
                    { item_id: 'item_5', qty: 1 },
                    { item_id: 'item_1', qty: 1 },
                    { item_id: 'item_4', qty: 1 },
                ],
            },
        },
    });
    await prisma.order.create({
        data: {
            store_id: 'store_C',
            total_amount: 12.5,
            status: 'PLACED',
            created_at: now,
            items: {
                create: [{ item_id: 'item_unknown', qty: 1 }],
            },
        },
    });
    console.log('Seeding archive-ready old orders (45 days old)...');
    await prisma.order.create({
        data: {
            store_id: 'store_A',
            total_amount: 28.0,
            status: 'COMPLETED',
            created_at: fortyFiveDaysAgo,
            items: {
                create: [
                    { item_id: 'item_2', qty: 1 },
                    { item_id: 'item_3', qty: 1 },
                    { item_id: 'item_4', qty: 1 },
                ],
            },
        },
    });
    await prisma.order.create({
        data: {
            store_id: 'store_B',
            total_amount: 20.0,
            status: 'COMPLETED',
            created_at: fortyFiveDaysAgo,
            items: {
                create: [{ item_id: 'item_1', qty: 2 }],
            },
        },
    });
    console.log(' Seeding pre-archived orders (40 days old)...');
    await prisma.orderArchive.createMany({
        data: [
            {
                id: 'archived-order-1',
                store_id: 'store_A',
                total_amount: 45.0,
                status: 'COMPLETED',
                created_at: fortyDaysAgo,
                items: JSON.stringify([
                    { item_id: 'item_1', qty: 3 },
                    { item_id: 'item_3', qty: 2 },
                ]),
            },
            {
                id: 'archived-order-2',
                store_id: 'store_B',
                total_amount: 15.5,
                status: 'COMPLETED',
                created_at: fortyDaysAgo,
                items: JSON.stringify([{ item_id: 'item_2', qty: 1 }]),
            },
            {
                id: 'archived-order-3',
                store_id: 'store_C',
                total_amount: 50.0,
                status: 'COMPLETED',
                created_at: fortyDaysAgo,
                items: JSON.stringify([
                    { item_id: 'item_1', qty: 2 },
                    { item_id: 'item_2', qty: 2 },
                ]),
            },
        ],
    });
    console.log('Database seeded successfully!');
}
main()
    .catch((e) => {
    console.error(e);
})
    .finally(async () => {
    await prisma.$disconnect();
});
