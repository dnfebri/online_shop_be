import { Expose } from 'class-transformer';
import { User } from 'src/entities/user.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Address extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  receiver: string;

  @Column()
  phone: string;

  @Column('json', { nullable: true })
  destination: {
    address: string;
    direction: string;
    lat: string;
    lng: string;
    area_id: number;
    area_name: string;
    city_id: number;
    city_name: string;
    country_id: number;
    country_name: string;
    postcode: string;
    province_id: number;
    province_name: string;
    suburb_id: number;
    suburb_name: string;
  };

  @Column({
    default: false,
  })
  is_default: boolean;

  @ManyToOne(() => User, (user) => user.address, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  user: User;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
