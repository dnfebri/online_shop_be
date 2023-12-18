import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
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

  async findOne(
    condition: EntityCondition<CoinEvent>,
  ): Promise<NullableType<CoinEvent>> {
    return await this.coinEventRepository.findOne({ where: condition });
  }

  async create(payload: CreateCoinEventDTO): Promise<CoinEvent> {
    const coin_setting = await this.coinSettingService.findOne({
      id: payload.coin_setting_id,
    });
    if (!coin_setting) throw new BadRequestException();
    if (!payload.banners) {
      throw new ErrorException({ banner: 'Need minimum 1 banner' });
    }
    const banner = (await this.fileService.upload(payload.banners)).key;
    return await this.coinEventRepository.save(
      this.coinEventRepository.create({ ...payload, coin_setting, banner }),
    );
  }

  async update(id: number, payload: UpdateCoinEventDTO): Promise<CoinEvent> {
    const coin_setting = await this.coinSettingService.findOne({
      id: payload.coin_setting_id,
    });
    if (!coin_setting) throw new BadRequestException();

    const coin_event = await this.findOne({ id: id });
    if (!coin_event) throw new BadRequestException();

    coin_event.minimum_checkout = payload.minimum_checkout;
    coin_event.type = payload.type;
    coin_event.coin_level = payload.coin_level;
    coin_event.margin_level = payload.margin_level;
    coin_event.isReferralOnly = payload.isReferralOnly;
    coin_event.coin_setting = coin_setting;

    if (payload.banners) {
      coin_event.banner = (await this.fileService.upload(payload.banners)).key;
    }
    try {
      return await coin_event.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async delete(id: number): Promise<void> {
    await this.coinEventRepository.delete(id);
  }
}
