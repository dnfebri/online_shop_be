import { MigrationInterface, QueryRunner } from 'typeorm';

export class EditColumnPayment1690943746177 implements MigrationInterface {
  name = 'EditColumnPayment1690943746177';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`how_to_pay\` json NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` DROP COLUMN \`how_to_pay\``,
    );
  }
}
