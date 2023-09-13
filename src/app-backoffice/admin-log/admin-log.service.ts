import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AdminLog } from 'src/entities/admin-log.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Between, Like, Repository } from 'typeorm';

interface LogFilter extends IPaginationOptions {
  action_type?: ACTION_TYPE;
  role?: string;
  name?: string;
  created_at?: Date[];
}

@Injectable()
export class AdminLogService {
  constructor(
    @InjectRepository(AdminLog)
    private adminLogRepository: Repository<AdminLog>,
  ) {}
  createLog(data: any) {
    return this.adminLogRepository.save(
      this.adminLogRepository.create({ ...data }),
    );
  }

  async findManyWithPagination(condition: LogFilter): Promise<AdminLog[]> {
    let startDate;
    let endDate;
    console.log(condition.created_at);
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

    console.log('first');
    try {
      const data = await this.adminLogRepository.find({
        skip: (condition.page - 1) * condition.limit,
        take: condition.limit,
        where: {
          action_type: condition.action_type,
          audit_trail: {
            created_at: condition.created_at && Between(startDate, endDate),
          },
          role: condition.role,
          name: condition.name && Like(`%${condition.name}%`),
        },
      });
      return data;
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<AdminLog>): Promise<AdminLog> {
    const admin = await this.adminLogRepository.findOne({ where: condition });
    if (!admin) {
      throw new NotFoundException('Cant find admin');
    }
    return admin;
  }
}
