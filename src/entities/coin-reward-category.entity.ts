import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Not,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { CoinRewards } from './coin-rewards.entity';
import slugify from 'slugify';

@Entity()
export class CoinRewardCategory extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ nullable: true })
  icon: string;

  @OneToMany(
    () => CoinRewards,
    (coinRewards) => coinRewards.coin_reward_category,
    { onDelete: 'CASCADE' },
  )
  coin_rewards: CoinRewards[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @BeforeInsert()
  @BeforeUpdate()
  private async _generateSlug() {
    const slug = slugify(this.name, { lower: true });

    let num = 2;
    let uniqueSlug = slug;

    // Check if slug is unique
    while (
      await CoinRewardCategory.findOne({
        where: { id: this.id ? Not(this.id) : this.id, slug: uniqueSlug },
      })
    ) {
      uniqueSlug = `${slug}-${num}`;
      num++;
    }

    this.slug = uniqueSlug;
  }
}
