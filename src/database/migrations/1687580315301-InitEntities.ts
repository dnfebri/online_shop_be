import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitEntities1687580315301 implements MigrationInterface {
  name = 'InitEntities1687580315301';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP COLUMN \`imgs\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD \`img\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD \`sku\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`sku\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP FOREIGN KEY \`FK_fb74ab8e4ee3d2c6e73c261d8e3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP FOREIGN KEY \`FK_b4a21d5bd902c38f79c019fbe99\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP FOREIGN KEY \`FK_a98e1fec3345fa233a229aaddb3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_e9674a6053adbaa1057848cddfa\``,
    );
    await queryRunner.query(`ALTER TABLE \`order\` DROP PRIMARY KEY`);
    await queryRunner.query(`ALTER TABLE \`order\` DROP COLUMN \`id\``);
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD \`id\` varchar(36) NOT NULL PRIMARY KEY`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` DROP FOREIGN KEY \`FK_199e32a02ddc0f47cd93181d8fd\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP FOREIGN KEY \`FK_ddce579c4f227f34c959fa6daf9\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP FOREIGN KEY \`FK_f091e86a234693a49084b4c2c86\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP FOREIGN KEY \`FK_05d6371b1cb3202d1ae180f16b6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP FOREIGN KEY \`FK_5b1000429c3647f4030faf5c6e6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP FOREIGN KEY \`FK_13c0b9b73e272c78393908bfe31\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` DROP FOREIGN KEY \`FK_35cd6c3fafec0bb5d072e24ea20\``,
    );
    await queryRunner.query(`ALTER TABLE \`user\` DROP PRIMARY KEY`);
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`id\``);
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`id\` varchar(36) NOT NULL PRIMARY KEY`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP FOREIGN KEY \`FK_a839db0fc7db17b170b8563cb08\``,
    );
    await queryRunner.query(`ALTER TABLE \`admin\` DROP PRIMARY KEY`);
    await queryRunner.query(`ALTER TABLE \`admin\` DROP COLUMN \`id\``);
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD \`id\` varchar(36) NOT NULL PRIMARY KEY`,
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
      `ALTER TABLE \`order\` ADD CONSTRAINT \`FK_199e32a02ddc0f47cd93181d8fd\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD CONSTRAINT \`FK_ddce579c4f227f34c959fa6daf9\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD CONSTRAINT \`FK_e9674a6053adbaa1057848cddfa\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD CONSTRAINT \`FK_f091e86a234693a49084b4c2c86\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD CONSTRAINT \`FK_05d6371b1cb3202d1ae180f16b6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD CONSTRAINT \`FK_5b1000429c3647f4030faf5c6e6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD CONSTRAINT \`FK_13c0b9b73e272c78393908bfe31\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` ADD CONSTRAINT \`FK_35cd6c3fafec0bb5d072e24ea20\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD CONSTRAINT \`FK_a839db0fc7db17b170b8563cb08\` FOREIGN KEY (\`admin_id\`) REFERENCES \`admin\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP FOREIGN KEY \`FK_a839db0fc7db17b170b8563cb08\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` DROP FOREIGN KEY \`FK_35cd6c3fafec0bb5d072e24ea20\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP FOREIGN KEY \`FK_13c0b9b73e272c78393908bfe31\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP FOREIGN KEY \`FK_5b1000429c3647f4030faf5c6e6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP FOREIGN KEY \`FK_05d6371b1cb3202d1ae180f16b6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP FOREIGN KEY \`FK_f091e86a234693a49084b4c2c86\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_e9674a6053adbaa1057848cddfa\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP FOREIGN KEY \`FK_ddce579c4f227f34c959fa6daf9\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` DROP FOREIGN KEY \`FK_199e32a02ddc0f47cd93181d8fd\``,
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
    await queryRunner.query(`ALTER TABLE \`admin\` DROP COLUMN \`id\``);
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD \`id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`admin\` ADD PRIMARY KEY (\`id\`)`);
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD CONSTRAINT \`FK_a839db0fc7db17b170b8563cb08\` FOREIGN KEY (\`admin_id\`) REFERENCES \`admin\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`id\``);
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`id\` varchar(36) NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`user\` ADD PRIMARY KEY (\`id\`)`);
    await queryRunner.query(
      `ALTER TABLE \`address\` ADD CONSTRAINT \`FK_35cd6c3fafec0bb5d072e24ea20\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD CONSTRAINT \`FK_13c0b9b73e272c78393908bfe31\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD CONSTRAINT \`FK_5b1000429c3647f4030faf5c6e6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD CONSTRAINT \`FK_05d6371b1cb3202d1ae180f16b6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD CONSTRAINT \`FK_f091e86a234693a49084b4c2c86\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD CONSTRAINT \`FK_ddce579c4f227f34c959fa6daf9\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD CONSTRAINT \`FK_199e32a02ddc0f47cd93181d8fd\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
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
      `ALTER TABLE \`order_log\` ADD CONSTRAINT \`FK_a98e1fec3345fa233a229aaddb3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD CONSTRAINT \`FK_b4a21d5bd902c38f79c019fbe99\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD CONSTRAINT \`FK_fb74ab8e4ee3d2c6e73c261d8e3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(`ALTER TABLE \`product\` DROP COLUMN \`sku\``);
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP COLUMN \`sku\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP COLUMN \`img\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD \`imgs\` json NULL`,
    );
  }
}
