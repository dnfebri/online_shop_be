import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity()
export class OrderShipping extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, nullable: true })
  waybill: string;

  @Column()
  receiver: string;

  @Column()
  phone: string;

  @Column({ type: 'json', nullable: true })
  courier: { cod: boolean; rate_id: number; use_insurance: boolean };

  @Column({ type: 'json', nullable: true })
  origin: {
    address: string;
    area_id: number;
    area_name: string;
    city_id: number;
    city_name: string;
    country_id: number;
    country_name: string;
    direction: string;
    lat: string;
    lng: string;
    postcode: string;
    province_id: number;
    province_name: string;
    suburb_id: number;
    suburb_name: string;
  };

  @Column({ type: 'json', nullable: true })
  destination: {
    address: string;
    area_id: number;
    area_name: string;
    city_id: number;
    city_name: string;
    country_id: number;
    country_name: string;
    direction: string;
    lat: string;
    lng: string;
    postcode: string;
    province_id: number;
    province_name: string;
    suburb_id: number;
    suburb_name: string;
  };

  @Column({ type: 'json', nullable: true })
  logs: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => Order, (order) => order.shipping, { nullable: false })
  @JoinColumn()
  order: Order;
}
