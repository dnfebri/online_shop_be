import { Injectable, OnModuleInit } from '@nestjs/common';
import {
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { Server } from 'socket.io';
import socketPort from 'src/config/env';

const socketConfig = socketPort();

@Injectable()
@WebSocketGateway(socketConfig.wsPort, {
  cors: { origin: `*` },
})
export class SocketService implements OnModuleInit {
  @WebSocketServer()
  server: Server;

  onModuleInit() {
    this.server.on('connection', (socket) => {
      socket;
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
