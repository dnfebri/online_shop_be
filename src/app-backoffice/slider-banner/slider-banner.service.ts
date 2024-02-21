import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SliderBanner } from 'src/entities/slider-banner.entity';
import { DataSource, Repository } from 'typeorm';
import { CreateSliderBannerDTO } from './dto/slider-banner-create.dto';
import { FileService } from 'src/core/file/file.service';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
import { Admin } from 'src/entities/admin.entity';

@Injectable()
export class SliderBannerService {
  constructor(
    @InjectRepository(SliderBanner)
    private readonly sliderBannerRepository: Repository<SliderBanner>,
    private readonly fileService: FileService,
    private datasource: DataSource,
  ) {}

  async findAll(): Promise<SliderBanner[]> {
    try {
      return await this.sliderBannerRepository.find();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(
    condition: EntityCondition<SliderBanner>,
  ): Promise<NullableType<SliderBanner>> {
    try {
      return await this.sliderBannerRepository.findOne({ where: condition });
    } catch (error) {
      throw new NotFoundException();
    }
  }

  async createBanner(
    data: CreateSliderBannerDTO,
    admin: Admin,
  ): Promise<SliderBanner> {
    if (!data.img) {
      throw new BadRequestException('Need image for banner');
    }
    const img = (
      await this.fileService.upload(data.img, 'banners', {
        width: 1200,
        height: 600,
      })
    ).key;
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(SliderBanner, {
          name: data.name,
          link: data.link,
          img,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.SLIDER_BANNER, res.name),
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
    condition: EntityCondition<SliderBanner>,
    payload: CreateSliderBannerDTO,
    admin: Admin,
  ): Promise<SliderBanner> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const sliderBanner = await queryRunner.manager.findOneOrFail(SliderBanner, {
      where: condition,
      lock: { mode: 'pessimistic_write' },
    });

    let img: string | undefined;

    if (payload.img) {
      if (sliderBanner.img != null) {
        await this.fileService.deleteImage(sliderBanner.img);
      }
      img = (
        await this.fileService.upload(payload.img, 'banners', {
          width: 1200,
          height: 600,
        })
      ).key;
      // Object.assign(sliderBanner, { ...payload, img });
    }

    const meta = getDeepDiff(
      {
        name: sliderBanner.name,
        link: sliderBanner.link,
        img: sliderBanner.img,
      },
      {
        name: payload.name,
        link: payload.link,
        img: payload.img ? img : sliderBanner.img,
      },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return sliderBanner;
    }
    try {
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.SLIDER_BANNER, sliderBanner.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });
      Object.assign(sliderBanner, {
        ...payload,
        img: payload.img ? img : sliderBanner.img,
      });
      const res = await queryRunner.manager.save(sliderBanner);

      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }

    // const sliderBanner = await this.findOne(condition);
    // if (!sliderBanner) throw new NotFoundException();
    // if (payload.img) {
    //   if (sliderBanner.img != null) {
    //     await this.fileService.deleteImage(sliderBanner.img);
    //   }
    //   const imgPath = (
    //     await this.fileService.upload(payload.img, 'banners', {
    //       width: 1200,
    //       height: 600,
    //     })
    //   ).key;
    //   Object.assign(sliderBanner, { ...payload, img: imgPath });
    // } else Object.assign(sliderBanner, payload);
    // try {
    //   return sliderBanner.save();
    // } catch (error) {
    //   throw new InternalServerErrorException();
    // }
  }

  async deleteBanner(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const sliderBanner = await queryRunner.manager.findOneOrFail(SliderBanner, {
      where: { id: id },
    });
    try {
      await queryRunner.manager.delete(SliderBanner, { id: sliderBanner.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.SLIDER_BANNER, sliderBanner.name),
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
    await this.sliderBannerRepository.delete(id);
  }
}
