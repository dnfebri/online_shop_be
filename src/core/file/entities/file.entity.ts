import {
  Column,
  Entity,
  AfterLoad,
  AfterInsert,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Allow } from 'class-validator';
import { EntityHelper } from 'src/shared/utils/entity-helper';
import appConfig from '../../../shared/config/app.config';
import { AppConfig } from 'src/shared/config/config.type';

@Entity({ name: 'file' })
export class FileEntity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Allow()
  @Column()
  path: string;

  @AfterLoad()
  @AfterInsert()
  updatePath() {
    if (this.path.indexOf('/') === 0) {
      this.path = (appConfig() as AppConfig).backendDomain + this.path;
    }
  }
}
