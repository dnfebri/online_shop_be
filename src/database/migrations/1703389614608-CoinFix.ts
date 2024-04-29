import { MigrationInterface, QueryRunner } from 'typeorm';

export class CoinFix1703389614608 implements MigrationInterface {
  name = 'CoinFix1703389614608';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` DROP FOREIGN KEY \`FK_c58a364e3864c240c1dc50a6252\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_eb0c94c9bf9c23aa12c954b9aa3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` CHANGE \`coin_setting_id\` \`item_remaining\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` DROP COLUMN \`margin_level\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` DROP COLUMN \`is_checkout_calculation\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` DROP COLUMN \`is_referral_only\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reward_category\` ADD \`icon\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD \`file\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD \`coin_mutation_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD UNIQUE INDEX \`IDX_c566c0c303be3023b6316e8cd2\` (\`coin_mutation_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` ADD \`is_checkout_calculate\` tinyint NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` ADD \`is_active\` tinyint NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` ADD \`term_and_condition\` text NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` ADD \`is_user_only\` tinyint NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` ADD \`is_both\` tinyint NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` CHANGE \`item_remaining\` \`item_remaining\` int UNSIGNED NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`minimum_checkout\` \`minimum_checkout\` int UNSIGNED NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`type\` \`type\` enum ('checkout', 'bundling') NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_c566c0c303be3023b6316e8cd2\` ON \`coin_reedems\` (\`coin_mutation_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_eb0c94c9bf9c23aa12c954b9aa3\` FOREIGN KEY (\`coin_reward_id\`) REFERENCES \`coin_rewards\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_c566c0c303be3023b6316e8cd2c\` FOREIGN KEY (\`coin_mutation_id\`) REFERENCES \`coin_mutation\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_c566c0c303be3023b6316e8cd2c\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_eb0c94c9bf9c23aa12c954b9aa3\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_c566c0c303be3023b6316e8cd2\` ON \`coin_reedems\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`type\` \`type\` enum ('checkout') NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`minimum_checkout\` \`minimum_checkout\` int UNSIGNED NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` CHANGE \`item_remaining\` \`item_remaining\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` DROP COLUMN \`is_both\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` DROP COLUMN \`is_user_only\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` DROP COLUMN \`term_and_condition\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` DROP COLUMN \`is_active\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` DROP COLUMN \`is_checkout_calculate\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP INDEX \`IDX_c566c0c303be3023b6316e8cd2\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP COLUMN \`coin_mutation_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP COLUMN \`file\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reward_category\` DROP COLUMN \`icon\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` ADD \`is_referral_only\` tinyint NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` ADD \`is_checkout_calculation\` tinyint NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_settings\` ADD \`margin_level\` int NOT NULL DEFAULT '2'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` CHANGE \`item_remaining\` \`coin_setting_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_eb0c94c9bf9c23aa12c954b9aa3\` FOREIGN KEY (\`coin_reward_id\`) REFERENCES \`coin_rewards\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` ADD CONSTRAINT \`FK_c58a364e3864c240c1dc50a6252\` FOREIGN KEY (\`coin_setting_id\`) REFERENCES \`coin_settings\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
