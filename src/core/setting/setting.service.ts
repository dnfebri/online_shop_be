import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Setting } from '../../entities/setting.entity';
import { DataSource, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { CacheService } from '../cache/cache.service';
import { SaveSettingDto } from './dto/save-setting.dto';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
import { updateLog } from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { Admin } from 'src/entities/admin.entity';
import {
  SETTING_EASYWA,
  SETTING_SHIPPER,
  SETTING_XENDIT,
} from 'src/shared/constants';

@Injectable()
export class SettingService {
  private logger = new Logger(SettingService.name);

  constructor(
    @InjectRepository(Setting)
    private settingRepository: Repository<Setting>,
    private cacheService: CacheService,
    private readonly datasource: DataSource,
  ) {}

  findOne(fields: EntityCondition<Setting>): Promise<NullableType<Setting>> {
    return this.settingRepository.findOne({
      where: fields,
    });
  }

  async findByKey<T>(key: string): Promise<T> {
    let data = await this.cacheService.get<T>(key);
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
          return undefined;
        });
      if (data) {
        await this.cacheService.set(key, data, 0);
      }
    }
    try {
      return JSON.parse(String(data) ?? {}) as T;
    } catch (error) {
      this.logger.error('Invalid data parse, maybe data blank');
      return undefined as T;
    }
  }

  async save(payload: SaveSettingDto, admin: Admin): Promise<void> {
    const setting = await this.settingRepository.findOne({
      where: {
        key: payload.key,
      },
    });
    await this.cacheService.remove(payload.key).then(async () => {
      const queryRunner = this.datasource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      try {
        if (setting) {
          let meta = {};
          const settingValue = JSON.parse(setting.value);
          const settingValuePayload = JSON.parse(payload.value);

          switch (payload.key) {
            case SETTING_EASYWA:
              meta = getDeepDiff(
                {
                  email: settingValue.email,
                  ['secret-key']: settingValue['secret-key'],
                },
                {
                  email: settingValuePayload.email,
                  ['secret-key']: settingValuePayload['secret-key'],
                },
              );

              break;

            case SETTING_XENDIT:
              meta = getDeepDiff(
                {
                  apiKey: settingValue.apiKey,
                  callbackToken: settingValue.callbackToken,
                },
                {
                  apiKey: settingValuePayload.apiKey,
                  callbackToken: settingValuePayload.callbackToken,
                },
              );
              break;

            case SETTING_SHIPPER:
              const apikeyDiff = getDeepDiff(
                {
                  ['x-api-key']: settingValue['x-api-key'],
                },
                {
                  ['x-api-key']: settingValuePayload['x-api-key'],
                },
              );

              const consignerDiff = getDeepDiff(
                {
                  company_name: settingValue.consigner.name,
                  phone_number: settingValue.consigner.phone_number,
                },
                {
                  company_name: settingValuePayload.consigner.name,
                  phone_number: settingValuePayload.consigner.phone_number,
                },
              );

              const originDiff = getDeepDiff(
                {
                  ...settingValue.origin,
                },
                { ...settingValuePayload.origin },
              );

              if (apikeyDiff) {
                Object.assign(meta, apikeyDiff);
              }

              if (consignerDiff) {
                Object.assign(meta, consignerDiff);
              }

              if (originDiff) {
                Object.assign(meta, originDiff);
              }

              break;

            default:
              await queryRunner.rollbackTransaction();
              break;
          }

          if (Object.values(meta).length <= 0) {
            await queryRunner.rollbackTransaction();
            return;
          }
          await queryRunner.manager.update(
            Setting,
            { key: payload.key },
            { value: payload.value },
          );

          await queryRunner.manager.insert(AdminActivity, {
            action: updateLog(ModuleName.SETTING, setting.key),
            action_type: ACTION_TYPE.UPDATE,
            meta,
            admin,
          });
        } else {
          const res = await queryRunner.manager.save(
            queryRunner.manager.create(Setting, {
              key: payload.key,
              value: payload.value,
            }),
          );

          await queryRunner.manager.insert(AdminActivity, {
            action: (ModuleName.SETTING, res.key),
            action_type: ACTION_TYPE.CREATE,
            admin,
          });
        }
        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw new InternalServerErrorException();
      } finally {
        await queryRunner.release();
      }
    });
  }
}
