import { MigrationInterface, QueryRunner } from 'typeorm';

export class EditColumnOrder1689639448797 implements MigrationInterface {
  name = 'EditColumnOrder1689639448797';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP FOREIGN KEY \`FK_fb74ab8e4ee3d2c6e73c261d8e3\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_fb74ab8e4ee3d2c6e73c261d8e\` ON \`order_payment\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD \`order_id\` int NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD UNIQUE INDEX \`IDX_fb74ab8e4ee3d2c6e73c261d8e\` (\`order_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP FOREIGN KEY \`FK_b4a21d5bd902c38f79c019fbe99\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_b4a21d5bd902c38f79c019fbe9\` ON \`order_shipping\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`order_id\` int NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD UNIQUE INDEX \`IDX_b4a21d5bd902c38f79c019fbe9\` (\`order_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP FOREIGN KEY \`FK_a98e1fec3345fa233a229aaddb3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD \`order_id\` int NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_e9674a6053adbaa1057848cddfa\``,
    );
    await queryRunner.query(`ALTER TABLE \`order\` DROP PRIMARY KEY`);
    await queryRunner.query(`ALTER TABLE \`order\` DROP COLUMN \`id\``);
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD \`id\` int NOT NULL PRIMARY KEY AUTO_INCREMENT`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD \`order_id\` int NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_fb74ab8e4ee3d2c6e73c261d8e\` ON \`order_payment\` (\`order_id\`)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_b4a21d5bd902c38f79c019fbe9\` ON \`order_shipping\` (\`order_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD CONSTRAINT \`FK_fb74ab8e4ee3d2c6e73c261d8e3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD CONSTRAINT \`FK_b4a21d5bd902c38f79c019fbe99\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD CONSTRAINT \`FK_a98e1fec3345fa233a229aaddb3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD CONSTRAINT \`FK_e9674a6053adbaa1057848cddfa\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_e9674a6053adbaa1057848cddfa\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP FOREIGN KEY \`FK_a98e1fec3345fa233a229aaddb3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP FOREIGN KEY \`FK_b4a21d5bd902c38f79c019fbe99\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP FOREIGN KEY \`FK_fb74ab8e4ee3d2c6e73c261d8e3\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_b4a21d5bd902c38f79c019fbe9\` ON \`order_shipping\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_fb74ab8e4ee3d2c6e73c261d8e\` ON \`order_payment\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD \`order_id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`order\` DROP COLUMN \`id\``);
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD \`id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`order\` ADD PRIMARY KEY (\`id\`)`);
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD CONSTRAINT \`FK_e9674a6053adbaa1057848cddfa\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD \`order_id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD CONSTRAINT \`FK_a98e1fec3345fa233a229aaddb3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP INDEX \`IDX_b4a21d5bd902c38f79c019fbe9\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`order_id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_b4a21d5bd902c38f79c019fbe9\` ON \`order_shipping\` (\`order_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD CONSTRAINT \`FK_b4a21d5bd902c38f79c019fbe99\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP INDEX \`IDX_fb74ab8e4ee3d2c6e73c261d8e\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP COLUMN \`order_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD \`order_id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_fb74ab8e4ee3d2c6e73c261d8e\` ON \`order_payment\` (\`order_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD CONSTRAINT \`FK_fb74ab8e4ee3d2c6e73c261d8e3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
