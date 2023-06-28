import { MigrationInterface, QueryRunner } from 'typeorm';

export class EditColumnOrder1687946424284 implements MigrationInterface {
  name = 'EditColumnOrder1687946424284';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_log\` CHANGE \`status\` \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` CHANGE \`status\` \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL DEFAULT 'new'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order\` CHANGE \`status\` \`status\` enum ('new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL DEFAULT 'new'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` CHANGE \`status\` \`status\` enum ('new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL`,
    );
  }
}
