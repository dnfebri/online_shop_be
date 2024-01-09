import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRelationDNotificationWithCoinRedeem1704514462746
  implements MigrationInterface
{
  name = 'AddRelationDNotificationWithCoinRedeem1704514462746';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD \`redeem_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_27c5808edc2747cd8e20d4e6db0\` FOREIGN KEY (\`redeem_id\`) REFERENCES \`coin_reedems\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_27c5808edc2747cd8e20d4e6db0\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP COLUMN \`redeem_id\``,
    );
  }
}
