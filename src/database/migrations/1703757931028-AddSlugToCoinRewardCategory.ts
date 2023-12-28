import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSlugToCoinRewardCategory1703757931028
  implements MigrationInterface
{
  name = 'AddSlugToCoinRewardCategory1703757931028';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_reward_category\` ADD \`slug\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reward_category\` ADD UNIQUE INDEX \`IDX_fbc02e43fc80983e65cc7b49ff\` (\`slug\`)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_reward_category\` DROP INDEX \`IDX_fbc02e43fc80983e65cc7b49ff\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reward_category\` DROP COLUMN \`slug\``,
    );
  }
}
