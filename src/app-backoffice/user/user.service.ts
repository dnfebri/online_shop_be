import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';
import { UpdateUserDto } from './dto/update-user-backoffice.dto';
import { CreateUserDto } from './dto/create-user-backoffice.dto';
import { generateRandomString } from 'src/shared/utils/random-string';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userBackofficeRepository: Repository<User>,
  ) {}
  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<User[]> {
    try {
      return await this.userBackofficeRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async create(data: CreateUserDto): Promise<User> {
    const existingUserEmail = await this.userBackofficeRepository.findOne({
      where: {
        email: data.email.toString(),
      },
      withDeleted: true,
    });

    if (existingUserEmail && existingUserEmail.id) {
      throw new ConflictException('Email already exists');
    }

    const existingUserPhone = await this.userBackofficeRepository.findOne({
      where: {
        phone: data.phone,
      },
      withDeleted: true,
    });
    if (existingUserPhone && existingUserPhone.id) {
      throw new ConflictException('Phone already exists');
    }

    return await this.userBackofficeRepository.save(
      this.userBackofficeRepository.create({
        ...data,
        referral_code: await this.generateReferral(),
      }),
    );
  }

  async findById(condition: EntityCondition<User>) {
    const user = await this.userBackofficeRepository.findOne({
      where: condition,
    });
    if (!user) {
      throw new ConflictException('cant find user');
    }
    return await this.userBackofficeRepository.findOne({
      where: condition,
    });
  }

  findOne(fields: EntityCondition<User>): Promise<NullableType<User>> {
    return this.userBackofficeRepository.findOne({
      where: fields,
    });
  }

  async update(data: UpdateUserDto, id: string): Promise<User> {
    const user = await this.userBackofficeRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!user) {
      throw new ConflictException('Cant find user');
    }

    const existingUserEmail = await this.userBackofficeRepository.findOne({
      where: {
        email: data.email.toString(),
      },
    });

    if (existingUserEmail && existingUserEmail.id !== user.id) {
      throw new ConflictException('Email already exists');
    }

    const existingUserPhone = await this.userBackofficeRepository.findOne({
      where: {
        phone: data.phone,
      },
    });
    if (existingUserPhone && existingUserPhone.id !== user.id) {
      throw new ConflictException('Phone already exists');
    }

    return await this.userBackofficeRepository.save(
      this.userBackofficeRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: string) {
    try {
      await this.userBackofficeRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  private async generateReferral(): Promise<string> {
    let isUnique = false;
    let referral_code = '';
    while (!isUnique) {
      referral_code = generateRandomString(10);
      const user = await this.findOne({
        referral_code,
      });

      if (!user) isUnique = true;
    }

    return referral_code;
  }
}
