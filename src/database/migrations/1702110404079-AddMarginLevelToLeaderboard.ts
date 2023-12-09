import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMarginLevelToLeaderboard1702110404079
  implements MigrationInterface
{
  name = 'AddMarginLevelToLeaderboard1702110404079';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`margin_level_comition\` int NOT NULL DEFAULT '20'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`margin_level_comition\``,
    );
  }
}
