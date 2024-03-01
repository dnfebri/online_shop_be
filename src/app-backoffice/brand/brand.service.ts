import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brand } from 'src/entities/brand.entity';
import { DataSource, Repository } from 'typeorm';
import { ProductService } from '../product/products.service';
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

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    private readonly productService: ProductService,
    private readonly datasource: DataSource,
  ) {}

  async create(payload: CreateBrandDto, admin: Admin): Promise<Brand> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(Brand, {
          name: payload.name,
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
    const brand = await this.findOne({ id: id });
    if (!brand) throw new NotFoundException();
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const curentBrand = await queryRunner.manager.findOneOrFail(Brand, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const deepDeef = getDeepDiff(
      { name: curentBrand.name },
      { name: payload.name },
    );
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

  async getAllBrand(): Promise<Brand[]> {
    return await this.brandRepository.find({
      select: { id: true, name: true },
    });
  }

  // async getRewardByBrand(brand_id: number) {
  //   const { reward } = await this.productService.findOne({
  //     brand: { id: brand_id },
  //   });

  //   return reward;
  // }

  async updateReward(brand_id: number, payload: any, admin: Admin) {
    return await this.productService.updateRewardByBrand(
      brand_id,
      payload,
      admin,
    );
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
