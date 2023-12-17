import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  OneToOne,
  Column,
  ManyToOne,
} from 'typeorm';
import { Coin } from './coin.entity';
import { User } from './user.entity';

@Entity()
export class CoinMutation extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  reference: string;

  @Column({ type: 'int', default: 0, unsigned: true })
  amount: number;

  @Column({ type: 'int', default: 0, unsigned: true })
  before: number;

  @Column({ type: 'int', default: 0, unsigned: true })
  after: number;

  @Column({ nullable: true })
  description: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => User, (user) => user.coin_mutation, { nullable: false })
  user: User;

  @OneToOne(() => Coin, (coin) => coin.coin_mutation, {
    nullable: true,
  })
  coin: Coin;
}
