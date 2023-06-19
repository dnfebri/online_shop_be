import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { OrderStatus } from 'src/app-store/order/status.enum';
import { Order } from './order.entity';

@Entity()
export class OrderLog extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: OrderStatus })
  status: OrderStatus;

  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @ManyToOne(() => Order, (order) => order.orderLog)
  order: Order;
}
