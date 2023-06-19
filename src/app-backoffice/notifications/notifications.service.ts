import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateNotificationsDto } from './dto/create-notifications.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateNotificationsDto } from './dto/update-notifications.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Notifications } from 'src/entities/notifications.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notifications)
    private notificationsRepository: Repository<Notifications>,
  ) {}

  async create(data: CreateNotificationsDto): Promise<Notifications> {
    try {
      return await this.notificationsRepository.save(
        this.notificationsRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Notifications[]> {
    try {
      return await this.notificationsRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findById(
    condition: EntityCondition<Notifications>,
  ): Promise<NullableType<Notifications>> {
    const notification = this.notificationsRepository.findOne({
      where: condition,
    });
    if (!notification) {
      throw new ConflictException('cant find notification');
    }
    return await this.notificationsRepository.findOne({
      where: condition,
    });
  }

  async update(
    data: UpdateNotificationsDto,
    id: string,
  ): Promise<Notifications> {
    const notification = await this.notificationsRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!notification) {
      throw new ConflictException('cant find notification');
    }
    return await this.notificationsRepository.save(
      this.notificationsRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.notificationsRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
