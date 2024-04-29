import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brand } from 'src/entities/brand.entity';
import { DataSource, Repository } from 'typeorm';
import { CreateBrandDto } from './dto/create-brand.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { ModuleName } from 'src/enums/module-name.enum';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
import { FileService } from 'src/core/file/file.service';
import * as deepDiffLib from 'deep-diff';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { UpdateRewardByBrandDto } from './dto/update-reward.dto';

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    private readonly datasource: DataSource,
    private readonly fileService: FileService,
  ) {}

  async create(payload: CreateBrandDto, admin: Admin): Promise<Brand> {
    if (!payload.img) {
      throw new BadRequestException('Neew image for logo');
    }

    const rewardArray: string[] = String(payload.reward).split(',');

    const rewardFloatArray: number[] = rewardArray.map((value: string) =>
      parseFloat(value),
    );

    const reward: { [key: string]: number } = {};

    for (let i = 0; i <= rewardArray.length; i++) {
      Object.assign(reward, {
        [`lvl${i + 1}`]: rewardFloatArray[i],
      });
    }

    const logo = (await this.fileService.upload(payload.img, 'brands')).key;
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(Brand, {
          name: payload.name,
          url: payload.url,
          reward,
          logo,
        }),
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.BRAND, res.name),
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

  async findOne(
    condition: EntityCondition<Brand>,
  ): Promise<NullableType<Brand>> {
    const brand = await this.brandRepository.findOne({ where: condition });
    if (!brand) {
      throw new NotFoundException('Cant find Brand');
    }
    return brand;
  }

  async update(
    id: number,
    payload: UpdateBrandDto,
    admin: Admin,
  ): Promise<Brand> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let logo;
    if (payload.img) {
      logo = (await this.fileService.upload(payload.img, 'banners')).key;
    }

    const curentBrand = await queryRunner.manager.findOneOrFail(Brand, {
      where: { id: id },
    });

    const deepDeef = getDeepDiff(
      { name: curentBrand.name, url: curentBrand.url, logo: curentBrand.logo },
      {
        name: payload.name,
        url: payload.url,
        logo: payload.img ? logo : curentBrand.logo,
      },
    );
    // const rewardDeepDiff: any[] = deepDiffLib(
    //   {
    //     reward: brand.reward,
    //   },
    //   {
    //     reward: Object.assign({}, ...newReward),
    //   },
    // );
    // if (rewardDeepDiff) {
    //   const metaReward = rewardDeepDiff.map((value) => {
    //     return { [value.path[1]]: `${value.lhs} -> ${value.rhs}` };
    //   });
    //   const combinedMeta = metaReward.reduce((acc, currentValue) => {
    //     return { ...acc, ...currentValue };
    //   }, {});
    //   Object.assign(deepDeef, {
    //     reward: combinedMeta,
    //   });
    // }
    if (Object.values(deepDeef).length <= 0) {
      await queryRunner.rollbackTransaction();
      return curentBrand;
    }

    try {
      await queryRunner.manager.update(
        Brand,
        { id: id },
        {
          name: payload.name,
          url: payload.url,
          logo: payload.img ? logo : curentBrand.logo,
        },
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.BRAND, curentBrand.name),
        action_type: ACTION_TYPE.UPDATE,
        meta: deepDeef,
        admin,
      });
      await queryRunner.commitTransaction();
      return curentBrand;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateReward(
    id: number,
    payload: UpdateRewardByBrandDto,
    admin: Admin,
  ) {
    const rewardArray: string[] = String(payload.reward).split(',');

    const newReward = rewardArray.map((data, i) => ({
      [`lvl${i + 1}`]: +data,
    }));

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const brand = await queryRunner.manager.findOneOrFail(Brand, {
      where: { id: id },
    });

    const rewardDeepDiff: any[] = deepDiffLib(
      {
        reward: brand.reward,
      },
      {
        reward: Object.assign({}, ...newReward),
      },
    );
    if (Object.values(rewardDeepDiff).length <= 0) {
      await queryRunner.rollbackTransaction();
      return brand;
    }
    try {
      await queryRunner.manager.update(
        Brand,
        { id: id },
        {
          reward: Object.assign({}, ...newReward),
        },
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.BRAND, brand.name),
        action_type: ACTION_TYPE.UPDATE,
        meta: rewardDeepDiff,
        admin,
      });
      await queryRunner.commitTransaction();
      return brand;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async getAllBrand(): Promise<Brand[]> {
    return await this.brandRepository.find({
      select: { id: true, name: true, url: true, logo: true },
    });
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[Brand[], number]> {
    const [data, count] = await this.brandRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
    return [data, count];
  }

  async deleteBrand(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const brand = await queryRunner.manager.findOneOrFail(Brand, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      await queryRunner.manager.delete(Brand, { id: brand.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.BRAND, brand.name),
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
}
