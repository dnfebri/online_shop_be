import {
  Column,
  AfterLoad,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  BeforeInsert,
  BeforeUpdate,
  OneToMany,
  OneToOne,
  ManyToOne,
} from 'typeorm';
import {
  AuditTrail,
  DeletedTrail,
  EntityHelper,
  OTPEntity,
} from 'src/shared/utils/entity-helper';
import { AuthProvidersEnum } from 'src/enums/auth-providers.enum';
import { Exclude, Expose } from 'class-transformer';
import { Address } from 'src/entities/address.entity';
import { Cart } from './cart.entity';
import { Order } from './order.entity';
import { BalanceMutation } from './balance-mutation.entity';
import { Withdraw } from './withdraw.entity';
import { Reward } from './reward.entity';
import { UserStatus } from 'src/enums';
import { UserMembership } from './user-membership.entity';
import { make } from 'src/shared/utils/hash';
import { NewCustomer } from './new-customer.entity';
import { Coin } from './coin.entity';
import { CoinReedems } from './coin-reedem.entity';
import { CoinMutation } from './coin-mutation.entity';

@Entity()
export class User extends EntityHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.childrens)
  parent?: User;

  @OneToMany(() => User, (user) => user.parent)
  childrens: User[];

  @Column({ nullable: true })
  avatar?: string;

  @Index()
  @Column({ type: String })
  name: string;

  @Column({ type: String, unique: true })
  @Expose({ groups: ['me', 'admin'] })
  phone: string;

  @Column({ type: String, unique: true, nullable: true })
  @Expose({ groups: ['me', 'admin'] })
  email: string | null;

  @Column({ nullable: true })
  @Exclude({ toPlainOnly: true })
  password: string;

  @Column({ default: false })
  referral_edit: boolean;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.NEW,
  })
  status: UserStatus;

  @Column({ default: false })
  is_leader: boolean;

  @Column({ type: 'int', default: 0, unsigned: true })
  coin: number;

  @Column({ type: 'int', default: 0, unsigned: true })
  balance: number;

  @Column({ type: 'int', default: 0, unsigned: true })
  order_balance: number;

  @Expose({ groups: ['me', 'admin'] })
  @Column({ unique: true })
  referral_code: string;

  @Exclude({ toPlainOnly: true })
  public previousPassword: string;

  @AfterLoad()
  public loadPreviousPassword(): void {
    this.previousPassword = this.password;
  }

  @BeforeInsert()
  @BeforeUpdate()
  setPassword() {
    if (this.previousPassword !== this.password && this.password) {
      this.password = make(this.password);
    }
    if (!this.previousPassword) {
      this.previousPassword = this.password;
    }
  }

  @Column({ default: AuthProvidersEnum.local })
  @Expose({ groups: ['me', 'admin'] })
  provider: string;

  @Index()
  @Column({ type: String, nullable: true })
  @Expose({ groups: ['me', 'admin'] })
  social_id: string | null;

  @Column({ nullable: true })
  @Exclude({ toPlainOnly: true })
  @Index()
  hash: string;

  @Exclude({ toPlainOnly: true })
  @Column(() => OTPEntity, { prefix: false })
  otp: OTPEntity;

  @Column({ type: 'json', nullable: true })
  ip_address: string[];

  @Column({ nullable: true })
  activated_at: Date;

  @OneToMany(() => Address, (address) => address.user)
  address: Address[];

  @OneToMany(() => Cart, (cart) => cart.user)
  carts: Cart[];

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => BalanceMutation, (balanceMutation) => balanceMutation.user)
  balance_mutation: BalanceMutation[];

  @OneToMany(() => CoinMutation, (coinMutation) => coinMutation.user)
  coin_mutation: CoinMutation[];

  @OneToMany(() => Withdraw, (withdraw) => withdraw.user)
  withdraws: Withdraw[];

  @OneToOne(() => UserMembership, (membership) => membership.user)
  membership: UserMembership;

  @OneToMany(() => Reward, (reward) => reward.user)
  rewards: Reward[];

  @OneToMany(() => Coin, (coin) => coin.user)
  coins: Coin[];

  @OneToOne(() => NewCustomer, (newCustomer) => newCustomer.user)
  newCustomer: NewCustomer;

  @OneToMany(() => CoinReedems, (coinreedem) => coinreedem.user)
  coin_reedem: CoinReedems[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Column(() => DeletedTrail, { prefix: false })
  deleted_trail: DeletedTrail;
}
