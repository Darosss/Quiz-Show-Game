import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model, ProjectionType, UpdateQuery } from 'mongoose';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { ManageUserInRoom } from './enums';
import { ManagePlayerReadiness, Room, User } from 'src/shared';
import { Room as RoomSchema } from './schemas/room.schema';
export type RoomFilter = QueryFilter<Room>;
type ProjectonType = ProjectionType<Room>;

const populate = [
  { path: 'players', select: { password: 0 } },
  { path: 'owner', select: { password: 0 } },
  { path: 'game' },
];

@Injectable()
export class RoomsService {
  constructor(
    @InjectModel(RoomSchema.name)
    private roomModel: Model<Room>,
  ) {}

  async create(data: CreateRoomDto): Promise<Room> {
    const createdRoom = new this.roomModel(data);
    return createdRoom.save();
  }

  findAll(): Promise<Room[]> {
    return this.roomModel.find().lean().exec();
  }

  async findOne(filter: RoomFilter, projection?: ProjectonType): Promise<Room> {
    const foundRoom = await this.roomModel
      .findOne(filter, projection, {
        populate,
      })
      .lean()
      .exec();

    if (!foundRoom)
      throw new NotFoundException({
        message: `Room not found`,
      });

    return foundRoom;
  }

  async findById(id: string, projection?: ProjectonType): Promise<Room> {
    const foundRoom = await this.roomModel
      .findById(id, projection)
      .lean()
      .exec();

    if (!foundRoom)
      throw new NotFoundException({
        message: `Room not found`,
      });

    return foundRoom;
  }

  async update(id: string, updateData: UpdateRoomDto): Promise<Room> {
    const updatedRoom = await this.roomModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updatedRoom)
      throw new NotFoundException({
        message: `Room not found`,
      });

    return updatedRoom;
  }

  remove(id: string) {
    return this.roomModel.findByIdAndDelete(id);
  }

  async manageUserInRoom(
    roomId: string,
    userId: string,
    action: ManageUserInRoom,
  ): Promise<Room> {
    const update: UpdateQuery<Room> = {};

    if (action === ManageUserInRoom.ADD) {
      update.$push = { players: userId };
    } else if (action === ManageUserInRoom.REMOVE) {
      update.$pull = { players: userId };
    }

    const room = await this.roomModel
      .findByIdAndUpdate(roomId, update, {
        new: true,
        populate,
      })
      .lean()
      .exec();

    if (!room) throw new NotFoundException('Room not found');

    return room;
  }

  async changeRoomsOwner(roomId: string, newOwner: User) {
    Logger.log('change rooms owner', roomId, newOwner);
    return await this.roomModel.findByIdAndUpdate(roomId, {
      owner: newOwner,
    });
  }

  async manageUserReadiness(
    room: Room,
    userId: string,
    action: ManagePlayerReadiness,
  ): Promise<Room> {
    const update: UpdateQuery<Room> = {};
    if (action === ManagePlayerReadiness.READY) {
      update.$push = { playersReadiness: userId };
    } else if (action === ManagePlayerReadiness.NOT_READY) {
      update.$pull = { playersReadiness: userId };
    }

    //Note: the reason why I add +1 is because its checking before update
    if (
      room.players.length === room.playersReadiness.length + 1 &&
      action === ManagePlayerReadiness.READY
    )
      update.$set = { canStart: true };
    else update.$set = { canStart: false };

    const updatedRoom = await this.roomModel
      .findByIdAndUpdate(room._id, update, { populate, new: true })
      .lean()
      .exec();

    if (!updatedRoom) throw new NotFoundException('Room not found');

    return updatedRoom;
  }
}
