import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface SignalPayload {
  roomId: string;
  data: any;
}

@WebSocketGateway({ cors: { origin: '*' } })
export class SignalingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private rooms: Map<string, string[]> = new Map();

  handleConnection(socket: Socket) {
    console.log(`✅ Client connected: ${socket.id}`);
  }

  handleDisconnect(socket: Socket) {
    console.log(`❌ Client disconnected: ${socket.id}`);
    this.rooms.forEach((users, roomId) => {
      this.rooms.set(
        roomId,
        users.filter((id) => id !== socket.id),
      );
    });
  }

  @SubscribeMessage('join')
  handleJoin(socket: Socket, roomId: string) {
    if (!this.rooms.has(roomId)) this.rooms.set(roomId, []);
    const users = this.rooms.get(roomId)!;
    users.push(socket.id);
    socket.join(roomId);
    console.log(`📦 ${socket.id} joined room ${roomId}`);
    socket.to(roomId).emit('peer-joined', socket.id);
  }

  @SubscribeMessage('signal')
  handleSignal(socket: Socket, payload: SignalPayload) {
    socket.to(payload.roomId).emit('signal', {
      senderId: socket.id,
      data: payload.data,
    });
  }
}
