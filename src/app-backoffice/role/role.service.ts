import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateRoleDto } from './dto/create-role.dto';
import { Role } from 'src/entities/role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Role[]> {
    try {
      return await this.roleRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<Role>): Promise<NullableType<Role>> {
    const role = await this.roleRepository.findOne({
      where: condition,
    });
    if (!role) {
      throw new ConflictException('cant find role');
    }
    return await this.roleRepository.findOne({
      where: condition,
      relations: ['admin'],
    });
  }

  async create(data: CreateRoleDto): Promise<Role> {
    try {
      return await this.roleRepository.save(this.roleRepository.create(data));
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async update(data: DeepPartial<Role>, id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!role) {
      throw new ConflictException('cant find role');
    }
    return await this.roleRepository.save(
      this.roleRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.roleRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
