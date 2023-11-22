import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTypeToWithdraw1700561180593 implements MigrationInterface {
  name = 'AddTypeToWithdraw1700561180593';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD \`type\` enum ('bank', 'wallet') NOT NULL DEFAULT 'bank'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`withdraw\` DROP COLUMN \`type\``);
  }
}
