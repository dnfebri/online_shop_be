import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { Repository } from 'typeorm';
import { CreateAdminLogsDTO } from './dto/create-admin-logs.dto';
import { Admin } from 'src/entities/admin.entity';

@Injectable()
export class AdminLogsService {
  constructor(
    @InjectRepository(AdminActivity)
    private repository: Repository<AdminActivity>,
  ) {}

  async create(payload: CreateAdminLogsDTO, session: Admin) {
    return await this.repository.save(
      this.repository.create({
        ...payload,
        admin: { id: session.id },
      }),
    );
  }
}
