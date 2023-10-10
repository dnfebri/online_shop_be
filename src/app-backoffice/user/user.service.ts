import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';
import { MembershipStatus, UserStatus } from 'src/enums';
import { UserMembership } from 'src/entities/user-membership.entity';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserMembership)
    private userMembershipRepository: Repository<UserMembership>,
  ) {}
  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<User[]> {
    // const queryBuilder = this.userRepository
    //   .createQueryBuilder('user')
    //   .select([
    //     'user.id',
    //     'user.name',
    //     'user.avatar',
    //     'user.phone',
    //     'user.balance',
    //     'user.status',
    //     'user_membership.status',
    //   ])
    //   .leftJoin(Order, 'order', 'user.id = order.user_id')
    //   .leftJoin(
    //     UserMembership,
    //     'user_membership',
    //     'user.id = user_membership.user_id',
    //   )
    //   .addSelect(
    //     'COALESCE(SUM(CASE WHEN order.status = :status THEN order.amount ELSE 0 END), 0)',
    //     'amount',
    //   )
    //   .addSelect(
    //     'COALESCE(COUNT(CASE WHEN order.status = :status THEN order.id ELSE null END), 0)',
    //     'trx',
    //   )
    //   .groupBy('user.id')
    //   .take(10)
    //   .setParameter('status', 'complete')
    //   .getRawMany();
    // return await queryBuilder;

    const user = await this.userRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      select: { membership: { status: true } },
      relations: {
        membership: true,
        orders: true,
      },
    });
    return user;
  }

  async fillterUserByName(context: string): Promise<NullableType<User[]>> {
    try {
      const user = await this.userRepository
        .createQueryBuilder('user')
        .where('user.name like :name', { name: `%${context}%` })
        .getMany();
      if (!user) throw new NotFoundException();
      return user;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(fields: EntityCondition<User>): Promise<User> {
    const user = await this.userRepository.findOne({
      where: fields,
      relations: {
        membership: true,
        address: true,
        orders: true,
      },
    });

    if (!user) throw new BadRequestException('invalid user');

    // if (user) {
    //   const totalOrderAmount = user.orders.reduce(
    //     (sum, order) => sum + order.amount,
    //     0,
    //   );
    // }

    return user;
  }

  async updateStatus(status: UserStatus, id: string): Promise<User> {
    const user = await this.findOne({ id });

    Object.assign(user, { status });

    return await this.userRepository.save(user);
  }

  async updateMembership(
    status: MembershipStatus,
    note: string,
    id: string,
  ): Promise<UserMembership> {
    const { membership } = await this.findOne({ id });

    if (!membership) throw new BadRequestException('invalid membership');

    Object.assign(membership, { status, note });

    return await this.userMembershipRepository.save(membership);
  }

  async referrals(
    option: {
      limit: number;
      page: number;
    },
    id: string,
  ) {
    const user = await this.findOne({ id });
    const level = 5;
    const data = await this.userMembershipRepository
      .query(`WITH RECURSIVE tree AS (
              SELECT id, parent_id, 0 AS lvl
              FROM user
              WHERE id = '${user.id}'
            
              UNION ALL
            
              SELECT t1.id, t1.parent_id, t2.lvl + 1
              FROM user t1
              JOIN tree t2 ON t1.parent_id = t2.id 
              WHERE t2.lvl < ${level}
          ) 
      
          SELECT 
          user.id,
          user.parent_id,
          user.name,
          tree.lvl,
          user.phone,
          user.status,
          SUM(IF (reward.status = 'pending' OR reward.status = 'completed', reward.amount, 0)) AS total
          FROM tree 
          JOIN user ON user.id = tree.id
          LEFT JOIN (SELECT * FROM reward WHERE reward.user_id = '${
            user.id
          }') AS reward ON reward.user_referral_id = user.id 
          WHERE user.id != '${user.id}'
          GROUP BY tree.lvl, user.id
          LIMIT ${option.limit} OFFSET ${(option.page - 1) * option.limit}
      `);

    const count = await this.countNestedTree(user.id, level);
    return [data, count];
  }

  private async countNestedTree(id: string, level: number): Promise<number> {
    const data = await this.userRepository.query(`WITH RECURSIVE tree AS (
          SELECT id, parent_id, 0 AS lvl
          FROM user
          WHERE id = '${id}'
        
          UNION ALL
        
          SELECT t1.id, t1.parent_id, t2.lvl + 1
          FROM user t1
          JOIN tree t2 ON t1.parent_id = t2.id 
          WHERE t2.lvl < ${level}
      ) SELECT COUNT(*) as count from tree WHERE id != '${id}'`);

    return Number(data[0].count) ?? 0;
  }
}
