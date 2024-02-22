import { MigrationInterface, QueryRunner } from 'typeorm';

export class AdminActiviy1708056131906 implements MigrationInterface {
  name = 'AdminActiviy1708056131906';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP FOREIGN KEY \`FK_a839db0fc7db17b170b8563cb08\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP COLUMN \`timestamp\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD \`action_type\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD \`created_by\` varchar(255) NULL DEFAULT 'System'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` CHANGE \`meta\` \`meta\` json NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD CONSTRAINT \`FK_a839db0fc7db17b170b8563cb08\` FOREIGN KEY (\`admin_id\`) REFERENCES \`admin\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP FOREIGN KEY \`FK_a839db0fc7db17b170b8563cb08\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` CHANGE \`meta\` \`meta\` json NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP COLUMN \`updated_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP COLUMN \`created_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP COLUMN \`action_type\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD \`timestamp\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD CONSTRAINT \`FK_a839db0fc7db17b170b8563cb08\` FOREIGN KEY (\`admin_id\`) REFERENCES \`admin\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
