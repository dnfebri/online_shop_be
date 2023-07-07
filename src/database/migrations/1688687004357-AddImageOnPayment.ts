import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddImageOnPayment1688687004357 implements MigrationInterface {
  name = 'AddImageOnPayment1688687004357';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`img\` varchar(255) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`payment\` DROP COLUMN \`img\``);
  }
}
