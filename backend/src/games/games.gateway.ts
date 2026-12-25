import {
  ConnectedSocket,
  MessageBody,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SocketEventsSubscribeMessage } from 'src/events/events.gateway';

import {
  ServerToClientEvents,
  ClientToServerEvents,
  ChooseAnswerData,
  UserTokenInfo,
} from 'src/shared';
import { GamesService } from './games.service';
import { UsersService } from 'src/users';
import { compareTwoIds } from 'src/mongo';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_FRONTEND_ORIGIN,
    credentials: true,
  },
})
export class GamesGateway {
  constructor(
    private readonly gameService: GamesService,
    private readonly usersService: UsersService,
  ) {}
  @WebSocketServer()
  server: Server<ClientToServerEvents, ServerToClientEvents>;

  @SocketEventsSubscribeMessage('chooseAnswer')
  async onChooseAnswer(
    @MessageBody() { gameId, answerId }: ChooseAnswerData,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const playerId = (client.data?.user as UserTokenInfo | undefined)?.sub;
    if (!playerId) throw new WsException('Unauthorized');

    const user = await this.usersService
      .findOne({ _id: playerId })
      .catch(() => null);
    if (
      !user?.currentRoom?.game ||
      !compareTwoIds(user.currentRoom.game._id, gameId)
    ) {
      throw new WsException('Game is not part of your current room');
    }

    const game = await this.gameService.updateCurrentPlayerAnswer(
      gameId,
      playerId,
      answerId,
    );
    //Do not emit where no game found === no game found === can't choose answer
    if (!game) return;

    this.server.to(user.currentRoom.code).emit('userChoseAnswer', {
      userAnswer: {
        [`${playerId}`]: game.playersData.get(playerId) || {
          score: 0,
          currentAnswer: answerId,
        },
      },
    });
  }
}
