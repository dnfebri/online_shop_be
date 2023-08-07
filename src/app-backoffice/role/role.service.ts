import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateRoleDto } from './dto/create-role.dto';
import { AdminRole } from 'src/entities/admin-role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(AdminRole)
    private roleRepository: Repository<AdminRole>,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<AdminRole[]> {
    try {
      return await this.roleRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<AdminRole>): Promise<AdminRole> {
    const role = await this.roleRepository.findOne({
      where: condition,
    });
    if (!role) {
      throw new NotFoundException('cant find role');
    }
    return role;
  }

  async create(data: CreateRoleDto): Promise<AdminRole> {
    try {
      return await this.roleRepository.save(this.roleRepository.create(data));
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async update(data: DeepPartial<AdminRole>, id: number): Promise<AdminRole> {
    const role = await this.findOne({
      id,
    });
    role.name = data.name ?? role.name;
    role.permissions = data.permissions ?? role.permissions;
    return await role.save();
  }

  async softDelete(id: number): Promise<void> {
    const role = await this.findOne({
      id,
    });
    await role?.remove();
  }
}
