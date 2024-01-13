import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddItemCalculationCoinSetting1704684019140
  implements MigrationInterface
{
  name = 'AddItemCalculationCoinSetting1704684019140';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`minimum_item_calculation\` int UNSIGNED NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` ADD \`is_item_calculate\` tinyint NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`type\` \`type\` enum ('checkout', 'bundling', 'item') NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`type\` \`type\` enum ('checkout', 'bundling') NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` DROP COLUMN \`is_item_calculate\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`minimum_item_calculation\``,
    );
  }
}
