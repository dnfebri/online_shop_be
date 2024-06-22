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
import { Between, DataSource, Repository, SelectQueryBuilder } from 'typeorm';
import { MembershipStatus, OrderStatus, UserStatus } from 'src/enums';
import { UserMembership } from 'src/entities/user-membership.entity';
import { NewCustomer } from 'src/entities/new-customer.entity';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { MembershipActivatedEvent } from 'src/auth/events';
import { IShortOptions } from 'src/shared/types/short-options';
import { UpdateUserDto } from './update-user.dto';
import { Order } from 'src/entities/order.entity';
import { updateLog } from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserMembership)
    private userMembershipRepository: Repository<UserMembership>,
    @InjectRepository(NewCustomer)
    private newCustomerRepository: Repository<NewCustomer>,
    private eventEmitter: EventEmitter2,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private datasource: DataSource,
  ) {}

  async findAllStatusActive(): Promise<User[]> {
    return await this.userRepository.find({
      where: { status: UserStatus.ACTIVE },
    });
  }
  async findAllMembershipStatusActive(): Promise<User[]> {
    return await this.userRepository.find({
      relations: { membership: true },
      where: {
        status: UserStatus.ACTIVE,
        membership: {
          status: MembershipStatus.ACTIVE,
        },
      },
    });
  }

  async findOrderUserWithPagination(
    paginationOptions: IPaginationOptions,
    id: string,
  ): Promise<[Order[], number]> {
    const [data, count] = await this.orderRepository.findAndCount({
      where: { user: { id: id } },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      select: {
        shipping: {
          id: true,
          is_insurance: true,
          insurance_fee: true,
          fee: true,
        },
      },
      relations: {
        order_items: true,
        payment: true,
        shipping: true,
      },
      order: { audit_trail: { created_at: 'DESC' } },
    });
    return [data, count];
  }

  async findUserWithoutOrderWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    const [data, count] = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.membership', 'membership')
      .leftJoinAndSelect('user.orders', 'orders')
      .leftJoinAndSelect('user.parent', 'parent')
      .where('orders.id IS NULL')
      .andWhere('user.status = :is_active', { is_active: UserStatus.ACTIVE })
      .skip((paginationOptions.page - 1) * paginationOptions.limit)
      .take(paginationOptions.limit)
      .select([
        'user',
        'membership.status',
        'orders.status',
        'orders.id',
        'parent.name',
        'parent.phone',
      ])
      .orderBy(`user.${sort.orderBy}`, sort.sort)
      .getManyAndCount();
    return [data, count];
  }

  async findOneMonthUserWithoutOrdersWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    const [data, count] = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.orders', 'orders')
      .leftJoinAndSelect('user.membership', 'membership')
      .leftJoinAndSelect('user.parent', 'parent')
      .innerJoin(
        (subQuery) => {
          return subQuery
            .from(Order, 'order')
            .select('user_id, MAX(created_at) AS last_order_date')
            .groupBy('user_id');
        },
        'last_orders',
        'user.id = last_orders.user_id',
      )
      .where('last_orders.last_order_date < :date', {
        date: new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000),
      })
      .select([
        'user',
        'membership.status',
        'orders.status',
        'orders.id',
        'orders.amount',
        'parent.name',
        'parent.phone',
      ])
      .skip((paginationOptions.page - 1) * paginationOptions.limit)
      .take(paginationOptions.limit)
      .orderBy(`user.${sort.orderBy}`, sort.sort)
      .getManyAndCount();

    return [data, count];
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    if (sort.orderBy != 'order') {
      const [data, count] = await this.userRepository.findAndCount({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
        select: {
          membership: { status: true },
          orders: { status: true, id: true },
        },
        where: { status: UserStatus.ACTIVE },
        relations: {
          membership: true,
          orders: true,
        },
        order: { [sort.orderBy]: sort.sort },
      });
      return [data, count];
    } else if (sort.orderBy == 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .where('user.status = :userStatus', { userStatus: UserStatus.ACTIVE })
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();

      return [data, count];
    } else {
      throw new InternalServerErrorException();
    }
  }

  async findMembershipWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    if (sort.orderBy != 'order') {
      const [data, count] = await this.userRepository.findAndCount({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
        select: {
          membership: { status: true },
          orders: { status: true, id: true },
        },
        where: {
          membership: {
            status: MembershipStatus.ACTIVE,
          },
        },
        relations: {
          membership: true,
          orders: true,
        },
        order: { [sort.orderBy]: sort.sort },
      });
      return [data, count];
    } else if (sort.orderBy == 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .where('membership.status = :status', {
          status: MembershipStatus.ACTIVE,
        })
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();

      return [data, count];
    } else {
      throw new InternalServerErrorException();
    }
    // const user = await this.userRepository.find({
    //   where: {
    //     membership: {
    //       status: MembershipStatus.ACTIVE,
    //     },
    //   },
    //   skip: (paginationOptions.page - 1) * paginationOptions.limit,
    //   take: paginationOptions.limit,
    //   select: { membership: { status: true }, orders: { status: true } },
    //   relations: {
    //     membership: true,
    //     orders: true,
    //   },
    // });
    // return user;
  }

  async findNewRegisterWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    const today = new Date();

    const startDateTime = new Date(today);
    startDateTime.setHours(0, 0, 0, 0);

    const endDateTime = new Date(today);
    endDateTime.setHours(23, 59, 59, 999);

    if (sort.orderBy !== 'order') {
      const [data, count] = await this.userRepository.findAndCount({
        where: {
          status: UserStatus.ACTIVE,
          // audit_trail: { created_at: Between(startDateTime, endDateTime) },
        },
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
        select: {
          membership: { status: true },
          orders: { id: true, status: true },
        },
        relations: {
          membership: true,
          orders: true,
          parent: true,
        },
        order: { [sort.orderBy]: sort.sort },
      });
      return [data, count];
    } else if (sort.orderBy === 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .leftJoinAndSelect('user.parent', 'parent')
        .where('user.status = :userStatus', { userStatus: UserStatus.ACTIVE })
        .andWhere('user.created_at BETWEEN :startDateTime AND :endDateTime', {
          startDateTime: startDateTime,
          endDateTime: endDateTime,
        })
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();

      return [data, count];
    } else throw new NotFoundException();
  }

  async findCustomerWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    const today = new Date();

    const startDateTime = new Date(today);
    startDateTime.setHours(0, 0, 0, 0);

    const endDateTime = new Date(today);
    endDateTime.setHours(23, 59, 59, 999);

    if (sort.orderBy !== 'order') {
      const [data, count] = await this.newCustomerRepository.findAndCount({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
        relations: ['user', 'user.membership', 'user.orders', 'user.parent'],
        where: {
          // audit_trail: { created_at: Between(startDateTime, endDateTime) },
        },
        order: { user: { [sort.orderBy]: sort.sort } },
      });

      const user: User[] = [];

      for (const item of data) {
        user.push(item.user);
      }

      return [user, count];
    } else if (sort.orderBy === 'order') {
      const [data, count] = await this.newCustomerRepository
        .createQueryBuilder('new_customer')
        .leftJoinAndSelect('new_customer.user', 'user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .where('new_customer.created_at BETWEEN :startDate AND :endDate', {
          startDate: startDateTime,
          endDate: endDateTime,
        })
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();
      const user: User[] = [];

      for (const item of data) {
        user.push(item.user);
      }

      return [user, count];
    } else throw new NotFoundException();
  }

  async findActiveCustomerWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    const today = new Date();

    const startDateTime = new Date(today);
    startDateTime.setHours(0, 0, 0, 0);

    const endDateTime = new Date(today);
    endDateTime.setHours(23, 59, 59, 999);

    if (sort.orderBy != 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.parent', 'parent')
        .leftJoinAndSelect('user.orders', 'o')
        .where('o.status NOT IN (:...orderStatus)', {
          orderStatus: [
            OrderStatus.CANCELED,
            OrderStatus.COMPLAINT,
            OrderStatus.PENDING,
            OrderStatus.NEW,
          ],
        })
        .innerJoin(
          (subQuery) => {
            return subQuery
              .from(Order, 'order')
              .select('user_id, MAX(created_at) AS last_order_date')
              .where('order.status NOT IN (:...orderStatus)', {
                orderStatus: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.PENDING,
                  OrderStatus.NEW,
                ],
              })
              .groupBy('user_id');
          },
          'last_orders',
          'user.id = last_orders.user_id',
        )
        // .andWhere('last_order_date BETWEEN :startDate AND :endDate', {
        //   startDate: startDateTime,
        //   endDate: endDateTime,
        // })
        .orderBy(`user.${sort.orderBy}`, sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();
      return [data, count];
    } else if (sort.orderBy == 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.parent', 'parent')
        .leftJoinAndSelect('user.orders', 'o')
        .where('o.status NOT IN (:...orderStatus)', {
          orderStatus: [
            OrderStatus.CANCELED,
            OrderStatus.COMPLAINT,
            OrderStatus.PENDING,
            OrderStatus.NEW,
          ],
        })
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .innerJoin(
          (subQuery) => {
            return subQuery
              .from(Order, 'order')
              .select('user_id, MAX(created_at) AS last_order_date')
              .groupBy('user_id');
          },
          'last_orders',
          'user.id = last_orders.user_id',
        )
        .andWhere('last_order_date BETWEEN :startDate AND :endDate', {
          startDate: startDateTime,
          endDate: endDateTime,
        })
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();

      return [data, count];
    } else throw new InternalServerErrorException();
  }

  async findNewMembershipWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    const today = new Date();

    const startDateTime = new Date(today);
    startDateTime.setHours(0, 0, 0, 0);

    const endDateTime = new Date(today);
    endDateTime.setHours(23, 59, 59, 999);

    if (sort.orderBy != 'order') {
      const [data, count] = await this.userRepository.findAndCount({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
        select: { membership: { status: true }, orders: { status: true } },
        relations: { membership: true, orders: true },
        where: {
          membership: {
            status: MembershipStatus.ACTIVE,
            audit_trail: { created_at: Between(startDateTime, endDateTime) },
          },
        },
        order: { [sort.orderBy]: sort.sort },
      });
      return [data, count];
    } else if (sort.orderBy == 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .where('membership.status = :status', {
          status: MembershipStatus.ACTIVE,
        })
        .andWhere('membership.created_at BETWEEN :startDate AND :endDate', {
          startDate: startDateTime,
          endDate: endDateTime,
        })
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();

      return [data, count];
    } else throw new NotFoundException();
  }

  async findActiveMembershipWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    const today = new Date();

    const startDateTime = new Date(today);
    startDateTime.setHours(0, 0, 0, 0);

    const endDateTime = new Date(today);
    endDateTime.setHours(23, 59, 59, 999);

    if (sort.orderBy != 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'o')
        .where('o.status NOT IN (:...orderStatus)', {
          orderStatus: [
            OrderStatus.CANCELED,
            OrderStatus.COMPLAINT,
            OrderStatus.PENDING,
            OrderStatus.NEW,
          ],
        })
        .andWhere('membership.status = :membershipStatus', {
          membershipStatus: MembershipStatus.ACTIVE,
        })
        .innerJoin(
          (subQuery) => {
            return subQuery
              .from(Order, 'order')
              .select('user_id, MAX(created_at) AS last_order_date')
              .where('order.status NOT IN (:...orderStatus)', {
                orderStatus: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.PENDING,
                  OrderStatus.NEW,
                ],
              })
              .groupBy('user_id');
          },
          'last_orders',
          'user.id = last_orders.user_id',
        )
        .andWhere('last_order_date BETWEEN :startDate AND :endDate', {
          startDate: startDateTime,
          endDate: endDateTime,
        })
        .orderBy(`user.${sort.orderBy}`, sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();
      return [data, count];
    } else if (sort.orderBy == 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'o')
        .where('o.status NOT IN (:...orderStatus)', {
          orderStatus: [
            OrderStatus.CANCELED,
            OrderStatus.COMPLAINT,
            OrderStatus.PENDING,
            OrderStatus.NEW,
          ],
        })
        .andWhere('membership.status = :membershipStatus', {
          membershipStatus: MembershipStatus.ACTIVE,
        })
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .innerJoin(
          (subQuery) => {
            return subQuery
              .from(Order, 'order')
              .select('user_id, MAX(created_at) AS last_order_date')
              .where('order.status NOT IN (:...orderStatus)', {
                orderStatus: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.PENDING,
                  OrderStatus.NEW,
                ],
              })
              .groupBy('user_id');
          },
          'last_orders',
          'user.id = last_orders.user_id',
        )
        .andWhere('last_order_date BETWEEN :startDate AND :endDate', {
          startDate: startDateTime,
          endDate: endDateTime,
        })
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();

      return [data, count];
    } else throw new NotFoundException();
  }

  async findLeaders(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    if (sort.orderBy != 'order') {
      const [data, count] = await this.userRepository.findAndCount({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
        select: { membership: { status: true }, orders: { status: true } },
        relations: { membership: true, orders: true },
        where: {
          membership: { status: MembershipStatus.ACTIVE },
          is_leader: true,
        },
        order: { [sort.orderBy]: sort.sort },
      });
      return [data, count];
    } else if (sort.orderBy == 'order') {
      const [data, count] = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .leftJoinAndSelect('user.orders', 'orders')
        .addSelect((subQuery: SelectQueryBuilder<any>) => {
          return subQuery
            .select('COUNT(subOrders.id)', 'orderCount')
            .from('order', 'subOrders')
            .where('subOrders.user_id = user.id')
            .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
              statusOrder: [
                OrderStatus.CANCELED,
                OrderStatus.COMPLAINT,
                OrderStatus.NEW,
                OrderStatus.PENDING,
              ],
            })
            .groupBy('subOrders.user_id');
        }, 'orderCount')
        .where('membership.status = :status', {
          status: MembershipStatus.ACTIVE,
        })
        .andWhere('user.is_leader = :isLeader', { isLeader: true })
        .orderBy('orderCount', sort.sort)
        .skip((paginationOptions.page - 1) * paginationOptions.limit)
        .take(paginationOptions.limit)
        .getManyAndCount();
      return [data, count];
    } else throw new NotFoundException();
  }

  async findMembershipReviewWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<User[]> {
    const user = await this.userRepository.find({
      where: {
        membership: {
          status: MembershipStatus.REVIEW,
        },
      },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      select: { membership: { status: true }, orders: { status: true } },
      relations: {
        membership: true,
        orders: true,
      },
    });
    return user;
  }

  async fillterUserByPhone(
    paginationOptions: IPaginationOptions,
    context: string,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    try {
      if (sort.orderBy != 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.phone like :phone', { phone: `%${context}%` })
          .orderBy(`user.${sort.orderBy}`, sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else if (sort.orderBy == 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.phone like :phone', { phone: `%${context}%` })
          .addSelect((subQuery: SelectQueryBuilder<any>) => {
            return subQuery
              .select('COUNT(subOrders.id)', 'orderCount')
              .from('order', 'subOrders')
              .where('subOrders.user_id = user.id')
              .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
                statusOrder: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.NEW,
                  OrderStatus.PENDING,
                ],
              })
              .groupBy('subOrders.user_id');
          }, 'orderCount')
          .orderBy('orderCount', sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else throw new InternalServerErrorException();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async fillterUserByName(
    paginationOptions: IPaginationOptions,
    context: string,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    try {
      if (sort.orderBy != 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.name like :name', { name: `%${context}%` })
          .orderBy(`user.${sort.orderBy}`, sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else if (sort.orderBy == 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.name like :name', { name: `%${context}%` })
          .addSelect((subQuery: SelectQueryBuilder<any>) => {
            return subQuery
              .select('COUNT(subOrders.id)', 'orderCount')
              .from('order', 'subOrders')
              .where('subOrders.user_id = user.id')
              .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
                statusOrder: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.NEW,
                  OrderStatus.PENDING,
                ],
              })
              .groupBy('subOrders.user_id');
          }, 'orderCount')
          .orderBy('orderCount', sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else throw new InternalServerErrorException();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
  async fillterUserByReferral(
    paginationOptions: IPaginationOptions,
    context: string,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    try {
      if (sort.orderBy != 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.referral_code like :referral', {
            referral: `%${context}%`,
          })
          .orderBy(`user.${sort.orderBy}`, sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else if (sort.orderBy == 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.referral_code like :referral', {
            referral: `%${context}%`,
          })
          .addSelect((subQuery: SelectQueryBuilder<any>) => {
            return subQuery
              .select('COUNT(subOrders.id)', 'orderCount')
              .from('order', 'subOrders')
              .where('subOrders.user_id = user.id')
              .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
                statusOrder: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.NEW,
                  OrderStatus.PENDING,
                ],
              })
              .groupBy('subOrders.user_id');
          }, 'orderCount')
          .orderBy('orderCount', sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else throw new InternalServerErrorException();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async fillterMembershipByName(
    paginationOptions: IPaginationOptions,
    context: string,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    try {
      if (sort.orderBy != 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.name like :name', { name: `%${context}%` })
          .andWhere('membership.status = :status', {
            status: MembershipStatus.ACTIVE,
          })
          .orderBy(`user.${sort.orderBy}`, sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else if (sort.orderBy == 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.name like :name', { name: `%${context}%` })
          .andWhere('membership.status = :status', {
            status: MembershipStatus.ACTIVE,
          })
          .addSelect((subQuery: SelectQueryBuilder<any>) => {
            return subQuery
              .select('COUNT(subOrders.id)', 'orderCount')
              .from('order', 'subOrders')
              .where('subOrders.user_id = user.id')
              .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
                statusOrder: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.NEW,
                  OrderStatus.PENDING,
                ],
              })
              .groupBy('subOrders.user_id');
          }, 'orderCount')
          .orderBy('orderCount', sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else throw new NotFoundException();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
  async fillterMembershipByPhone(
    paginationOptions: IPaginationOptions,
    context: string,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    try {
      if (sort.orderBy != 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.phone like :phone', { phone: `%${context}%` })
          .andWhere('membership.status = :status', {
            status: MembershipStatus.ACTIVE,
          })
          .orderBy(`user.${sort.orderBy}`, sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else if (sort.orderBy == 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.phone like :phone', { phone: `%${context}%` })
          .andWhere('membership.status = :status', {
            status: MembershipStatus.ACTIVE,
          })
          .addSelect((subQuery: SelectQueryBuilder<any>) => {
            return subQuery
              .select('COUNT(subOrders.id)', 'orderCount')
              .from('order', 'subOrders')
              .where('subOrders.user_id = user.id')
              .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
                statusOrder: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.NEW,
                  OrderStatus.PENDING,
                ],
              })
              .groupBy('subOrders.user_id');
          }, 'orderCount')
          .orderBy('orderCount', sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else throw new NotFoundException();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async filterMembershipByReferral(
    paginationOptions: IPaginationOptions,
    context: string,
    sort: IShortOptions,
  ): Promise<[User[], number]> {
    try {
      if (sort.orderBy != 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.referral_code like :referral', {
            referral: `%${context}%`,
          })
          .andWhere('membership.status = :status', {
            status: MembershipStatus.ACTIVE,
          })
          .orderBy(`user.${sort.orderBy}`, sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else if (sort.orderBy == 'order') {
        const [data, count] = await this.userRepository
          .createQueryBuilder('user')
          .leftJoinAndSelect('user.membership', 'membership')
          .leftJoinAndSelect('user.orders', 'orders')
          .where('user.referral_code like :referral', {
            referral: `%${context}%`,
          })
          .andWhere('membership.status = :status', {
            status: MembershipStatus.ACTIVE,
          })
          .addSelect((subQuery: SelectQueryBuilder<any>) => {
            return subQuery
              .select('COUNT(subOrders.id)', 'orderCount')
              .from('order', 'subOrders')
              .where('subOrders.user_id = user.id')
              .andWhere(`subOrders.status NOT IN (:...statusOrder)`, {
                statusOrder: [
                  OrderStatus.CANCELED,
                  OrderStatus.COMPLAINT,
                  OrderStatus.NEW,
                  OrderStatus.PENDING,
                ],
              })
              .groupBy('subOrders.user_id');
          }, 'orderCount')
          .orderBy('orderCount', sort.sort)
          .skip((paginationOptions.page - 1) * paginationOptions.limit)
          .take(paginationOptions.limit)
          .getManyAndCount();
        if (!data) throw new NotFoundException();
        return [data, count];
      } else throw new InternalServerErrorException();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(fields: EntityCondition<User>): Promise<User> {
    const user = await this.userRepository.findOne({
      where: fields,
      select: { parent: { id: true, avatar: true, name: true } },
      relations: [
        'membership',
        'address',
        // 'orders',
        // 'orders.order_items',
        'parent',
      ],
    });

    if (!user) throw new BadRequestException('invalid user');

    const omset = await this.sumOmsetOfUser(user.id);

    return Object.assign(user, omset[0]);
  }

  async getTotalUser(): Promise<number> {
    return await this.userRepository.count({
      where: { status: UserStatus.ACTIVE },
    });
  }

  async getTotalMembership(): Promise<number> {
    return await this.userMembershipRepository.count({
      where: { status: MembershipStatus.ACTIVE },
    });
  }

  async updateUserDev(
    updateUserDto: UpdateUserDto,
    id: string,
    admin: Admin,
  ): Promise<User> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const meta = getDeepDiff(
      {
        name: user.name,
        phone: user.phone,
        referral_code: user.referral_code,
      },
      {
        name: updateUserDto.name,
        phone: updateUserDto.phone,
        referral_code: updateUserDto.referral_code,
      },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return user;
    }
    try {
      Object.assign(user, updateUserDto);

      const res = await queryRunner.manager.save(user);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.USER, user.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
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

  async updateStatus(
    status: UserStatus,
    id: string,
    admin: Admin,
  ): Promise<User> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const meta = getDeepDiff(
      {
        status: user.status,
      },
      {
        status: status,
      },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return user;
    }
    try {
      Object.assign(user, { status });
      const res = await queryRunner.manager.save(user);
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.USER + ' status', res.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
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

  async updateMembership(
    status: MembershipStatus,
    note: string,
    id: string,
    admin: Admin,
  ): Promise<UserMembership> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: id },
      relations: { membership: true },
      lock: { mode: 'pessimistic_write' },
    });
    const { membership } = user;
    if (!membership) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException('invalid membership');
    }

    const meta = getDeepDiff({ status: membership.status }, { status });
    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return membership;
    }

    try {
      Object.assign(membership, { status, note });
      const res = await queryRunner.manager.save(membership);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.USER + 'membership status', res.user.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });
      await queryRunner.commitTransaction();

      this.eventEmitter.emit(
        MSGEVEN.MEMBERSHIP_ACTIVATED,
        new MembershipActivatedEvent(user),
      );

      return res;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async referrals(
    option: {
      limit: number;
      page: number;
    },
    id: string,
  ) {
    const user = await this.findOne({ id });
    const level = 20;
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
    const level = 20;

    const data = await this.userMembershipRepository.query(
      `
          WITH RECURSIVE UserHierarchy AS (
              SELECT id, parent_id, name, 0 AS level
              FROM user
              WHERE id = ?

              UNION ALL

              SELECT u.id, u.parent_id, u.name, uh.level + 1
              FROM user u
              INNER JOIN UserHierarchy uh ON u.parent_id = uh.id AND u.status = '${UserStatus.ACTIVE}'
              WHERE uh.level < ${level}
          )
          SELECT uh.id as user_id, uh.name as name, uh.level, SUM(IF(o.status NOT IN('${OrderStatus.CANCELED}', '${OrderStatus.COMPLAINT}', '${OrderStatus.NEW}', '${OrderStatus.PENDING}'), o.amount, 0)) AS order_amount, 
          COUNT(CASE WHEN o.status NOT IN('${OrderStatus.CANCELED}', '${OrderStatus.COMPLAINT}', '${OrderStatus.NEW}', '${OrderStatus.PENDING}') THEN o.id END) AS order_count
          FROM UserHierarchy uh
          LEFT JOIN \`order\` o ON uh.id = o.user_id
          WHERE uh.id != '${user.id}'
          GROUP BY uh.id, uh.name, uh.level
      `,
      [user.id],
    );

    const count = await this.countNestedTree(user.id, level);
    return [data, count];
  }

  async bookmarkLeader(
    id: string,
    isLeader: boolean,
    admin: Admin,
  ): Promise<User> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    const meta = getDeepDiff(
      { is_leader: user.is_leader },
      { is_leader: isLeader },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return user;
    }
    try {
      user.is_leader = isLeader;
      const res = await queryRunner.manager.save(user);
      await queryRunner.manager.insert(AdminActivity, {
        action: isLeader ? 'bookmark' : 'unbookmark' + 'leader -> ' + user.name,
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

  private async sumOmsetOfUser(id: string) {
    const level = 20;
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
              WHERE uh.level < ${level}
          )

          SELECT SUM(o.amount) AS omset
          FROM UserHierarchy uh
          LEFT JOIN \`order\` o ON uh.id = o.user_id
          WHERE o.status = 'completed';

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

  async updateUserPhone(phone: string, newPhone: string) {
    const user = await this.findOne({ phone });
    const checkPhone = await this.userRepository.findOne({
      where: { phone: newPhone },
    });
    if (checkPhone)
      throw new NotFoundException('User with phone already exist');
    return await this.userRepository.update(user.id, { phone: newPhone });
  }
}
