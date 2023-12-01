import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserMembership } from 'src/entities/user-membership.entity';
import { In, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { MembershipStatus, OrderStatus, RewardStatus } from 'src/enums';
import { FileService } from 'src/core/file/file.service';
import { Reward } from 'src/entities/reward.entity';
import { OrderItem } from 'src/entities/order-item.entity';
import { UsersService } from '../user/users.service';
import { ReferralService } from '../referral/referral.service';
import { Order } from 'src/entities/order.entity';
import { IInvoiceFromRewardsOrder } from 'src/shared/types/reward.type';
import { SocketService } from 'src/socket/socket.service';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';
import { IPaginationOptions } from 'src/shared/types/pagination-options';

@Injectable()
export class MembershipService {
  constructor(
    @InjectRepository(UserMembership)
    private membershipRepository: Repository<UserMembership>,
    @InjectRepository(Reward)
    private rewardRepository: Repository<Reward>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(DashboardNotification)
    private dashboardNotificationRepository: Repository<DashboardNotification>,
    private fileService: FileService,
    private readonly userService: UsersService,
    private readonly referralService: ReferralService,
    private readonly notificationGateway: SocketService,
  ) {}

  async eligible(auth: User): Promise<boolean> {
    const order = await this.orderRepository.findOne({
      where: {
        amount: MoreThanOrEqual(100000),
        status: Not(
          In([
            OrderStatus.CANCELED,
            OrderStatus.NEW,
            OrderStatus.PENDING,
            OrderStatus.COMPLAINT,
          ]),
        ),
        user: { id: auth.id },
      },
    });

    return order ? true : false;
  }

  async create(
    createMembershipDto: CreateMembershipDto,
    user: User,
  ): Promise<UserMembership> {
    // const membership = await this.membershipRepository.findOne({
    //   where: { user: { id: user.id } },
    // });

    const duplicateFind = await this.membershipRepository
      .createQueryBuilder('user_membership')
      .where('user_membership.nik = :nik', { nik: createMembershipDto.nik })
      .orWhere('user_membership.account_number = :account_number', {
        account_number: createMembershipDto.account_number,
      })
      .getOne();

    if (!(await this.eligible(user))) {
      throw new BadRequestException(
        'You have no transactions with a minimum value of 100.000',
      );
    }

    if (duplicateFind) {
      throw new BadRequestException(
        'NIK atau Nomor Rekening telah di gunakan.',
      );
    }

    // if (membership) {
    //   throw new BadRequestException('you have sent data before');
    // }
    // const ktpPath = await this.fileService.upload(
    //   createMembershipDto.ktp,
    //   'membership/' + user.id,
    // );
    // const passbookPath = await this.fileService.upload(
    //   createMembershipDto.passbook,
    //   'membership/' + user.id,
    // );
    const payload = Object.assign(createMembershipDto, {
      status: MembershipStatus.ACTIVE,
      // ktp: ktpPath.key,
      // passbook: passbookPath.key,
      user,
    });

    const res = await this.membershipRepository.save(
      this.membershipRepository.create(payload),
    );

    // if (res) {
    //   this.notificationGateway.server.emit('NewMembershipNotification', {
    //     notification: 'New Membership',
    //     content: res,
    //   });
    //   await this.dashboardNotificationRepository.save(
    //     this.dashboardNotificationRepository.create({
    //       is_read: false,
    //       type: 'membership',
    //       status: 'review',
    //       membership: res,
    //     }),
    //   );
    // }
    return res;
  }

  async update(
    createMembershipDto: CreateMembershipDto,
    user: User,
  ): Promise<UserMembership> {
    const membership = await this.membershipRepository.findOneOrFail({
      where: { user: { id: user.id } },
    });

    if (membership.status != MembershipStatus.REJECTED) {
      throw new BadRequestException('cant update data membership');
    }

    // const ktpPath = await this.fileService.upload(
    //   createMembershipDto.ktp,
    //   'membership/' + user.id,
    // );
    // const passbookPath = await this.fileService.upload(
    //   createMembershipDto.passbook,
    //   'membership/' + user.id,
    // );
    const payload = Object.assign(createMembershipDto, {
      status: MembershipStatus.ACTIVE,
      // ktp: ktpPath.key,
      // passbook: passbookPath.key,
    });

    Object.assign(membership, payload);

    const res = await this.membershipRepository.save(membership);
    // if (res) {
    //   this.notificationGateway.server.emit('NewMembershipNotification', {
    //     notification: 'New Membership',
    //     content: res,
    //   });
    //   await this.dashboardNotificationRepository.save(
    //     this.dashboardNotificationRepository.create({
    //       is_read: false,
    //       type: 'membership',
    //       status: 'review',
    //       membership: res,
    //     }),
    //   );
    // }
    return res;
  }

  async getCurrentMembership(userId: string) {
    return await this.membershipRepository.findOne({
      where: {
        user: {
          id: userId,
        },
      },
    });
  }

  async rewards(
    option: {
      limit: number;
      page: number;
    },
    auth: User,
  ): Promise<[Reward[], number]> {
    const [data, count] = await this.rewardRepository.findAndCount({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      select: {
        order_item: { img: true, name: true, qty: true, price: true },
        balance_mutation: { reference: true },
        user_referral: { name: true },
      },
      where: {
        status: Not(In([RewardStatus.CANCELED, RewardStatus.NEW])),
        user: { id: auth.id },
      },
      order: { id: 'DESC' },
      relations: {
        order_item: true,
        balance_mutation: true,
        user_referral: true,
      },
    });

    return [data, count];
  }

  async rewardsSales(
    option: {
      limit: number;
      page: number;
    },
    auth: User,
  ): Promise<[Reward[], number]> {
    const { limit, page } = option;

    const queryBuilder = this.rewardRepository
      .createQueryBuilder('reward')
      .where('reward.status NOT IN (:...status)', {
        status: [RewardStatus.CANCELED],
      })
      .andWhere('order.status NOT IN(:...orderStatus)', {
        orderStatus: [
          OrderStatus.CANCELED,
          OrderStatus.PENDING,
          OrderStatus.NEW,
          OrderStatus.COMPLAINT,
        ],
      })
      .andWhere('reward.user.id = :userId', { userId: auth.id })
      .leftJoin('reward.order_item', 'order_item')
      .leftJoin('order_item.order', 'order')
      .addSelect([
        'order_item.img',
        'order_item.name',
        'order_item.price',
        'order_item.amount',
        'order_item.qty',
      ])
      .addSelect(['order.invoice'])
      .addSelect(['user_referral.name'])
      .leftJoin('reward.user_referral', 'user_referral');

    const [data, count] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('reward.id', 'DESC')
      .getManyAndCount();

    return [data, count];
  }

  async rewardsOrder(
    option: {
      limit: number;
      page: number;
      keyword?: string;
    },
    auth: User,
  ): Promise<[IInvoiceFromRewardsOrder[], number]> {
    const queryBuilder = this.rewardRepository
      .createQueryBuilder('reward')
      .where('reward.status NOT IN (:...status)', {
        status: [RewardStatus.CANCELED],
      })
      .andWhere('order.status NOT IN(:...orderStatus)', {
        orderStatus: [
          OrderStatus.CANCELED,
          OrderStatus.PENDING,
          OrderStatus.NEW,
          OrderStatus.COMPLAINT,
        ],
      })
      .andWhere('reward.user.id = :userId', { userId: auth.id })
      .leftJoin('reward.order_item', 'order_item')
      .leftJoin('order_item.order', 'order')
      .addSelect([
        'order_item.img',
        'order_item.name',
        'order_item.price',
        'order_item.amount',
        'order_item.qty',
      ])
      .addSelect(['order.invoice', 'order.status'])
      .addSelect(['user_referral.name'])
      .leftJoin('reward.user_referral', 'user_referral');

    const [data] = await queryBuilder
      .orderBy('reward.id', 'DESC')
      .getManyAndCount();

    const groupedData = {};
    data.map((row) => {
      const invoice = row.order_item.order.invoice;
      if (!groupedData[invoice]) {
        groupedData[invoice] = {
          invoice: row.order_item.order.invoice,
          name: row.user_referral.name,
          level: row.level,
          qty: row.order_item.qty,
          price: row.order_item.price,
          amount: row.amount,
          status: row.order_item.order.status,
        };
      } else {
        groupedData[invoice].qty += row.order_item.qty;
        groupedData[invoice].price += row.order_item.price;
        groupedData[invoice].amount += row.amount;
      }
    });
    const groupedDataToArray: IInvoiceFromRewardsOrder[] =
      Object.values(groupedData);
    const invoiceFromReward: IInvoiceFromRewardsOrder[] = option.keyword
      ? groupedDataToArray.filter((item) =>
          item.name.toLowerCase().includes(String(option.keyword)),
        )
      : groupedDataToArray;

    const { limit, page } = option;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const pagedData = invoiceFromReward.slice(startIndex, endIndex);

    return [pagedData, invoiceFromReward.length];
  }

  async rewardItems(
    option: {
      limit: number;
      page: number;
      ob: string;
    },
    auth: User,
  ): Promise<[OrderItem[], number]> {
    const data = await this.orderItemRepository
      .createQueryBuilder('order_item')
      .innerJoin('order_item.rewards', 'reward')
      .where('reward.user_id = :userId', { userId: auth.id })
      .andWhere('reward.status NOT IN (:...status)', {
        status: [RewardStatus.CANCELED, RewardStatus.NEW],
      })
      .select([
        'MIN(order_item.img) as img',
        'order_item.name as name',
        'count(order_item.qty) as count',
        'sum(reward.amount) as total',
      ])
      .groupBy('order_item.name')
      .limit(option.limit)
      .offset((option.page - 1) * option.limit)
      .orderBy(option.ob, 'DESC')
      .getRawMany();

    const { count } = await this.orderItemRepository
      .createQueryBuilder('order_item')
      .innerJoin('order_item.rewards', 'reward')
      .where('reward.user_id = :userId', { userId: auth.id })
      .andWhere('reward.status NOT IN (:...status)', {
        status: [RewardStatus.CANCELED, RewardStatus.NEW],
      })
      .select('COUNT(DISTINCT name) as count')
      .getRawOne();

    return [data, count];
  }

  async rewardSummary(auth: User) {
    const user = await this.userService.findOne({ id: auth.id });

    if (!user) throw new BadRequestException('invalid user');

    // const trx = await this.orderItemRepository
    //   .createQueryBuilder('order_item')
    //   .innerJoin('order_item.order', 'order')
    //   .getRawMany();

    const { total, count } = await this.orderItemRepository
      .createQueryBuilder('order_item')
      .innerJoin('order_item.rewards', 'reward')
      .innerJoin('order_item.order', 'order')
      .where('reward.user_id = :userId', { userId: auth.id })
      .andWhere('order.status NOT IN(:...orderStatus)', {
        orderStatus: [
          OrderStatus.CANCELED,
          OrderStatus.PENDING,
          OrderStatus.NEW,
          OrderStatus.COMPLAINT,
        ],
      })
      .andWhere('reward.status NOT IN (:...status)', {
        status: [RewardStatus.CANCELED],
      })
      .select('SUM(order_item.qty) as count')
      .addSelect('SUM(reward.amount) as total')
      .getRawOne();

    const queryBuilder = this.rewardRepository
      .createQueryBuilder('reward')
      .where('reward.status NOT IN (:...status)', {
        status: [RewardStatus.CANCELED],
      })
      .andWhere('reward.user.id = :userId', { userId: auth.id })
      .andWhere('order.status NOT IN(:...orderStatus)', {
        orderStatus: [
          OrderStatus.CANCELED,
          OrderStatus.PENDING,
          OrderStatus.NEW,
          OrderStatus.COMPLAINT,
        ],
      })
      .leftJoin('reward.order_item', 'order_item')
      .leftJoin('order_item.order', 'order')
      .addSelect([
        'order_item.img',
        'order_item.name',
        'order_item.price',
        'order_item.qty',
      ])
      .addSelect(['order.invoice', 'order.status'])
      .addSelect(['user_referral.name'])
      .leftJoin('reward.user_referral', 'user_referral');

    const [data] = await queryBuilder
      .orderBy('reward.id', 'DESC')
      .getManyAndCount();

    const groupedData = {};
    data.map((row) => {
      const invoice = row.order_item.order.invoice;
      if (!groupedData[invoice]) {
        groupedData[invoice] = {
          invoice: row.order_item.order.invoice,
          name: row.user_referral.name,
          level: row.level,
          qty: row.order_item.qty,
          price: row.order_item.price,
          amount: row.amount,
          status: row.order_item.order.status,
        };
      } else {
        groupedData[invoice].qty += row.order_item.qty;
        groupedData[invoice].price += row.order_item.price;
        groupedData[invoice].amount += row.amount;
      }
    });
    const invoiceFromReward: IInvoiceFromRewardsOrder[] =
      Object.values(groupedData);
    // const referralCount = await this.referralService.countNestedTree(user.id);

    return {
      referral_count: Number(invoiceFromReward.length),
      reward_total: Number(count),
      reward_amount: Number(total),
    };
  }

  async referrals(
    option: {
      limit: number;
      page: number;
    },
    auth: User,
  ) {
    const user = await this.userService.findOne({ id: auth.id });

    if (!user) throw new BadRequestException('invalid user');
    const level = 20;

    const data = await this.orderItemRepository.query(`WITH RECURSIVE tree AS (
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
          LEFT JOIN (SELECT * FROM reward WHERE reward.user_id = '${user.id}') AS reward ON reward.user_referral_id = user.id 
          WHERE user.id != '${user.id}'
          GROUP BY tree.lvl, user.id;
      `);

    const count = await this.referralService.countNestedTree(user.id);
    return [data, count];
  }

  async referralsV2(
    option: { keyword: string; ob: string; sort?: string } & IPaginationOptions,
    id: string,
  ) {
    let orderBy: string | undefined;
    const user = await this.userService.findOne({ id });

    if (!user) throw new NotFoundException();
    const level = 20;

    switch (option.ob) {
      case 'level':
        orderBy = `uh.level ${option.sort ? option.sort : 'ASC'}`;
        break;
      case 'order_amount':
        orderBy = `order_amount ${option.sort ? option.sort : 'ASC'}`;
        break;
      case 'order_count':
        orderBy = `oc.order_count ${option.sort ? option.sort : 'ASC'}`;
        break;
      case 'order_item_qty':
        orderBy = `oic.order_item_qty ${option.sort ? option.sort : 'ASC'}`;
        break;
      default:
        orderBy = undefined;
        break;
    }
    const data = await this.membershipRepository.query(
      `
        WITH RECURSIVE UserHierarchy AS (
            SELECT id, parent_id, name, phone, 0 AS level
            FROM user
            WHERE id = ?

            UNION ALL

            SELECT u.id, u.parent_id, u.name, u.phone, uh.level + 1
            FROM user u
            INNER JOIN UserHierarchy uh ON u.parent_id = uh.id
            WHERE uh.level < ${level}
        ),
        OrderCounts AS (
          SELECT user_id, COUNT(CASE WHEN status NOT IN(
            '${OrderStatus.CANCELED}', 
            '${OrderStatus.NEW}', 
            '${OrderStatus.PENDING}', 
            '${OrderStatus.COMPLAINT}'
          ) 
          THEN id END) AS order_count
          FROM \`order\`
          WHERE user_id != '${user.id}'
          GROUP BY user_id
        ),
        OrderItemCounts AS (
          SELECT o.user_id, SUM(oi.qty) AS order_item_qty
          FROM \`order\` o
          LEFT JOIN order_item oi ON o.id = oi.order_id
          AND o.status NOT IN(
            '${OrderStatus.CANCELED}', 
            '${OrderStatus.NEW}', 
            '${OrderStatus.PENDING}', 
            '${OrderStatus.COMPLAINT}'
          )
          GROUP BY o.user_id
        )
        SELECT uh.id as user_id, uh.phone, uh.name as name, uh.level,
        SUM(IF(o.status NOT IN(
          '${OrderStatus.CANCELED}', 
          '${OrderStatus.NEW}', 
          '${OrderStatus.PENDING}', 
          '${OrderStatus.COMPLAINT}'
        ), o.amount, 0)) AS order_amount, 
        COALESCE(oc.order_count, 0) AS order_count,
        COALESCE(oic.order_item_qty, 0) AS order_item_qty
        FROM UserHierarchy uh
        LEFT JOIN \`order\` o ON uh.id = o.user_id
        LEFT JOIN OrderCounts oc ON uh.id = oc.user_id
        LEFT JOIN OrderItemCounts oic ON uh.id = oic.user_id
        WHERE uh.id != '${user.id}'
        AND name LIKE '%${option.keyword}%'
        GROUP BY uh.id, uh.phone, uh.name, uh.level, oc.order_count, oic.order_item_qty
        ${orderBy ? 'ORDER BY ' + orderBy : ''}
        LIMIT ${option.limit} OFFSET ${(option.page - 1) * option.limit}
        ;
      `,
      [user.id],
    );

    const count = await this.referralsV2Count(
      { keyword: option.keyword },
      user.id,
    );
    return [data, count];
  }

  async referralsV2Count(option: { keyword: string }, id: string) {
    const user = await this.userService.findOne({ id });

    if (!user) throw new NotFoundException();
    const level = 20;

    const data = await this.membershipRepository.query(
      `
        WITH RECURSIVE UserHierarchy AS (
            SELECT id, parent_id, name, phone, 0 AS level
            FROM user
            WHERE id = ?

            UNION ALL

            SELECT u.id, u.parent_id, u.name, u.phone, uh.level + 1
            FROM user u
            INNER JOIN UserHierarchy uh ON u.parent_id = uh.id
            WHERE uh.level < ${level}
        ),
        OrderCounts AS (
          SELECT user_id, COUNT(CASE WHEN status NOT IN(
            '${OrderStatus.CANCELED}', 
            '${OrderStatus.NEW}', 
            '${OrderStatus.PENDING}', 
            '${OrderStatus.COMPLAINT}'
          ) 
          THEN id END) AS order_count
          FROM \`order\`
          WHERE user_id != '${user.id}'
          GROUP BY user_id
        ),
        OrderItemCounts AS (
          SELECT o.user_id, SUM(oi.qty) AS order_item_qty
          FROM \`order\` o
          LEFT JOIN order_item oi ON o.id = oi.order_id
          AND o.status NOT IN(
            '${OrderStatus.CANCELED}', 
            '${OrderStatus.NEW}', 
            '${OrderStatus.PENDING}', 
            '${OrderStatus.COMPLAINT}'
          )
          GROUP BY o.user_id
        )
        SELECT COUNT(*) as count
        FROM UserHierarchy uh
        LEFT JOIN \`order\` o ON uh.id = o.user_id
        LEFT JOIN OrderCounts oc ON uh.id = oc.user_id
        LEFT JOIN OrderItemCounts oic ON uh.id = oic.user_id
        WHERE uh.id != '${user.id}'
        AND name LIKE '%${option.keyword}%';
      `,
      [user.id],
    );

    return Number(data[0].count) ?? 0;
  }

  async referralsV2Summary(id: string) {
    const user = await this.userService.findOne({ id });

    if (!user) throw new NotFoundException();
    const level = 20;

    const data = await this.membershipRepository.query(
      `
        WITH RECURSIVE UserHierarchy AS (
            SELECT id, parent_id, name, phone, 0 AS level
            FROM user
            WHERE id = ?

            UNION ALL

            SELECT u.id, u.parent_id, u.name, u.phone, uh.level + 1
            FROM user u
            INNER JOIN UserHierarchy uh ON u.parent_id = uh.id
            WHERE uh.level < ${level}
        ),
        OrderCounts AS (
          SELECT user_id, COUNT(CASE WHEN status NOT IN(
            '${OrderStatus.CANCELED}', 
            '${OrderStatus.NEW}', 
            '${OrderStatus.PENDING}', 
            '${OrderStatus.COMPLAINT}'
          ) 
          THEN id END) AS order_count
          FROM \`order\`
          WHERE user_id != '${user.id}'
          GROUP BY user_id
        ),
        OrderItemCounts AS (
          SELECT o.user_id, SUM(oi.qty) AS order_item_qty
          FROM \`order\` o
          LEFT JOIN order_item oi ON o.id = oi.order_id
          AND o.status NOT IN(
            '${OrderStatus.CANCELED}', 
            '${OrderStatus.NEW}', 
            '${OrderStatus.PENDING}', 
            '${OrderStatus.COMPLAINT}'
          )
          GROUP BY o.user_id
        )
        SELECT 
          uh.level as level,
          COUNT(DISTINCT uh.id) as total_users,
          SUM(IF(o.status NOT IN ('canceled', 'new', 'pending', 'complaint'), o.amount, 0)) AS order_amount,
          SUM(oc.order_count) as total_order_count,
          SUM(oic.order_item_qty) as total_order_item_qty
        FROM UserHierarchy uh
        LEFT JOIN \`order\` o ON uh.id = o.user_id
        LEFT JOIN OrderCounts oc ON uh.id = oc.user_id
        LEFT JOIN OrderItemCounts oic ON uh.id = oic.user_id
        WHERE uh.id != '${user.id}'
        GROUP BY uh.level;
      `,
      [user.id],
    );

    return data;
  }
}
