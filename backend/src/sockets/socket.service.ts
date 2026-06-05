import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';

class SocketService {
  private io: Server | null = null;

  public init(server: HttpServer): Server {
    const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
    this.io = new Server(server, {
      cors: {
        origin: corsOrigin,
        methods: ['GET', 'POST', 'PATCH'],
      },
    });

    this.io.on('connection', (socket: Socket) => {
      socket.on('join_store', (storeId: string) => {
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

      socket.on('disconnect', () => {});
    });

    return this.io;
  }

  public getIO(): Server {
    if (!this.io) {
      throw new Error('Socket.IO is not initialized!');
    }
    return this.io;
  }

  public emitOrderCreated(storeId: string, order: any): void {
    if (this.io) {
      const roomName = `store_${storeId}`;
      this.io.to(roomName).emit('ORDER_CREATED', order);
      this.io.to('global').emit('ORDER_CREATED', order);
    }
  }

  public emitOrderUpdated(storeId: string, order: any): void {
    if (this.io) {
      const roomName = `store_${storeId}`;
      this.io.to(roomName).emit('ORDER_UPDATED', order);
      this.io.to('global').emit('ORDER_UPDATED', order);
    }
  }
}

export const socketService = new SocketService();
