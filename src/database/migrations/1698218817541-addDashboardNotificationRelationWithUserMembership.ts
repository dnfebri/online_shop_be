import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDashboardNotificationRelationWithUserMembership1698218817541
  implements MigrationInterface
{
  name = 'AddDashboardNotificationRelationWithUserMembership1698218817541';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD \`membership_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` CHANGE \`link\` \`link\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_9370c9fe1283b4672c9c6c983ec\` FOREIGN KEY (\`membership_id\`) REFERENCES \`user_membership\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_9370c9fe1283b4672c9c6c983ec\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` CHANGE \`link\` \`link\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP COLUMN \`membership_id\``,
    );
  }
}
