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
} from 'typeorm';
import * as bcrypt from 'bcryptjs';
import {
  AuditTrail,
  DeletedTrail,
  EntityHelper,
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

@Entity()
export class User extends EntityHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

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

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.NEW,
  })
  status: UserStatus;

  @Column({ type: 'int', default: 0, unsigned: true })
  balance: number;

  @Column({ unique: true })
  code: string;

  @Column({ nullable: true })
  referral_code: string;

  @Exclude({ toPlainOnly: true })
  public previousPassword: string;

  @AfterLoad()
  public loadPreviousPassword(): void {
    this.previousPassword = this.password;
  }

  @BeforeInsert()
  @BeforeUpdate()
  async setPassword() {
    if (this.previousPassword !== this.password && this.password) {
      const salt = await bcrypt.genSalt();
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  @Column({ default: AuthProvidersEnum.local })
  @Expose({ groups: ['me', 'admin'] })
  provider: string;

  @Index()
  @Column({ type: String, nullable: true })
  @Expose({ groups: ['me', 'admin'] })
  social_id: string | null;

  @Column({ type: String, nullable: true })
  @Index()
  @Exclude({ toPlainOnly: true })
  hash: string | null;

  @Column({ type: String, nullable: true })
  @Exclude({ toPlainOnly: true })
  otp_verification: string | null;

  @Column({ type: String, nullable: true })
  @Exclude({ toPlainOnly: true })
  otp_reset_password: string | null;

  @Column({ nullable: true })
  activated_at: Date;

  @OneToMany(() => Address, (address) => address.user)
  address: Address[];

  @OneToMany(() => Cart, (cart) => cart.user)
  cart: Cart[];

  @OneToMany(() => Order, (order) => order.user)
  order: Order[];

  @OneToMany(() => BalanceMutation, (balanceMutation) => balanceMutation.user)
  balance_mutation: BalanceMutation[];

  @OneToMany(() => Withdraw, (withdraw) => withdraw.user)
  withdraw: Withdraw[];

  @OneToOne(() => UserMembership, (membership) => membership.user)
  membership: UserMembership[];

  @OneToMany(() => Reward, (reward) => reward.user)
  reward: Reward[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Column(() => DeletedTrail, { prefix: false })
  deleted_trail: DeletedTrail;
}
