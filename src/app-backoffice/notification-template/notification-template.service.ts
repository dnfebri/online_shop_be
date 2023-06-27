import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { NotificationTemplate } from 'src/entities/notification-template.entity';
import { CreateNotificationTemplateDto } from './dto/create-notification-template.dto';
import { UpdateNotificationTemplateDto } from './dto/update-notification-template.dto';

@Injectable()
export class NotificationTemplateService {
  constructor(
    @InjectRepository(NotificationTemplate)
    private notificationsRepository: Repository<NotificationTemplate>,
  ) {}

  async create(
    data: CreateNotificationTemplateDto,
  ): Promise<NotificationTemplate> {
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
  ): Promise<NotificationTemplate[]> {
    try {
      return await this.notificationsRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findBy(
    condition: EntityCondition<NotificationTemplate>,
  ): Promise<NullableType<NotificationTemplate>> {
    const notification = this.notificationsRepository.findOne({
      where: condition,
    });
    if (!notification) {
      throw new ConflictException('cant find notification template');
    }
    return await this.notificationsRepository.findOne({
      where: condition,
    });
  }

  async update(
    data: UpdateNotificationTemplateDto,
    id: number,
  ): Promise<NotificationTemplate> {
    const notification = await this.notificationsRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!notification) {
      throw new ConflictException('cant find notification template');
    }
    return await this.notificationsRepository.save(
      this.notificationsRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: number): Promise<void> {
    try {
      await this.notificationsRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
