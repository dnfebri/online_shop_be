import {
  BadRequestException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
import { UserService } from '../user/user.service';
import { User } from 'src/entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminsRepository: Repository<Admin>,
    private userService: UserService,
    private roleService: RoleService,
  ) {}

  async changePasswordUser(
    user_id: string,
    payload: ChangePasswordDTO,
  ): Promise<User> {
    const user = await this.userService.findOne({ id: user_id });
    if (!user) throw new BadRequestException();
    if (payload.password != payload.confirm_password)
      throw new BadRequestException();
    user.password = payload.password;
    return await user.save();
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

  async create(data: CreateAdminDto): Promise<Admin> {
    const role = await this.roleService.findOne({ id: data.role_id });
    return await this.adminsRepository.save(
      this.adminsRepository.create({
        ...data,
        role,
      }),
    );
  }

  async update(id: string, payload: UpdateAdminDto): Promise<Admin> {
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
        const isValidCurrentPassword = compare(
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

    return await this.adminsRepository.save(
      this.adminsRepository.create({ id, ...payload }),
    );
  }

  async delete(id: string): Promise<void> {
    try {
      await this.adminsRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
