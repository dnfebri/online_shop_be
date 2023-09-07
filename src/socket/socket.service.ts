import { Injectable, OnModuleInit } from '@nestjs/common';
import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@Injectable()
@WebSocketGateway(8456, { cors: { origin: `*` } })
export class SocketService implements OnModuleInit {
  @WebSocketServer()
  server: Server;

  onModuleInit() {
    this.server.on('connection', (socket) => {
      console.log('connected');
      console.log(socket.id);
    });
  }
  @SubscribeMessage('newNotification')
  onNewNotification(@MessageBody() bodY: any) {
    this.server.emit('onNotification', {
      notification: 'New Notification',
      content: bodY,
    });
  }
}
