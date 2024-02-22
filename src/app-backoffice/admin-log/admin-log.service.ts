import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Between, Like, Repository } from 'typeorm';

interface LogFilter extends IPaginationOptions {
  action_type?: ACTION_TYPE;
  role?: number;
  name?: string;
  created_at?: Date[];
}

@Injectable()
export class AdminLogService {
  constructor(
    @InjectRepository(AdminActivity)
    private adminLogRepository: Repository<AdminActivity>,
  ) {}
  createLog(data: any) {
    return this.adminLogRepository.save(
      this.adminLogRepository.create({ ...data }),
    );
  }

  async findManyWithPagination(
    condition: LogFilter,
  ): Promise<[AdminActivity[], number]> {
    let startDate;
    let endDate;
    if (condition.created_at) {
      const parts = condition.created_at[0].toString().split(/[/\s:]+/);
      const parts2 = condition.created_at[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      startDate = formattedDate + ':00.000000';
      endDate = formattedDate2 + ':00.000000';
    }

    try {
      const [data, count] = await this.adminLogRepository.findAndCount({
        skip: (condition.page - 1) * condition.limit,
        take: condition.limit,
        select: { admin: { name: true } },
        relations: { admin: { role: true } },
        where: {
          action_type: condition.action_type,
          audit_trail: {
            created_at: condition.created_at && Between(startDate, endDate),
          },
          admin: {
            role: condition.role ? { id: condition.role } : undefined,
            name: condition.name && Like(`%${condition.name}%`),
          },
        },
        order: { id: 'DESC' },
      });
      return [data, count];
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException();
    }
  }

  async findOne(
    condition: EntityCondition<AdminActivity>,
  ): Promise<AdminActivity> {
    const admin = await this.adminLogRepository.findOne({
      where: condition,
      relations: { admin: true },
    });
    if (!admin) {
      throw new NotFoundException('Cant find admin');
    }
    return admin;
  }
}
