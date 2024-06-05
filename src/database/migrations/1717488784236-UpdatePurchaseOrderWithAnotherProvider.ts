import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdatePurchaseOrderWithAnotherProvider1717488784236
  implements MigrationInterface
{
  name = 'UpdatePurchaseOrderWithAnotherProvider1717488784236';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`provider\` \`provider\` enum ('xendit', 'balance', 'tokopedia', 'shopee', 'lazada') NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` CHANGE \`status\` \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled', 'cstore') NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` DROP FOREIGN KEY \`FK_199e32a02ddc0f47cd93181d8fd\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` CHANGE \`status\` \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled', 'cstore') NOT NULL DEFAULT 'new'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` CHANGE \`user_id\` \`user_id\` varchar(36) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD CONSTRAINT \`FK_199e32a02ddc0f47cd93181d8fd\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order\` DROP FOREIGN KEY \`FK_199e32a02ddc0f47cd93181d8fd\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` CHANGE \`user_id\` \`user_id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` CHANGE \`status\` \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL DEFAULT 'new'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD CONSTRAINT \`FK_199e32a02ddc0f47cd93181d8fd\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` CHANGE \`status\` \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`provider\` \`provider\` enum ('xendit', 'balance') NOT NULL`,
    );
  }
}
