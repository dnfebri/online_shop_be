import { HttpStatus, Injectable, Logger } from '@nestjs/common';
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
  private logger = new Logger(SettingService.name);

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

  async findByKey<T>(key: string): Promise<T> {
    const cacheKey = formatString(CACHE_KEY_SETTING.KEY, key);
    let data = await this.cacheService.get<T>(cacheKey);
    if (!data) {
      data = await this.settingRepository
        .findOneOrFail({
          where: {
            key,
          },
        })
        .then((setting) => setting.value as T)
        .catch((error) => {
          this.logger.error(error);
          throw new ErrorException(
            {
              key: 'keyNotFound',
            },
            HttpStatus.UNPROCESSABLE_ENTITY,
          );
        });
      await this.cacheService.set(cacheKey, data, 0);
    }
    return data;
  }

  async save(payload: SaveSettingDto): Promise<void> {
    const cacheKey = formatString(CACHE_KEY_SETTING.KEY, payload.key);
    const setting = await this.settingRepository.findOne({
      where: {
        key: payload.key,
      },
    });
    if (setting) {
      await this.settingRepository.update(
        {
          key: payload.key,
        },
        {
          value: payload.value,
        },
      );
    }
    await this.settingRepository.save(this.settingRepository.create(payload));
    await this.cacheService.remove(cacheKey);
  }
}
