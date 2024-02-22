import {
  BadRequestException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Admin } from '../../entities/admin.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CreateAdminDto } from './dto/create-admin.dto';
import { RoleService } from '../role/role.service';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { compare } from 'bcrypt';
import { ChangePasswordDTO } from './dto/change-password.dto';
import { User } from 'src/entities/user.entity';
import {
  createLog,
  deleteLog,
  updateLog,
  updatePasswordLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { make } from 'src/shared/utils/hash';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminsRepository: Repository<Admin>,
    private datasource: DataSource,
    private roleService: RoleService,
  ) {}

  async changePasswordUser(
    user_id: string,
    payload: ChangePasswordDTO,
    admin: Admin,
  ): Promise<User> {
    if (payload.password != payload.confirm_password)
      throw new BadRequestException();
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: user_id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      user.password = payload.password;
      const res = await queryRunner.manager.save(user);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.USER + 'password', user.name),
        action_type: ACTION_TYPE.UPDATE,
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
  ): Promise<Admin[]> {
    return await this.adminsRepository.find({
      relations: {
        role: true,
      },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findOne(condition: EntityCondition<Admin>): Promise<Admin> {
    const admin = await this.adminsRepository.findOne({
      relations: {
        role: true,
      },
      where: condition,
    });

    if (!admin) {
      throw new NotFoundException('Cant find admin');
    }
    return admin;
  }

  async fillterAdminByName(context: string): Promise<NullableType<Admin[]>> {
    try {
      const admin = await this.adminsRepository
        .createQueryBuilder('admin')
        .leftJoinAndSelect('admin.role', 'role')
        .where('admin.name like :name', { name: `%${context}%` })
        .getMany();
      if (!admin) throw new NotFoundException();
      return admin;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async create(data: CreateAdminDto, admin: Admin): Promise<Admin> {
    const role = await this.roleService.findOne({ id: data.role_id });
    if (!role) throw new BadRequestException();
    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(Admin, {
          ...data,
          role,
        }),
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.ADMIN, res.name),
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
    id: string,
    payload: UpdateAdminDto,
    session: Admin,
  ): Promise<Admin> {
    const currentUser = await this.findOne({
      id,
    });

    if (!currentUser) {
      throw new ErrorException(
        {
          user: 'userNotFound',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    if (payload.password)
      if (payload.curent_password) {
        const isValidCurrentPassword = await compare(
          payload.curent_password,
          currentUser.password,
        );
        if (!isValidCurrentPassword) {
          throw new ErrorException(
            {
              currentPassword: 'incorrectCurrentPassword',
            },
            HttpStatus.UNPROCESSABLE_ENTITY,
          );
        }
        if (payload.curent_password === payload.password) {
          throw new ErrorException(
            {
              password: 'password not changed',
            },
            HttpStatus.UNPROCESSABLE_ENTITY,
          );
        }
      } else {
        throw new ErrorException(
          {
            currentPassword: 'missingCurrentPassword',
          },
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }

    if (payload.role_id) {
      const curentRole = await this.roleService.findOne({
        id: payload.role_id,
      });

      if (!curentRole) {
        throw new ErrorException(
          {
            role: 'role not found',
          },
          HttpStatus.NOT_FOUND,
        );
      }
    }

    if (payload.email) {
      if (!payload.email.match(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/)) {
        throw new ErrorException(
          {
            email: 'email format is not valid',
          },
          HttpStatus.NOT_ACCEPTABLE,
        );
      }
    }

    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    const admin = await queryRunner.manager.findOneOrFail(Admin, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
      relations: { role: true },
    });

    const deepDeef = getDeepDiff(
      { email: admin.email, name: admin.name, role_id: admin.role.id },
      {
        email: payload.email,
        name: payload.name,
        role_id: payload.role_id,
      },
    );
    if (Object.values(deepDeef).length <= 0) {
      await queryRunner.rollbackTransaction();
      return admin;
    }

    try {
      if (!payload.password) {
        await queryRunner.manager.insert(AdminActivity, {
          action: updateLog(ModuleName.ADMIN, admin.name),
          action_type: ACTION_TYPE.UPDATE,
          admin: session,
          meta: deepDeef,
        });
      } else {
        await queryRunner.manager.insert(AdminActivity, {
          action: updatePasswordLog(ModuleName.ADMIN, admin.name),
          action_type: ACTION_TYPE.UPDATE,
          admin: session,
        });
      }
      const role_id = payload.role_id;

      delete payload.curent_password;
      delete payload.role_id;
      await queryRunner.manager.update(
        Admin,
        { id: admin.id },
        payload.password
          ? { password: make(payload.password) }
          : { ...payload, role: { id: role_id } },
      );
      await queryRunner.commitTransaction();
      return admin;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async delete(id: string, session: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();
    const admin = await queryRunner.manager.findOneOrFail(Admin, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      await queryRunner.manager.delete(Admin, { id: id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.ADMIN, admin.name),
        action_type: ACTION_TYPE.DELETE,
        admin: session,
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
