import {
  ConnectedSocket,
  MessageBody,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';

import {
  ClientToServerEvents,
  ServerToClientEvents,
  UserTokenInfo,
} from 'src/shared';
import { ACCESS_TOKEN_NAME } from 'src/auth/utils';
import { UsersService } from 'src/users';

export const SocketEventsSubscribeMessage = SubscribeMessage<
  keyof ClientToServerEvents
>;

const getCookieValue = (
  cookieHeader: string | undefined,
  name: string,
): string | undefined => {
  if (!cookieHeader) return undefined;

  for (const part of cookieHeader.split(';')) {
    const [cookieName, ...valueParts] = part.trim().split('=');
    if (cookieName === name) {
      return decodeURIComponent(valueParts.join('='));
    }
  }

  return undefined;
};

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_FRONTEND_ORIGIN,
    credentials: true,
  },
})
export class EventsGateway implements OnGatewayInit {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  @WebSocketServer()
  server: Server<ClientToServerEvents, ServerToClientEvents>;

  afterInit(server: Server<ClientToServerEvents, ServerToClientEvents>) {
    server.use(async (socket, next) => {
      try {
        const token = getCookieValue(
          socket.handshake.headers.cookie,
          ACCESS_TOKEN_NAME,
        );
        if (!token) return next(new Error('Unauthorized'));

        const payload = await this.jwtService.verifyAsync<UserTokenInfo>(token);
        socket.data.user = payload;
        return next();
      } catch {
        return next(new Error('Unauthorized'));
      }
    });
  }

  @SocketEventsSubscribeMessage('joinRoom')
  async onJoinRoom(
    @MessageBody() code: string,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const userId = (client.data?.user as UserTokenInfo | undefined)?.sub;
    if (!userId) throw new WsException('Unauthorized');

    const user = await this.usersService
      .findOne({ _id: userId })
      .catch(() => null);
    if (!user?.currentRoom || user.currentRoom.code !== code) {
      throw new WsException('You are not a member of this room');
    }

    if (client.data.roomCode && client.data.roomCode !== code) {
      await client.leave(client.data.roomCode);
    }
    client.data.roomCode = code;
    return client.join(code);
  }

  @SocketEventsSubscribeMessage('leaveRoom')
  async onLeaveRoom(
    @MessageBody() code: string,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    if (client.data?.roomCode && client.data.roomCode !== code) return;

    await client.leave(code);
    client.data.roomCode = undefined;
  }
}
