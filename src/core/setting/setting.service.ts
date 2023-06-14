import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Setting } from './entities/setting.entity';
import { Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { formatString } from 'src/shared/utils/string';
import { CACHE_KEY_SETTING } from 'src/shared/constants';
import { CacheService } from '../cache/cache.service';
import { SaveSettingDto } from './dto/save-setting.dto';
import { ErrorException } from 'src/shared/exceptions/error.exception';

@Injectable()
export class SettingService {
  constructor(
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
    private cacheService: CacheService,
  ) {}

  findOne(fields: EntityCondition<Setting>): Promise<NullableType<Setting>> {
    return this.settingRepository.findOne({
      where: fields,
    });
  }

  async findByKey(key: string): Promise<Setting> {
    const cacheKey = formatString(CACHE_KEY_SETTING.KEY, key);
    let data = await this.cacheService.get<Setting>(cacheKey);
    if (!data) {
      const setting = await this.findOne({
        key,
      });
      if (!setting) {
        throw new ErrorException(
          {
            key: 'keyNotFound',
          },
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }
      data = setting;
      await this.cacheService.set(cacheKey, data, 0);
    }
    return data;
  }

  async save(payload: SaveSettingDto): Promise<void> {
    await this.settingRepository.save(this.settingRepository.create(payload));
    await this.cacheService.set(payload.key, payload.value);
  }
}
