import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBannerToWidgetTopAffiliate1695349141183
  implements MigrationInterface
{
  name = 'AddBannerToWidgetTopAffiliate1695349141183';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`banner\` varchar(255) NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`banner\``,
    );
  }
}
