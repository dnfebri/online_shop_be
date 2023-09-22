import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRewardAndSeasionToWidgetTopAffiliate1695202591066
  implements MigrationInterface
{
  name = 'AddRewardAndSeasionToWidgetTopAffiliate1695202591066';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`season\` int NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`reward\` json NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`reward\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`season\``,
    );
  }
}
