import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinEvent } from 'src/entities/coin-event.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';
import { CreateCoinEventDTO } from './dto/create-coin-event.dto';
import { CoinSettingsService } from '../coin-settings/coin-settings.service';
import { FileService } from 'src/core/file/file.service';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { UpdateCoinEventDTO } from './dto/update-coin-event.dto';
import { CoinEventType } from 'src/enums/coin.enum';

@Injectable()
export class CoinEventService {
  constructor(
    @InjectRepository(CoinEvent)
    private coinEventRepository: Repository<CoinEvent>,
    private coinSettingService: CoinSettingsService,
    private fileService: FileService,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinEvent[], number]> {
    return await this.coinEventRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findCurent(
    condition: EntityCondition<CoinEvent>,
  ): Promise<CoinEvent[]> {
    const cur = await this.coinEventRepository.find({ where: condition });
    if (!cur) throw new NotFoundException();
    return cur;
  }

  async findOne(
    condition: EntityCondition<CoinEvent>,
  ): Promise<NullableType<CoinEvent>> {
    return await this.coinEventRepository.findOne({ where: condition });
  }

  async create(payload: CreateCoinEventDTO): Promise<CoinEvent> {
    const coin_setting = await this.coinSettingService.findCurent();
    if (!coin_setting || coin_setting == null)
      throw new ErrorException({ msg: 'There is no coin setting active.' });
    if (!payload.banner) {
      throw new ErrorException({ msg: 'Need minimum 1 banner' });
    }
    const coin_level: { [key: string]: number } = {};
    if (!payload.coin_level) delete payload.coin_level;
    if (!payload.minimum_checkout) delete payload.minimum_checkout;

    if (payload.coin_level) {
      const coinLevelArray: string[] = String(payload.coin_level).split(',');

      for (let i = 0; i <= payload.margin_level; i++) {
        Object.assign(coin_level, {
          [`lvl${i}`]: coinLevelArray[i],
        });
      }
    }
    const banner = (
      await this.fileService.upload(payload.banner, 'events/coin/banner', {
        width: 1000,
        height: 500,
      })
    ).key;
    return await this.coinEventRepository.save(
      this.coinEventRepository.create({
        ...payload,
        coin_setting,
        banner,
        coin_level,
      }),
    );
  }

  async updateCurentBundling(
    payload: UpdateCoinEventDTO,
    coin_setting_id: number,
  ): Promise<CoinEvent> {
    const coin_event = await this.findOne({
      coin_setting: { id: coin_setting_id },
      type: CoinEventType.BUNDLING,
    });
    if (!coin_event) throw new BadRequestException();
    if (payload.banner) {
      if (coin_event.banner != null) {
        await this.fileService.deleteImage(coin_event.banner);
      }
      coin_event.banner = (
        await this.fileService.upload(payload.banner, 'events/coin/banner', {
          width: 1000,
          height: 500,
        })
      ).key;
    }
    coin_event.margin_level = payload.margin_level;
    coin_event.is_referral_only = payload.is_referral_only;
    coin_event.is_user_only = payload.is_user_only;
    coin_event.is_both = payload.is_both;
    return coin_event.save();
  }

  async updateCurentCheckout(
    payload: UpdateCoinEventDTO,
    coin_setting_id: number,
  ): Promise<CoinEvent> {
    const coin_event = await this.findOne({
      coin_setting: { id: coin_setting_id },
      type: CoinEventType.CHECKOUT,
    });
    if (!coin_event) throw new BadRequestException();
    if (payload.banner) {
      if (coin_event.banner != null) {
        await this.fileService.deleteImage(coin_event.banner);
      }
      coin_event.banner = (
        await this.fileService.upload(payload.banner, 'events/coin/banner', {
          width: 1000,
          height: 500,
        })
      ).key;
    }
    const coin_level: { [key: string]: number } = {};

    const coinLevelArray: string[] = String(payload.coin_level).split(',');

    if (payload.coin_level)
      for (let i = 0; i <= payload.coin_level.length; i++) {
        Object.assign(coin_level, {
          [`lvl${i}`]: coinLevelArray[i],
        });
      }
    coin_event.margin_level = payload.margin_level;
    coin_event.minimum_checkout = Number(payload.minimum_checkout);
    coin_event.is_referral_only = payload.is_referral_only;
    coin_event.is_user_only = payload.is_user_only;
    coin_event.is_both = payload.is_both;
    coin_event.coin_level = coin_level;
    return coin_event.save();
  }
  // async update(id: number, payload: UpdateCoinEventDTO): Promise<CoinEvent> {
  //   const coin_setting = await this.coinSettingService.findOne({
  //     id: payload.coin_setting_id,
  //   });
  //   if (!coin_setting) throw new BadRequestException();

  //   const coin_event = await this.findOne({ id: id });
  //   if (!coin_event) throw new BadRequestException();

  //   coin_event.minimum_checkout = payload.minimum_checkout;
  //   coin_event.type = payload.type;
  //   coin_event.coin_level = payload.coin_level;
  //   coin_event.margin_level = payload.margin_level;
  //   coin_event.is_referral_only = payload.isReferralOnly;
  //   coin_event.coin_setting = coin_setting;

  //   if (payload.banners) {
  //     coin_event.banner = (await this.fileService.upload(payload.banners)).key;
  //   }
  //   try {
  //     return await coin_event.save();
  //   } catch (error) {
  //     throw new InternalServerErrorException();
  //   }
  // }

  async delete(id: number): Promise<void> {
    await this.coinEventRepository.delete(id);
  }
}
