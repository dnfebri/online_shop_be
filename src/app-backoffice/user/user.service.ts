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
import { Between, Repository } from 'typeorm';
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

  async findMembershipWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<User[]> {
    const user = await this.userRepository.find({
      where: {
        membership: {
          status: MembershipStatus.ACTIVE,
        },
      },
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
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .where('user.name like :name', { name: `%${context}%` })
        .getMany();
      if (!user) throw new NotFoundException();
      return user;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async fillterMembershipByName(
    context: string,
  ): Promise<NullableType<User[]>> {
    try {
      const membership = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .where('user.name like :name', { name: `%${context}%` })
        .andWhere('membership.status = :status', { status: 'active' })
        .getMany();
      if (!membership) throw new NotFoundException();
      return membership;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findIsMembershipReview(): Promise<NullableType<User[]>> {
    return await this.userRepository
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.membership', 'membership')
      .where('membership.status = :status', { status: 'review' })
      .getMany();
  }

  async findNewCustomer(): Promise<NullableType<User[]>> {
    const today = new Date();

    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    return await this.userRepository.find({
      where: {
        audit_trail: {
          created_at: Between(startOfDay, endOfDay),
        },
        parent: undefined,
      },
      relations: { membership: true, orders: true },
      select: { membership: { status: true } },
    });
  }

  async findOne(fields: EntityCondition<User>): Promise<User> {
    const user = await this.userRepository.findOne({
      where: fields,
      relations: ['membership', 'address', 'orders', 'orders.order_items'],
    });

    if (!user) throw new BadRequestException('invalid user');

    const omset = await this.sumOmsetOfUser(user.id);
    console.log(omset);

    return Object.assign(user, omset[0]);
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

  async omset(
    option: {
      limit: number;
      page: number;
    },
    id: string,
  ) {
    const user = await this.findOne({ id });
    const level = 5;

    const data = await this.userMembershipRepository.query(
      `
          WITH RECURSIVE UserHierarchy AS (
              SELECT id, parent_id, name, 0 AS level
              FROM user
              WHERE id = ?

              UNION ALL

              SELECT u.id, u.parent_id, u.name, uh.level + 1
              FROM user u
              INNER JOIN UserHierarchy uh ON u.parent_id = uh.id
              WHERE uh.level < ${level}
          )
          SELECT uh.id as user_id, uh.name as name, uh.level, SUM(IF(o.status = 'completed', o.amount, 0)) AS order_amount, 
          COUNT(CASE WHEN o.status = 'completed' THEN o.id END) AS order_count
          FROM UserHierarchy uh
          LEFT JOIN \`order\` o ON uh.id = o.user_id
          WHERE uh.id != '${user.id}'
          GROUP BY uh.id, uh.name, uh.level
          LIMIT ${option.limit} OFFSET ${(option.page - 1) * option.limit}
      `,
      [user.id],
    );

    const count = await this.countNestedTree(user.id, level);
    return [data, count];
  }

  private async sumOmsetOfUser(id: string) {
    return await this.userMembershipRepository.query(
      `
          WITH RECURSIVE UserHierarchy AS (
              SELECT id, parent_id, 0 AS level
              FROM user
              WHERE id = ?

              UNION ALL

              SELECT u.id, u.parent_id, uh.level + 1
              FROM user u
              INNER JOIN UserHierarchy uh ON u.parent_id = uh.id
              WHERE uh.level < 5
          )

          SELECT SUM(o.amount) AS omset
          FROM UserHierarchy uh
          LEFT JOIN \`order\` o ON uh.id = o.user_id

    `,
      [id],
    );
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
