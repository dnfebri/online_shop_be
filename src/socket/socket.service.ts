import { Injectable, OnModuleInit } from '@nestjs/common';
import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@Injectable()
@WebSocketGateway({ cors: { origin: 'http://localhost:3232' } })
export class SocketService implements OnModuleInit {
  @WebSocketServer()
  server: Server;

  onModuleInit() {
    this.server.on('connection', (socket) => {
      console.log('connected');
      console.log(socket.id);
    });
  }
  @SubscribeMessage('newNorification')
  onNewNotification(@MessageBody() bodY: any) {
    this.server.emit('onNotification', {
      notification: 'New Notification',
      content: bodY,
    });
  }
}
