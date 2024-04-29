import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCoinTable1702708664081 implements MigrationInterface {
  name = 'CreateCoinTable1702708664081';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`coin_mutation\` (\`id\` int NOT NULL AUTO_INCREMENT, \`reference\` varchar(255) NOT NULL, \`amount\` int UNSIGNED NOT NULL DEFAULT '0', \`before\` int UNSIGNED NOT NULL DEFAULT '0', \`after\` int UNSIGNED NOT NULL DEFAULT '0', \`description\` varchar(255) NULL, \`user_id\` varchar(36) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_959f31a8868cbf4dab3893e7d8\` (\`reference\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin\` (\`id\` int NOT NULL AUTO_INCREMENT, \`amount\` int UNSIGNED NOT NULL, \`status\` enum ('new', 'pending', 'disburse', 'canceled') NOT NULL, \`level\` int NOT NULL, \`user_referral_id\` varchar(36) NOT NULL, \`user_id\` varchar(36) NOT NULL, \`coin_mutation_id\` int NULL, \`order_item_id\` int NULL, \`order_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`REL_9db9aeba890c43107ef9dc34c5\` (\`coin_mutation_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_event\` (\`id\` int NOT NULL AUTO_INCREMENT, \`minimum_checkout\` int UNSIGNED NOT NULL, \`banner\` varchar(255) NOT NULL, \`type\` enum ('checkout') NOT NULL, \`coin_level\` json NULL, \`margin_level\` int UNSIGNED NOT NULL, \`is_referral_only\` tinyint NOT NULL DEFAULT 0, \`coin_setting_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_settings\` (\`id\` int NOT NULL AUTO_INCREMENT, \`term_and_condition\` text NULL, \`margin_level\` int NOT NULL DEFAULT '2', \`is_checkout_calculation\` tinyint NOT NULL, \`is_bundling_calculate\` tinyint NOT NULL, \`is_referral_only\` tinyint NOT NULL, \`expired_at\` datetime(6) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_reward_category\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_rewards\` (\`id\` int NOT NULL AUTO_INCREMENT, \`thumbnail\` varchar(255) NOT NULL, \`banner\` varchar(255) NOT NULL, \`name\` varchar(255) NOT NULL, \`term_and_condition\` text NULL, \`minimum_coin\` int UNSIGNED NOT NULL, \`description\` text NULL, \`expired_at\` datetime(6) NULL, \`is_active\` tinyint NOT NULL DEFAULT 0, \`coin_setting_id\` int NULL, \`coin_reward_category_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_reedems\` (\`id\` int NOT NULL AUTO_INCREMENT, \`reedem_code\` varchar(255) NOT NULL, \`status\` enum ('pending', 'complete') NOT NULL, \`coin_reward_id\` int NULL, \`user_id\` varchar(36) NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`coin_level\` json NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`coin\` int UNSIGNED NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_mutation\` ADD CONSTRAINT \`FK_f39af5e392afdfc365f9d3812d5\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` ADD CONSTRAINT \`FK_b49751594294985422b81ec82de\` FOREIGN KEY (\`user_referral_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` ADD CONSTRAINT \`FK_39be4cee4f899b71f52ac90440f\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` ADD CONSTRAINT \`FK_9db9aeba890c43107ef9dc34c57\` FOREIGN KEY (\`coin_mutation_id\`) REFERENCES \`coin_mutation\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` ADD CONSTRAINT \`FK_23fba89ebb78e2838cc73ade972\` FOREIGN KEY (\`order_item_id\`) REFERENCES \`order_item\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` ADD CONSTRAINT \`FK_d4e13e273c01fc101cd5628429e\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` ADD CONSTRAINT \`FK_b45057d193e66c356b3a5c2f5c4\` FOREIGN KEY (\`coin_setting_id\`) REFERENCES \`coin_settings\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` ADD CONSTRAINT \`FK_c58a364e3864c240c1dc50a6252\` FOREIGN KEY (\`coin_setting_id\`) REFERENCES \`coin_settings\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` ADD CONSTRAINT \`FK_3f0698cc5c04fe7c6b05a63795a\` FOREIGN KEY (\`coin_reward_category_id\`) REFERENCES \`coin_reward_category\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_eb0c94c9bf9c23aa12c954b9aa3\` FOREIGN KEY (\`coin_reward_id\`) REFERENCES \`coin_rewards\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_8a1ad43b2384b8ce428f1048526\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_8a1ad43b2384b8ce428f1048526\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_eb0c94c9bf9c23aa12c954b9aa3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` DROP FOREIGN KEY \`FK_3f0698cc5c04fe7c6b05a63795a\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` DROP FOREIGN KEY \`FK_c58a364e3864c240c1dc50a6252\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` DROP FOREIGN KEY \`FK_b45057d193e66c356b3a5c2f5c4\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` DROP FOREIGN KEY \`FK_d4e13e273c01fc101cd5628429e\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` DROP FOREIGN KEY \`FK_23fba89ebb78e2838cc73ade972\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` DROP FOREIGN KEY \`FK_9db9aeba890c43107ef9dc34c57\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` DROP FOREIGN KEY \`FK_39be4cee4f899b71f52ac90440f\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin\` DROP FOREIGN KEY \`FK_b49751594294985422b81ec82de\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_mutation\` DROP FOREIGN KEY \`FK_f39af5e392afdfc365f9d3812d5\``,
    );
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`coin\``);
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`coin_level\``,
    );
    await queryRunner.query(`DROP TABLE \`coin_reedems\``);
    await queryRunner.query(`DROP TABLE \`coin_rewards\``);
    await queryRunner.query(`DROP TABLE \`coin_reward_category\``);
    await queryRunner.query(`DROP TABLE \`coin_settings\``);
    await queryRunner.query(`DROP TABLE \`coin_event\``);
    await queryRunner.query(
      `DROP INDEX \`REL_9db9aeba890c43107ef9dc34c5\` ON \`coin\``,
    );
    await queryRunner.query(`DROP TABLE \`coin\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_959f31a8868cbf4dab3893e7d8\` ON \`coin_mutation\``,
    );
    await queryRunner.query(`DROP TABLE \`coin_mutation\``);
  }
}
