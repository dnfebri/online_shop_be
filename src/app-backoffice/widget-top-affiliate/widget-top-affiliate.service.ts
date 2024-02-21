import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import {
  DataSource,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  QueryRunner,
  Repository,
} from 'typeorm';
import { CreateWdigetTopAffiliateDTO } from './dto/create-widget-top-affiliate.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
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
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class WidgetTopAffiliateService {
  private db = process.env.DATABASE_NAME;
  constructor(
    @InjectRepository(WidgetTopAffiliate)
    private topAffiliateRepository: Repository<WidgetTopAffiliate>,
    private readonly fileService: FileService,
    private readonly datasource: DataSource,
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

  async create(
    data: CreateWdigetTopAffiliateDTO,
    admin: Admin,
  ): Promise<WidgetTopAffiliate> {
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
            await this.fileService.upload(file, 'events/leaderboard/rewards', {
              width: 200,
              height: 200,
            })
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

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(WidgetTopAffiliate, data),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.LEADERBOARD, 'season ' + res.season),
        action_type: ACTION_TYPE.CREATE,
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

  async updateReward(
    id: number,
    pyaload: UpdateRewardDTO,
    admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    if (!pyaload.index) throw new BadRequestException('index is required');
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const leaderboard = await queryRunner.manager.findOneOrFail(
      WidgetTopAffiliate,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );

    const meta = getDeepDiff(
      {
        img: leaderboard.reward[pyaload.index].img,
        minimum_comition: +leaderboard.reward[pyaload.index].minimum_comition,
        no: leaderboard.reward[pyaload.index].no,
        name: leaderboard.reward[pyaload.index].name,
      },
      {
        img: !pyaload.file
          ? leaderboard.reward[pyaload.index].img
          : (
              await this.fileService.upload(
                pyaload.file,
                'events/leaderboard/rewards',
                { width: 200, height: 200 },
              )
            ).key,
        minimum_comition: +pyaload.minimum_comition,
        no: pyaload.no,
        name: pyaload.name,
      },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return leaderboard;
    }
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

      const res = await queryRunner.manager.save(leaderboard);
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(
          ModuleName.LEADERBOARD + ' reward',
          'season ' + leaderboard.season,
        ),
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

  async createReward(
    id: number,
    reward: CreateNewRewardDTO,
    admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    if (!reward.file)
      throw new ErrorException({
        img: 'Need minimum 1 Image',
      });
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const leaderboard = await queryRunner.manager.findOneOrFail(
      WidgetTopAffiliate,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );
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

      const res = await queryRunner.manager.save(leaderboard);

      await queryRunner.manager.insert(AdminActivity, {
        action: `add -> leaderboard reward -> season ${res.season}`,
        action_type: ACTION_TYPE.CREATE,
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

  async updateBanner(
    id: number,
    payload: UpdateBannerDTO,
    admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    if (!payload.file)
      throw new ErrorException({ img: 'Need minimum 1 image' });
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const leaderboard = await queryRunner.manager.findOneOrFail(
      WidgetTopAffiliate,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );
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

      const res = await queryRunner.manager.save(leaderboard);
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(
          ModuleName.LEADERBOARD + ' banner ',
          'season ' + res.season,
        ),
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

  async updatePeriode(
    id: number,
    payload: UpdatePeriodeDTO,
    admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const leaderboard = await queryRunner.manager.findOneOrFail(
      WidgetTopAffiliate,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );
    try {
      Object.assign(leaderboard, payload);
      const res = await queryRunner.manager.save(leaderboard);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(
          ModuleName.LEADERBOARD + ' periode ',
          'season ' + res.season,
        ),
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

  async updateTNC(
    id: number,
    payload: UpdateTNCDTO,
    admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const leaderboard = await queryRunner.manager.findOneOrFail(
      WidgetTopAffiliate,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );
    try {
      leaderboard.term_and_condition = `${payload.tnc}`;

      const res = await queryRunner.manager.save(leaderboard);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(
          ModuleName.LEADERBOARD + ' Term And Condition ',
          'season ' + res.season,
        ),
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

  async delete(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const leaderboard = await queryRunner.manager.findOneOrFail(
      WidgetTopAffiliate,
      {
        where: { id: id },
      },
    );
    try {
      await queryRunner.manager.delete(WidgetTopAffiliate, {
        id: leaderboard.id,
      });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(
          ModuleName.LEADERBOARD,
          ' season ' + leaderboard.season,
        ),
        action_type: ACTION_TYPE.DELETE,
        admin,
      });
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async deleteReward(
    id: number,
    rewardNo: string,
    admin: Admin,
  ): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const leaderboard = await queryRunner.manager.findOneOrFail(
      WidgetTopAffiliate,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );
    if (leaderboard.reward.length <= 1) {
      await queryRunner.rollbackTransaction();
      throw new ErrorException({ reward: 'Need minimum 1 reward' });
    }
    try {
      const newReward = leaderboard.reward.filter(
        (reward) => reward.no !== rewardNo,
      );
      leaderboard.reward = newReward;
      await queryRunner.manager.save(leaderboard);
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(
          ModuleName.LEADERBOARD + ' reward',
          ' season ' + leaderboard.season,
        ),
        action_type: ACTION_TYPE.DELETE,
        admin,
      });
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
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
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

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
