import { Controller, Get, Request } from '@nestjs/common';
import { Types } from 'mongoose';
import { GameFilter, GamesService } from './games.service';
import { UsersService } from 'src/users';
import { AuthRequest, ControllerResponseReturn } from 'src/types';
import { Game } from 'src/shared';

@Controller('games')
export class GamesController {
  constructor(
    private readonly gamesService: GamesService,
    private readonly usersService: UsersService,
  ) {}

  // @Post('start-a-game')
  // async create(@Body() { name }: Pick<CreateGameDto, 'name'>, @Request() req) {
  //   const user = await this.usersService.findOne({ _id: req.user.sub });
  //   return this.gamesService.create({ name, code: '123', owner: user });
  // }
  @Get('current-game-session')
  async getCurrentGameSession(
    @Request()
    req: AuthRequest,
  ): Promise<ControllerResponseReturn<Game | null>> {
    const user = await this.usersService.findOne({ _id: req.user.sub });

    try {
      const roomId = user.currentRoom?._id;
      if (!roomId) {
        return { data: null, message: 'Game session not found' };
      }

      const filter = {
        room: new Types.ObjectId(roomId),
      } as unknown as GameFilter;
      const game = await this.gamesService.findOne(filter);

      return {
        data: game,
        message: '',
      };
    } catch {
      return { data: null, message: 'Game session not found' };
    }
  }
}
