import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Admin } from './entities/admin.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CreateAdminDto } from './dto/create-admin.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminsRepository: Repository<Admin>,
  ) {}

  findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Admin[]> {
    return this.adminsRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  findOne(condition: EntityCondition<Admin>): Promise<NullableType<Admin>> {
    return this.adminsRepository.findOne({
      where: condition,
      relations: ['role'],
    });
  }

  create(data: CreateAdminDto): Promise<Admin> {
    return this.adminsRepository.save(this.adminsRepository.create(data));
  }

  update(id: string, payload: DeepPartial<Admin>): Promise<Admin> {
    return this.adminsRepository.save(
      this.adminsRepository.create({
        id,
        ...payload,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    await this.adminsRepository.softDelete(id);
  }
}
