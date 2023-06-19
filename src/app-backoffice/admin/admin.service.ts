import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Admin } from '../../entities/admin.entity';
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

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Admin[]> {
    return await this.adminsRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findOne(
    condition: EntityCondition<Admin>,
  ): Promise<NullableType<Admin>> {
    const admin = await this.adminsRepository.findOne({
      where: condition,
    });
    if (!admin) {
      throw new ConflictException('Cant find admin');
    }
    return await this.adminsRepository.findOne({
      where: condition,
      relations: ['role'],
    });
  }

  async create(data: CreateAdminDto): Promise<Admin> {
    try {
      return await this.adminsRepository.save(
        this.adminsRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async update(id: string, payload: DeepPartial<Admin>): Promise<Admin> {
    const admin = await this.adminsRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!admin) {
      throw new ConflictException('Cant find admin');
    }
    return await this.adminsRepository.save(
      this.adminsRepository.create({
        id,
        ...payload,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.adminsRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
