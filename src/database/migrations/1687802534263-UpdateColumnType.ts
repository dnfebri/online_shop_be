import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateColumnType1687802534263 implements MigrationInterface {
  name = 'UpdateColumnType1687802534263';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`group\` enum ('wallet', 'va', 'banktransfer', 'cstore', 'ewallet', 'cod', 'paylater', 'qris') NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user\` CHANGE \`otp_counter\` \`otp_counter\` int NULL DEFAULT '1'`,
    );
    await queryRunner.query(
      `CREATE INDEX \`IDX_e282acb94d2e3aec10f480e4f6\` ON \`user\` (\`hash\`)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX \`IDX_e282acb94d2e3aec10f480e4f6\` ON \`user\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user\` CHANGE \`otp_counter\` \`otp_counter\` int NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`payment\` DROP COLUMN \`group\``);
  }
}
