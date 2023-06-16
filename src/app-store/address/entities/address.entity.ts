import { User } from 'src/app-store/user/entities/user.entity';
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

  @Column('json', { nullable: true })
  destination: {
    address: string;
    direction: string;
    lat: string;
    lng: string;
    area_id: string;
    area_name: string;
    city_id: string;
    city_name: string;
    country_id: string;
    country_name: string;
    postcode: string;
    province_id: string;
    province_name: string;
    suburb_id: string;
    suburb_name: string;
  };

  @Column({
    default: false,
  })
  is_default: boolean;

  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @ManyToOne(() => User, (user) => user.address, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  user: User;
}
