import {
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

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminsRepository: Repository<Admin>,
    private roleService: RoleService,
  ) {}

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
    const admin = await this.findOne({
      id,
    });
    if (payload.role_id) {
      admin.role = await this.roleService.findOne({
        id: payload.role_id,
      });
    }
    admin.name = payload.name;
    admin.email = payload.email;
    if (payload.password) {
      admin.password = payload.password;
    }
    return await admin.save();
  }

  async delete(id: string): Promise<void> {
    try {
      await this.adminsRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
