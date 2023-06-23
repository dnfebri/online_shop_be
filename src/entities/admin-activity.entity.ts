import { Expose } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { EntityHelper } from 'src/shared/utils/entity-helper';
import { Admin } from './admin.entity';

@Entity()
export class AdminActivity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @Expose({ groups: ['admin'] })
  action: string;

  @Column('json')
  @Expose({ groups: ['admin'] })
  meta: object;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;

  @ManyToOne(() => Admin, (entity) => entity.activities, {
    onDelete: 'CASCADE',
    nullable: false,
    eager: false,
  })
  admin: Admin;
}
