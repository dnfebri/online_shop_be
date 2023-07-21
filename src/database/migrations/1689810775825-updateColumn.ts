import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateColumn1689810775825 implements MigrationInterface {
  name = 'UpdateColumn1689810775825';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD \`variant_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` CHANGE \`status\` \`status\` enum ('pending', 'paid', 'expired', 'refund') NOT NULL DEFAULT 'pending'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD CONSTRAINT \`FK_6312e502a3cc8068671253bdbaf\` FOREIGN KEY (\`variant_id\`) REFERENCES \`product_variant\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_6312e502a3cc8068671253bdbaf\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` CHANGE \`status\` \`status\` enum ('pending', 'paid', 'expired') NOT NULL DEFAULT 'pending'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP COLUMN \`variant_id\``,
    );
  }
}
