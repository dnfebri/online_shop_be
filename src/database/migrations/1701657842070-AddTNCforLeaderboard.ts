import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTNCforLeaderboard1701657842070 implements MigrationInterface {
  name = 'AddTNCforLeaderboard1701657842070';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`term_and_condition\` text NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`term_and_condition\``,
    );
  }
}
