import { Injectable } from '@nestjs/common';
import { Role } from './entities/role.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateRoleDto } from './dto/create-role.dto';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Role[]> {
    return this.roleRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  findOne(condition: EntityCondition<Role>): Promise<NullableType<Role>> {
    return this.roleRepository.findOne({
      where: condition,
    });
  }

  create(data: CreateRoleDto): Promise<Role> {
    return this.roleRepository.save(this.roleRepository.create(data));
  }

  update(data: DeepPartial<Role>, id: string): Promise<Role> {
    return this.roleRepository.save(
      this.roleRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    await this.roleRepository.softDelete(id);
  }
}
