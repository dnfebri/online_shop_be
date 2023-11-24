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
  reference_id: string;

  @Column({ default: false })
  is_cod: boolean;

  @Column({ nullable: true })
  fee: number;

  @Column()
  is_insurance: boolean;

  @Column({ nullable: true })
  insurance_fee: number;

  @Column({ nullable: true })
  note: string;

  @Column('json', { nullable: true })
  consignee: {
    name: string;
    phone_number: string;
  };

  @Column('json', { nullable: true })
  consigner: {
    name: string;
    phone_number: string;
  };

  @Column('json', { nullable: true })
  origin: {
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

  @Column('json', { nullable: true })
  courier: {
    logistic_logo_url: string;
    logistic_name: string;
    rate_id: number;
    rate_name: string;
    rate_type: string;
    min_day: number;
    max_day: number;
  };

  @Column({ type: 'json', nullable: true })
  tracking_logs: object;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => Order, (order) => order.shipping, { nullable: false })
  @JoinColumn()
  order: Order;
}
