import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeColumnPayment1687700160018 implements MigrationInterface {
  name = 'ChangeColumnPayment1687700160018';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`payment\` DROP COLUMN \`provider\``);
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`provider\` enum ('xendit') NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`payment\` DROP COLUMN \`provider\``);
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`provider\` varchar(255) NOT NULL`,
    );
  }
}
