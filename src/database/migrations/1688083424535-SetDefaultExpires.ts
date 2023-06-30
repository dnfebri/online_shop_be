import { MigrationInterface, QueryRunner } from 'typeorm';

export class SetDefaultExpires1688083424535 implements MigrationInterface {
  name = 'SetDefaultExpires1688083424535';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` CHANGE \`expired_at\` \`expired_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`code\` \`code\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_flat\` \`fee_flat\` int UNSIGNED NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_percentage\` \`fee_percentage\` float UNSIGNED NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`min_amount\` \`min_amount\` int UNSIGNED NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`max_amount\` \`max_amount\` int UNSIGNED NOT NULL DEFAULT '100000'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`max_amount\` \`max_amount\` int NOT NULL DEFAULT '100000'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`min_amount\` \`min_amount\` int NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_percentage\` \`fee_percentage\` float NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_flat\` \`fee_flat\` int NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`code\` \`code\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` CHANGE \`expired_at\` \`expired_at\` datetime NOT NULL`,
    );
  }
}
