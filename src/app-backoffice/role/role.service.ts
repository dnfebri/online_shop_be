import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, DeepPartial, Repository } from 'typeorm';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateRoleDto } from './dto/create-role.dto';
import { AdminRole } from 'src/entities/admin-role.entity';
import { Admin } from 'src/entities/admin.entity';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
import * as deepDiff from 'deep-diff';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(AdminRole)
    private roleRepository: Repository<AdminRole>,
    private datasource: DataSource,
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

  async create(data: CreateRoleDto, admin?: Admin): Promise<AdminRole> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(AdminRole, {
          name: data.name,
          permissions: data.permissions,
        }),
      );

      if (admin)
        await queryRunner.manager.insert(AdminActivity, {
          action: createLog(ModuleName.ROLE, res.name),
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

  async update(
    data: DeepPartial<AdminRole>,
    id: number,
    admin: Admin,
  ): Promise<AdminRole> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const role = await queryRunner.manager.findOneOrFail(AdminRole, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const meta = getDeepDiff({ name: role.name }, { name: data.name });

    const permissionDiff = deepDiff(role.permissions, data.permissions);
    if (permissionDiff)
      Object.assign(meta, {
        permissions: `${role.permissions} -> ${data.permissions}`,
      });

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return role;
    }
    try {
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.ROLE, role.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });
      role.name = data.name ?? role.name;
      role.permissions = data.permissions ?? role.permissions;
      const res = await queryRunner.manager.save(role);
      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async softDelete(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const role = await queryRunner.manager.findOneOrFail(AdminRole, {
      where: { id: id },
    });
    try {
      await queryRunner.manager.delete(AdminRole, { id: role.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.ROLE, role.name),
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
