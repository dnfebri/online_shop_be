import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { NotificationTemplate } from 'src/entities/notification-template.entity';
import { CreateNotificationTemplateDto } from './dto/create-notification-template.dto';
import { UpdateNotificationTemplateDto } from './dto/update-notification-template.dto';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class NotificationTemplateService {
  constructor(
    @InjectRepository(NotificationTemplate)
    private notificationsRepository: Repository<NotificationTemplate>,
    private datasource: DataSource,
  ) {}

  async create(
    data: CreateNotificationTemplateDto,
    admin: Admin,
  ): Promise<NotificationTemplate> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(NotificationTemplate, {
          key: data.key,
          template: data.template,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.NOTIFICATION_TEMPLATE, res.key),
        action_type: ACTION_TYPE.CREATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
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
    admin: Admin,
  ): Promise<NotificationTemplate> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const notifTemplate = await queryRunner.manager.findOneOrFail(
      NotificationTemplate,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );

    const meta = getDeepDiff(
      {
        key: notifTemplate.key,
        template: notifTemplate.template,
      },
      { key: data.key, template: data.template },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return notifTemplate;
    }
    try {
      await queryRunner.manager.update(
        NotificationTemplate,
        { id: notifTemplate.id },
        {
          key: data.key,
          template: data.template,
        },
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.NOTIFICATION_TEMPLATE, notifTemplate.key),
        action_type: ACTION_TYPE.UPDATE,
        admin,
        meta,
      });
      await queryRunner.commitTransaction();
      return notifTemplate;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async delete(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const notifTemplate = await queryRunner.manager.findOneOrFail(
      NotificationTemplate,
      {
        where: { id: id },
      },
    );
    try {
      await queryRunner.manager.delete(NotificationTemplate, {
        id: notifTemplate.id,
      });

      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.NOTIFICATION_TEMPLATE, notifTemplate.key),
        action_type: ACTION_TYPE.DELETE,
        admin,
      });
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }
}
