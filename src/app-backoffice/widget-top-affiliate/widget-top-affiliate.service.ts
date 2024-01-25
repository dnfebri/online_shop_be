import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import {
  EntityManager,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  QueryRunner,
  Repository,
} from 'typeorm';
import { CreateWdigetTopAffiliateDTO } from './dto/create-widget-top-affiliate.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
// import { SocketService } from 'src/socket/socket.service';
import { User } from 'src/entities/user.entity';
import { UpdateWidgetTopAffiliateDTO } from './dto/update-widget-top-affiliate.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { FileService } from 'src/core/file/file.service';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { CreateNewRewardDTO } from './dto/create-new-reward.dto';
import { UpdateRewardDTO } from './dto/update-reward.dto';
import { UpdateBannerDTO } from './dto/update-banner.dto';
import { UpdatePeriodeDTO } from './dto/update-periode.dto';
import { UpdateTNCDTO } from './dto/update-tnc.dto';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class WidgetTopAffiliateService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(WidgetTopAffiliate)
    private topAffiliateRepository: Repository<WidgetTopAffiliate>,
    private readonly entityManager: EntityManager,
    // private readonly socketGateway: SocketService,
    private readonly fileService: FileService,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[WidgetTopAffiliate[], number]> {
    const [data, count] = await this.topAffiliateRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { id: 'DESC' },
    });
    return [data, count];
  }

  async findOne(
    condition: EntityCondition<WidgetTopAffiliate>,
  ): Promise<NullableType<WidgetTopAffiliate>> {
    try {
      return await this.topAffiliateRepository.findOne({ where: condition });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async create(data: CreateWdigetTopAffiliateDTO): Promise<WidgetTopAffiliate> {
    try {
      if (!data.imgs?.length) {
        throw new BadRequestException('Need image for reward');
      }

      if (!data.file) {
        throw new BadRequestException('Need image for banner');
      }

      const imagePaths = await Promise.all(
        data.imgs.map(
          async (file) =>
            (
              await this.fileService.upload(
                file,
                'events/leaderboard/rewards',
                { width: 200, height: 200 },
              )
            ).key,
        ),
      );

      const bannerPath = (
        await this.fileService.upload(data.file, 'events/leaderboard/banners', {
          width: 1000,
          height: 500,
        })
      ).key;
      delete data.file;

      const reward = data.reward.map((rewardElement, key) => {
        return {
          no: JSON.parse(rewardElement).no,
          name: JSON.parse(rewardElement).name,
          img: imagePaths[key],
          minimum_comition: JSON.parse(rewardElement).minimum_comition,
        };
      });

      delete data.imgs;

      Object.assign(data, { reward: reward, banner: bannerPath });

      return await this.topAffiliateRepository.save(
        this.topAffiliateRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async updateReward(
    id: number,
    pyaload: UpdateRewardDTO,
  ): Promise<WidgetTopAffiliate> {
    const leaderboard = await this.findOne({ id: id });
    if (!leaderboard) throw new NotFoundException();
    if (!pyaload.index) throw new BadRequestException('index is required');
    try {
      if (pyaload.file) {
        if (leaderboard.reward[pyaload.index].img != null) {
          await this.fileService.deleteImage(
            leaderboard.reward[pyaload.index].img,
          );
        }
      }
      leaderboard.reward[pyaload.index] = {
        ...pyaload,
        img: !pyaload.file
          ? leaderboard.reward[pyaload.index].img
          : (
              await this.fileService.upload(
                pyaload.file,
                'events/leaderboard/rewards',
                { width: 200, height: 200 },
              )
            ).key,
      };
      return leaderboard.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async createReward(
    id: number,
    reward: CreateNewRewardDTO,
  ): Promise<WidgetTopAffiliate> {
    const leaderboard = await this.findOne({ id: id });
    if (!leaderboard) throw new NotFoundException();
    if (!reward.file)
      throw new ErrorException({
        img: 'Need minimum 1 Image',
      });
    try {
      const imgPath = (
        await this.fileService.upload(
          reward.file,
          'events/leaderboard/rewards',
          { width: 200, height: 200 },
        )
      ).key;
      delete reward.file;
      Object.assign(reward, { img: imgPath });
      leaderboard.reward = [...leaderboard.reward, reward];
      return await leaderboard.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async updateBanner(
    id: number,
    payload: UpdateBannerDTO,
  ): Promise<WidgetTopAffiliate> {
    const leaderboard = await this.findOne({ id: id });
    if (!leaderboard) throw new NotFoundException();
    if (!payload.file)
      throw new ErrorException({ img: 'Need minimum 1 image' });
    try {
      if (leaderboard.banner != null) {
        await this.fileService.deleteImage(leaderboard.banner);
      }
      const imgPath = (
        await this.fileService.upload(
          payload.file,
          'events/leaderboard/banners',
          { width: 1000, height: 500 },
        )
      ).key;
      leaderboard.banner = imgPath;
      return await leaderboard.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async updatePeriode(
    id: number,
    payload: UpdatePeriodeDTO,
  ): Promise<WidgetTopAffiliate> {
    const leaderboard = await this.findOne({ id: id });
    if (!leaderboard) {
      throw new NotFoundException();
    }

    try {
      Object.assign(leaderboard, payload);
      return await leaderboard.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async updateTNC(
    id: number,
    payload: UpdateTNCDTO,
  ): Promise<WidgetTopAffiliate> {
    const leaderboard = await this.findOne({ id: id });
    if (!leaderboard) throw new NotFoundException();
    try {
      leaderboard.term_and_condition = `${payload.tnc}`;
      return await leaderboard.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async update(
    data: UpdateWidgetTopAffiliateDTO,
    id: number,
  ): Promise<WidgetTopAffiliate> {
    try {
      const topAff = await this.topAffiliateRepository.findOne({
        where: { id: id },
      });
      if (!topAff) throw new NotFoundException(0);
      Object.assign(topAff, data);
      return topAff.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await this.topAffiliateRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteReward(id: number, rewardNo: string): Promise<void> {
    const leaderboard = await this.findOne({ id: id });
    if (!leaderboard) throw new NotFoundException();
    if (leaderboard.reward.length <= 1)
      throw new ErrorException({ reward: 'Need minimum 1 reward' });
    try {
      const newReward = leaderboard.reward.filter(
        (reward) => reward.no !== rewardNo,
      );
      leaderboard.reward = newReward;
      await leaderboard.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findThisPeriode() {
    try {
      return await this.topAffiliateRepository.findOne({
        where: {
          start: LessThanOrEqual(new Date()),
          end: MoreThan(new Date()),
        },
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async updateTopAffiliate(
    payload: any,
    thisPeriode: any,
    queryRunner: QueryRunner,
  ) {
    try {
      thisPeriode.top_ten = payload;
      return queryRunner.manager.save(thisPeriode);
      // return await thisPeriode.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  // async sumRankAffiliate() {

  // const data = await this.entityManager.query(`
  //   SELECT user.id, user.name, user.avatar as img, COALESCE(SUM(reward.amount), 0) AS omset
  //   FROM user
  //   JOIN reward ON user.id = reward.user_id
  //    JOIN order_item ON reward.order_item_id = order_item.id
  //    JOIN ${process.env.DATABASE_NAME}.order ON order_item.order_id = ${process.env.DATABASE_NAME}.order.id
  //   CROSS JOIN ${this.db}.widget_top_affiliate w
  //   WHERE reward.status NOT IN('${RewardStatus.CANCELED}')
  //    AND reward.level <= w.margin_level_comition
  //    AND reward.created_at >= w.start
  //    AND reward.created_at <= w.end
  //    AND ${process.env.DATABASE_NAME}.order.status
  //    NOT IN('${OrderStatus.PENDING}', '${OrderStatus.NEW}')
  //   GROUP BY user.id
  //   ORDER BY omset DESC;
  // `);

  // const data = await this.entityManager.query(`
  //     SELECT
  //       u.id AS id,
  //       u.name AS name,
  //       u.avatar AS img,
  //     COALESCE(SUM(o.amount), 0) + COALESCE(parent_orders.parent_total_order_amount, 0) AS omset
  //     FROM
  //       ${this.db}.user u
  //     CROSS JOIN
  //       ${this.db}.widget_top_affiliate w
  //     LEFT JOIN
  //       ${this.db}.order o ON u.id = o.user_id AND o.status = 'completed' AND o.updated_at >= w.start AND o.updated_at <= w.end
  //     LEFT JOIN (
  //       SELECT
  //         u.parent_id,
  //         COALESCE(SUM(o.amount), 0) AS parent_total_order_amount
  //       FROM
  //         ${this.db}.user u
  //       CROSS JOIN
  //         ${this.db}.widget_top_affiliate w
  //       LEFT JOIN
  //         ${this.db}.order o ON u.id = o.user_id WHERE o.status = 'completed' AND o.updated_at >= w.start AND o.updated_at <= w.end
  //       GROUP BY
  //         u.parent_id
  //     ) AS parent_orders ON u.id = parent_orders.parent_id
  //     WHERE
  //       w.start <= NOW()
  //       AND w.end >= NOW()
  //     GROUP BY
  //       u.id, parent_orders.parent_total_order_amount
  //     HAVING
  //     COALESCE(SUM(o.amount), 0) + COALESCE(parent_orders.parent_total_order_amount, 0) > 0
  //     ORDER BY
  //       omset DESC;
  // `);

  // return data;
  // }

  async getMyRank(user: User, affiliate_rank: any) {
    const myRankData = await affiliate_rank.find((z) => z.id == user.id);
    const myRank = await affiliate_rank.findIndex((u) => u.id == user.id);
    return Object.assign(
      { name: user.name, omset: myRankData != null ? myRankData.omset : '0' },
      { rank: myRankData != null ? String(myRank + 1) : 'unranked' },
    );
  }

  async getRankAffiliate() {
    const data = await this.topAffiliateRepository.findOne({
      select: {
        top_ten: true,
        reward: true,
        season: true,
        start: true,
        end: true,
        banner: true,
        term_and_condition: true,
      },
      where: {
        start: LessThanOrEqual(new Date()),
        end: MoreThanOrEqual(new Date()),
      },
    });

    if (!data || !data.top_ten) throw new NotFoundException();

    return data;
  }

  async getTopTenAffiliate(affiliateRank: any) {
    try {
      const limit = 10;

      const limitedData = affiliateRank.slice(0, limit);

      return await limitedData;
    } catch (error) {}
  }
}
