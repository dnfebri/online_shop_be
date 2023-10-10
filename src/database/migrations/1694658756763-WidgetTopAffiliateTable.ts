import { MigrationInterface, QueryRunner } from 'typeorm';

export class WidgetTopAffiliateTable1694658756763
  implements MigrationInterface
{
  name = 'WidgetTopAffiliateTable1694658756763';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`widget_top_affiliate\` (\`id\` int NOT NULL AUTO_INCREMENT, \`start\` datetime(6) NOT NULL, \`end\` datetime(6) NOT NULL, \`top_ten\` json NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` varchar(255) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`widget_top_affiliate\``);
  }
}
