import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SliderBanner } from 'src/entities/slider-banner.entity';
import { Repository } from 'typeorm';
import { CreateSliderBannerDTO } from './dto/slider-banner-create.dto';
import { FileService } from 'src/core/file/file.service';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class SliderBannerService {
  constructor(
    @InjectRepository(SliderBanner)
    private readonly sliderBannerRepository: Repository<SliderBanner>,
    private readonly fileService: FileService,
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

  async createBanner(data: CreateSliderBannerDTO): Promise<SliderBanner> {
    if (!data.img) {
      throw new BadRequestException('Need image for banner');
    }
    const imgPath = (
      await this.fileService.upload(data.img, 'banners', {
        width: 1200,
        height: 600,
      })
    ).key;

    return await this.sliderBannerRepository.save(
      this.sliderBannerRepository.create({ ...data, img: imgPath }),
    );
  }

  async updateBanner(
    condition: EntityCondition<SliderBanner>,
    payload: CreateSliderBannerDTO,
  ): Promise<SliderBanner> {
    const sliderBanner = await this.findOne(condition);
    if (!sliderBanner) throw new NotFoundException();
    if (payload.img) {
      if (sliderBanner.img != null) {
        await this.fileService.deleteImage(sliderBanner.img);
      }
      const imgPath = (
        await this.fileService.upload(payload.img, 'banners', {
          width: 1200,
          height: 600,
        })
      ).key;
      Object.assign(sliderBanner, { ...payload, img: imgPath });
    } else Object.assign(sliderBanner, payload);
    try {
      return sliderBanner.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async deleteBanner(id: number): Promise<void> {
    await this.sliderBannerRepository.delete(id);
  }
}
