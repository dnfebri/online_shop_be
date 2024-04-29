import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNoteToOrderShipping1700713532556 implements MigrationInterface {
  name = 'AddNoteToOrderShipping1700713532556';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`note\` varchar(255) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`note\``,
    );
  }
}
