import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { DeepPartial, Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from '../../entities/user.entity';
import { NullableType } from '../../shared/types/nullable.type';
import { generateRandomString } from 'src/shared/utils/random-string';
import { MembershipStatus, UserStatus } from 'src/enums';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { CartService } from '../cart/cart.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private readonly cartService: CartService,
  ) {}

  async create(payload: CreateUserDto): Promise<User> {
    let isUnique = false;

    const data = Object.assign(payload, {
      referral_code: '',
      referral_parent: '',
    });

    while (!isUnique) {
      data.referral_code = generateRandomString(10);
      const user = await this.findOne({
        referral_code: data.referral_code,
      });

      if (!user) isUnique = true;
    }

    if (payload.referral) {
      const parent = await this.usersRepository.findOne({
        loadEagerRelations: false,
        relations: {
          membership: true,
        },
        where: {
          referral_code: payload.referral,
          status: UserStatus.ACTIVE,
          membership: {
            status: MembershipStatus.ACTIVE,
          },
        },
      });

      if (!parent) throw new BadRequestException('Invalid referral code');

      Object.assign(data, { parent: { id: parent.id } });
    }

    return this.usersRepository.save(this.usersRepository.create(data));
  }

  findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<User[]> {
    return this.usersRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async createIpAddres(ip_address: string, id: string) {
    let ip: string[] = [];
    try {
      const user = await this.findOne({
        id,
      });
      if (!user) throw new InternalServerErrorException();
      if (user?.ip_address) {
        ip = user?.ip_address;
      }
      if (ip.length > 0) {
        const checkIpExist = ip.filter((data) => data == ip_address);
        if (checkIpExist.length === 0) {
          ip.push(ip_address);
        }
      } else ip.push(ip_address);
      user.ip_address = ip;
      return user.save();
    } catch (error) {}
  }

  findOne(fields: EntityCondition<User>): Promise<NullableType<User>> {
    return this.usersRepository.findOne({
      where: fields,
      select: { membership: { status: true } },
      relations: {
        membership: true,
      },
    });
  }

  update(id: string, payload: DeepPartial<User>): Promise<User> {
    if (payload.referral_code?.toLowerCase().includes('magner')) {
      throw new ErrorException({
        referral_code: "referral code can't contain magnercare",
      });
    }
    return this.usersRepository.save(
      this.usersRepository.create({
        id,
        ...payload,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    await this.usersRepository.softDelete(id);
  }

  async countCard(id: string): Promise<number> {
    return (await this.cartService.count({ user: { id: id } })) ?? 0;
  }
}
