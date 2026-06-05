"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.socketService = void 0;
const socket_io_1 = require("socket.io");
class SocketService {
    io = null;
    init(server) {
        const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
        this.io = new socket_io_1.Server(server, {
            cors: {
                origin: corsOrigin,
                methods: ['GET', 'POST', 'PATCH'],
            },
        });
        this.io.on('connection', (socket) => {
            socket.on('join_store', (storeId) => {
                if (storeId) {
                    // Clone the rooms Set before iterating to avoid mutation side-effects
                    Array.from(socket.rooms).forEach((room) => {
                        if (room.startsWith('store_')) {
                            socket.leave(room);
                        }
                    });
                    const roomName = `store_${storeId}`;
                    socket.join(roomName);
                    socket.emit('joined_room', { room: roomName });
                }
            });
            socket.on('disconnect', () => { });
        });
        return this.io;
    }
    getIO() {
        if (!this.io) {
            throw new Error('Socket.IO is not initialized!');
        }
        return this.io;
    }
    emitOrderCreated(storeId, order) {
        if (this.io) {
            const roomName = `store_${storeId}`;
            this.io.to(roomName).emit('ORDER_CREATED', order);
            this.io.to('global').emit('ORDER_CREATED', order);
        }
    }
    emitOrderUpdated(storeId, order) {
        if (this.io) {
            const roomName = `store_${storeId}`;
            this.io.to(roomName).emit('ORDER_UPDATED', order);
            this.io.to('global').emit('ORDER_UPDATED', order);
        }
    }
}
exports.socketService = new SocketService();
