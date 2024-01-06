import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CreateCoinReedemDto } from './dto/create-coin-reedem.dto';
import { User } from 'src/entities/user.entity';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { CoinService } from '../coin/coin.service';
import { CoinReedems } from 'src/entities/coin-reedem.entity';
import { ulid } from 'ulid';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinReedemStatus } from 'src/enums/coin-reedem.enum';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { compare } from 'bcrypt';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';
import { SocketService } from 'src/socket/socket.service';

@Injectable()
export class CoinReedemService {
  constructor(
    @InjectRepository(CoinReedems)
    private coinReedemRepository: Repository<CoinReedems>,
    private readonly coinService: CoinService,
    private datasource: DataSource,
    private readonly notificationGateway: SocketService,
  ) {}

  async create(payload: CreateCoinReedemDto, auth: User) {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const coinReward = await queryRunner.manager.findOne(CoinRewards, {
      where: { id: payload.coin_reward_id },
      relations: { coin_reward_category: true },
    });

    if (!coinReward) {
      throw new NotFoundException();
    }

    const user = await queryRunner.manager.findOne(User, {
      where: { id: auth.id },
    });

    if (!user) throw new NotFoundException();

    if (user.coin < coinReward.minimum_coin) {
      throw new BadRequestException('insufficien coin');
    }

    const isValidPassword = await compare(payload.password, user.password);
    if (!isValidPassword) throw new BadRequestException('Invalid password');

    const count: number = await this.coinReedemRepository.count();

    const reference = `#CRDM-${auth.id.split('-')[1].toUpperCase()}-${
      count + 1
    }`;

    try {
      const coin_mutation = await this.coinService.mutation(auth, queryRunner, {
        amount: coinReward.minimum_coin,
        reference,
        description: `Penukaran Coin ${coinReward.coin_reward_category.name} ${reference}`,
      });

      const userReedem = await queryRunner.manager.save(
        queryRunner.manager.create(CoinReedems, {
          reedem_code: ulid(),
          status: CoinReedemStatus.PENDING,
          coin_reward: { id: coinReward.id },
          coin_mutation: { id: coin_mutation.id },
          user: { id: auth.id },
        }),
      );

      await queryRunner.manager.insert(DashboardNotification, {
        is_read: false,
        type: 'redeem',
        status: 'new',
        redeem: userReedem,
      });

      await queryRunner.commitTransaction();
      await queryRunner.release();

      this.notificationGateway.server.emit('RedeemNotification', {
        notification: 'New Redeem',
        content: userReedem,
      });

      return userReedem;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
    auth: User,
  ): Promise<[CoinReedems[], number]> {
    const [data, count] = await this.coinReedemRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      relations: { coin_reward: true },
      where: { user: { id: auth.id } },
    });
    return [data, count];
  }

  async findOne(
    condition: EntityCondition<CoinReedems>,
  ): Promise<NullableType<CoinReedems>> {
    return await this.coinReedemRepository.findOne({
      where: condition,
      relations: { coin_reward: true },
    });
  }
}
