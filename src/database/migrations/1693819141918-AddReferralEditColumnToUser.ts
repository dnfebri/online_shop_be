import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReferralEditColumnToUser1693819141918
  implements MigrationInterface
{
  name = 'AddReferralEditColumnToUser1693819141918';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`referral_edit\` tinyint NOT NULL DEFAULT 0`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user\` DROP COLUMN \`referral_edit\``,
    );
  }
}
