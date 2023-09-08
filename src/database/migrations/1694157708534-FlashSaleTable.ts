import { MigrationInterface, QueryRunner } from 'typeorm';

export class FlashSaleTable1694157708534 implements MigrationInterface {
  name = 'FlashSaleTable1694157708534';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`flash_sale\` (\`id\` int NOT NULL AUTO_INCREMENT, \`start\` datetime(6) NOT NULL, \`end\` datetime(6) NOT NULL, \`price\` int NOT NULL, \`discount\` int NOT NULL DEFAULT '0', \`margin_stock\` int NOT NULL, \`discount_price\` int NOT NULL, \`product_id\` int NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` varchar(255) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD \`flash_sale_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD CONSTRAINT \`FK_af6d18b8658d121f0ab54b2ba2f\` FOREIGN KEY (\`product_id\`) REFERENCES \`product\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD CONSTRAINT \`FK_5021848c193b7efa87d454c1f1e\` FOREIGN KEY (\`flash_sale_id\`) REFERENCES \`flash_sale\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP FOREIGN KEY \`FK_5021848c193b7efa87d454c1f1e\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP FOREIGN KEY \`FK_af6d18b8658d121f0ab54b2ba2f\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP COLUMN \`flash_sale_id\``,
    );
    await queryRunner.query(`DROP TABLE \`flash_sale\``);
  }
}
