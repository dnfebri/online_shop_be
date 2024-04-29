import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1709203283003 implements MigrationInterface {
  name = 'Init1709203283003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`admin_role\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`permissions\` text NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`admin\` (\`id\` varchar(36) NOT NULL, \`avatar\` varchar(255) NULL, \`name\` varchar(255) NOT NULL, \`email\` varchar(255) NOT NULL, \`password\` varchar(255) NOT NULL, \`role_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, \`deleted_at\` datetime(6) NULL, \`deleted_by\` varchar(255) NULL, UNIQUE INDEX \`IDX_de87485f6489f5d0995f584195\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`admin_activity\` (\`id\` int NOT NULL AUTO_INCREMENT, \`action\` varchar(255) NOT NULL, \`action_type\` varchar(255) NOT NULL, \`meta\` json NULL, \`admin_id\` varchar(36) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`payment\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`provider\` enum ('xendit', 'balance') NOT NULL, \`group\` enum ('wallet', 'va', 'banktransfer', 'cstore', 'ewallet', 'cod', 'paylater', 'qris') NOT NULL, \`img\` varchar(255) NULL, \`code\` varchar(255) NOT NULL, \`fee_flat\` int UNSIGNED NOT NULL, \`fee_percentage\` float UNSIGNED NOT NULL, \`min_amount\` int UNSIGNED NOT NULL DEFAULT '0', \`max_amount\` int UNSIGNED NOT NULL DEFAULT '100000', \`how_to_pay\` json NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_a8816ab86cdecd6cc7f576ff82\` (\`code\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`order_payment\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`provider\` varchar(255) NOT NULL, \`code\` varchar(255) NOT NULL, \`fee\` int UNSIGNED NOT NULL, \`status\` enum ('pending', 'paid', 'expired', 'refund') NOT NULL DEFAULT 'pending', \`expired_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, \`action\` json NULL, \`callback\` json NULL, \`order_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`REL_fb74ab8e4ee3d2c6e73c261d8e\` (\`order_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`order_shipping\` (\`id\` int NOT NULL AUTO_INCREMENT, \`reference_id\` varchar(255) NULL, \`is_cod\` tinyint NOT NULL DEFAULT 0, \`fee\` int NULL, \`is_insurance\` tinyint NOT NULL, \`insurance_fee\` int NULL, \`note\` varchar(255) NULL, \`consignee\` json NULL, \`consigner\` json NULL, \`origin\` json NULL, \`destination\` json NULL, \`courier\` json NULL, \`tracking_logs\` json NULL, \`order_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_6b94aff22906584ec324c37c01\` (\`reference_id\`), UNIQUE INDEX \`REL_b4a21d5bd902c38f79c019fbe9\` (\`order_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`order_log\` (\`id\` int NOT NULL AUTO_INCREMENT, \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL, \`description\` text NULL, \`order_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`user_membership\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nik\` varchar(255) NOT NULL, \`ktp\` varchar(255) NULL, \`bank_name\` varchar(255) NOT NULL, \`owner\` varchar(255) NOT NULL, \`account_number\` varchar(255) NOT NULL, \`passbook\` varchar(255) NULL, \`status\` enum ('review', 'active', 'rejected', 'inactive') NOT NULL, \`note\` varchar(255) NULL, \`user_id\` varchar(36) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_dc1a14d196b57dcfe0849419eb\` (\`nik\`), UNIQUE INDEX \`IDX_409bd6a8ccb8e023d60e64a3ef\` (\`account_number\`), UNIQUE INDEX \`REL_13c0b9b73e272c78393908bfe3\` (\`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`reward\` (\`id\` int NOT NULL AUTO_INCREMENT, \`level\` int NOT NULL, \`amount\` int UNSIGNED NOT NULL, \`status\` enum ('new', 'pending', 'disburse', 'canceled') NOT NULL, \`user_referral_id\` varchar(36) NOT NULL, \`user_id\` varchar(36) NOT NULL, \`order_item_id\` int NOT NULL, \`balance_mutation_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`REL_e388971ee7286854c382ad9902\` (\`balance_mutation_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`balance_mutation\` (\`id\` int NOT NULL AUTO_INCREMENT, \`reference\` varchar(255) NOT NULL, \`type\` enum ('credit', 'debit') NOT NULL, \`name\` enum ('komisi', 'saldo belanja') NOT NULL DEFAULT 'komisi', \`amount\` int UNSIGNED NOT NULL DEFAULT '0', \`before\` int UNSIGNED NOT NULL DEFAULT '0', \`after\` int UNSIGNED NOT NULL DEFAULT '0', \`description\` varchar(255) NULL, \`user_id\` varchar(36) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_dbe321fbfebb63021b92a31dbc\` (\`reference\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`withdraw\` (\`id\` int NOT NULL AUTO_INCREMENT, \`status\` enum ('pending', 'completed') NOT NULL, \`amount\` int NOT NULL, \`type\` enum ('bank', 'wallet') NOT NULL DEFAULT 'bank', \`file\` varchar(255) NULL, \`user_id\` varchar(36) NOT NULL, \`balance_mutation_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`REL_8412298758b6d05db35fab3cd1\` (\`balance_mutation_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_reward_category\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`slug\` varchar(255) NOT NULL, \`icon\` varchar(255) NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_fbc02e43fc80983e65cc7b49ff\` (\`slug\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_rewards\` (\`id\` int NOT NULL AUTO_INCREMENT, \`thumbnail\` varchar(255) NOT NULL, \`banner\` varchar(255) NOT NULL, \`name\` varchar(255) NOT NULL, \`term_and_condition\` text NULL, \`minimum_coin\` int UNSIGNED NOT NULL, \`item_remaining\` int UNSIGNED NOT NULL, \`description\` text NULL, \`expired_at\` datetime(6) NULL, \`is_active\` tinyint NOT NULL DEFAULT 0, \`coin_reward_category_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin\` (\`id\` int NOT NULL AUTO_INCREMENT, \`amount\` int UNSIGNED NOT NULL, \`status\` enum ('new', 'pending', 'disburse', 'canceled') NOT NULL, \`level\` int NOT NULL, \`user_referral_id\` varchar(36) NOT NULL, \`user_id\` varchar(36) NOT NULL, \`coin_mutation_id\` int NULL, \`order_item_id\` int NULL, \`order_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`REL_9db9aeba890c43107ef9dc34c5\` (\`coin_mutation_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_mutation\` (\`id\` int NOT NULL AUTO_INCREMENT, \`reference\` varchar(255) NOT NULL, \`amount\` int UNSIGNED NOT NULL DEFAULT '0', \`before\` int UNSIGNED NOT NULL DEFAULT '0', \`after\` int UNSIGNED NOT NULL DEFAULT '0', \`description\` varchar(255) NULL, \`user_id\` varchar(36) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_959f31a8868cbf4dab3893e7d8\` (\`reference\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_reedems\` (\`id\` int NOT NULL AUTO_INCREMENT, \`reedem_code\` varchar(255) NOT NULL, \`status\` enum ('pending', 'process', 'completed') NOT NULL, \`file\` varchar(255) NULL, \`coin_reward_id\` int NULL, \`user_id\` varchar(36) NULL, \`coin_mutation_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`REL_c566c0c303be3023b6316e8cd2\` (\`coin_mutation_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`dashboard_notification\` (\`id\` int NOT NULL AUTO_INCREMENT, \`is_read\` tinyint NOT NULL, \`type\` varchar(255) NOT NULL, \`status\` varchar(255) NOT NULL, \`order_id\` int NULL, \`membership_id\` int NULL, \`withdraw_id\` int NULL, \`redeem_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`order\` (\`id\` int NOT NULL AUTO_INCREMENT, \`invoice\` varchar(255) NOT NULL, \`payment_fee\` int UNSIGNED NOT NULL, \`shipping_fee\` int UNSIGNED NOT NULL, \`amount\` int UNSIGNED NOT NULL, \`total_amount\` int UNSIGNED NOT NULL, \`status\` enum ('pending', 'new', 'prepare', 'shipping', 'recieved', 'complaint', 'completed', 'canceled') NOT NULL DEFAULT 'new', \`user_id\` varchar(36) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_c88b8784ff22c5ebed06f20252\` (\`invoice\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`order_item\` (\`id\` int NOT NULL AUTO_INCREMENT, \`img\` varchar(255) NOT NULL, \`name\` varchar(255) NOT NULL, \`price\` int UNSIGNED NOT NULL, \`qty\` int UNSIGNED NOT NULL, \`amount\` int UNSIGNED NOT NULL, \`note\` varchar(255) NULL, \`height\` int NOT NULL, \`length\` int NOT NULL, \`weight\` int NOT NULL, \`width\` int NOT NULL, \`reward\` json NULL, \`order_id\` int NOT NULL, \`product_id\` int NULL, \`variant_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`product_variant\` (\`id\` int NOT NULL AUTO_INCREMENT, \`img\` varchar(255) NULL, \`sku\` varchar(255) NULL, \`name\` varchar(255) NOT NULL, \`stock\` int UNSIGNED NOT NULL, \`price\` int UNSIGNED NOT NULL, \`weight\` int UNSIGNED NOT NULL, \`height\` int UNSIGNED NOT NULL, \`length\` int UNSIGNED NOT NULL, \`width\` int UNSIGNED NOT NULL, \`reward\` json NULL, \`product_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`sub_sub_category\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`sub_category_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`sub_category\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`category_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`category\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`flash_sale\` (\`id\` int NOT NULL AUTO_INCREMENT, \`start\` datetime(6) NOT NULL, \`end\` datetime(6) NOT NULL, \`price\` int NOT NULL, \`discount_flat\` int NULL, \`discount_percent\` int NULL, \`margin_stock\` int NOT NULL, \`discount_price\` int NOT NULL, \`product_id\` int NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`brand\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`product\` (\`id\` int NOT NULL AUTO_INCREMENT, \`imgs\` json NULL, \`slug\` varchar(255) NOT NULL, \`sku\` varchar(255) NULL, \`name\` varchar(255) NOT NULL, \`stock\` int UNSIGNED NOT NULL, \`price\` int UNSIGNED NOT NULL, \`meta_title\` text NULL, \`description\` text NOT NULL, \`heading_sub_description\` text NULL, \`sub_description\` text NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, \`weight\` int UNSIGNED NOT NULL, \`height\` int UNSIGNED NOT NULL, \`length\` int UNSIGNED NOT NULL, \`width\` int UNSIGNED NOT NULL, \`reward\` json NULL, \`coin_level\` json NULL, \`minimum_item_calculation\` int UNSIGNED NULL, \`bundling\` json NULL, \`category_id\` int NOT NULL, \`sub_category_id\` int NOT NULL, \`sub_sub_category_id\` int NOT NULL, \`brand_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_8cfaf4a1e80806d58e3dbe6922\` (\`slug\`), UNIQUE INDEX \`unique contraint\` (\`slug\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`cart\` (\`id\` int NOT NULL AUTO_INCREMENT, \`qty\` int UNSIGNED NOT NULL, \`note\` varchar(255) NULL, \`is_checked\` tinyint NOT NULL DEFAULT 1, \`user_id\` varchar(36) NOT NULL, \`product_id\` int NOT NULL, \`flash_sale_id\` int NULL, \`variant_id\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`new_customer\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` varchar(36) NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`REL_94c02ba7c8c5b7d25714e7e50b\` (\`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`user\` (\`id\` varchar(36) NOT NULL, \`avatar\` varchar(255) NULL, \`name\` varchar(255) NOT NULL, \`phone\` varchar(255) NOT NULL, \`email\` varchar(255) NULL, \`password\` varchar(255) NULL, \`referral_edit\` tinyint NOT NULL DEFAULT 0, \`status\` enum ('new', 'active', 'inactive') NOT NULL DEFAULT 'new', \`is_leader\` tinyint NOT NULL DEFAULT 0, \`coin\` int UNSIGNED NOT NULL DEFAULT '0', \`balance\` int UNSIGNED NOT NULL DEFAULT '0', \`order_balance\` int UNSIGNED NOT NULL DEFAULT '0', \`referral_code\` varchar(255) NOT NULL, \`provider\` varchar(255) NOT NULL DEFAULT 'local', \`social_id\` varchar(255) NULL, \`hash\` varchar(255) NULL, \`ip_address\` json NULL, \`activated_at\` datetime NULL, \`parent_id\` varchar(36) NULL, \`otp_secret\` varchar(255) NULL, \`otp_counter\` int NULL DEFAULT '1', \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, \`deleted_at\` datetime(6) NULL, \`deleted_by\` varchar(255) NULL, INDEX \`IDX_065d4d8f3b5adb4a08841eae3c\` (\`name\`), INDEX \`IDX_0cd76a8cdee62eeff31d384b73\` (\`social_id\`), INDEX \`IDX_e282acb94d2e3aec10f480e4f6\` (\`hash\`), UNIQUE INDEX \`IDX_8e1f623798118e629b46a9e629\` (\`phone\`), UNIQUE INDEX \`IDX_e12875dfb3b1d92d7d7c5377e2\` (\`email\`), UNIQUE INDEX \`IDX_b3a2ab3d9733917ef876376be3\` (\`referral_code\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`address\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`receiver\` varchar(255) NOT NULL, \`phone\` varchar(255) NOT NULL, \`destination\` json NULL, \`is_default\` tinyint NOT NULL DEFAULT 0, \`user_id\` varchar(36) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`admin_log\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`role\` varchar(255) NOT NULL, \`action\` varchar(255) NOT NULL, \`old\` json NULL, \`new\` json NULL, \`action_type\` varchar(255) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_settings\` (\`id\` int NOT NULL AUTO_INCREMENT, \`term_and_condition\` text NULL, \`is_checkout_calculate\` tinyint NOT NULL, \`is_bundling_calculate\` tinyint NOT NULL, \`is_item_calculate\` tinyint NOT NULL, \`is_active\` tinyint NOT NULL DEFAULT 0, \`expired_at\` datetime(6) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`coin_event\` (\`id\` int NOT NULL AUTO_INCREMENT, \`minimum_checkout\` int UNSIGNED NOT NULL DEFAULT '0', \`banner\` varchar(255) NULL, \`term_and_condition\` text NULL, \`type\` enum ('checkout', 'bundling', 'item') NOT NULL, \`coin_level\` json NULL, \`margin_level\` int UNSIGNED NOT NULL, \`is_referral_only\` tinyint NOT NULL DEFAULT 0, \`is_user_only\` tinyint NOT NULL DEFAULT 0, \`is_both\` tinyint NOT NULL DEFAULT 0, \`coin_setting_id\` int NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`file\` (\`id\` int NOT NULL AUTO_INCREMENT, \`path\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`expedition\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`provider\` varchar(255) NOT NULL, \`code\` varchar(255) NOT NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`notification_template\` (\`id\` int NOT NULL AUTO_INCREMENT, \`key\` varchar(255) NOT NULL, \`template\` text NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_fffe693f6dd5d87a447f04b903\` (\`key\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`setting\` (\`id\` int NOT NULL AUTO_INCREMENT, \`key\` varchar(255) NOT NULL, \`value\` longtext NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, UNIQUE INDEX \`IDX_1c4c95d773004250c157a744d6\` (\`key\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`slider_banner\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`img\` varchar(255) NOT NULL, \`link\` varchar(255) NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`update_features\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`start\` datetime(6) NOT NULL, \`end\` datetime(6) NOT NULL, \`messages\` text NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`widget_top_affiliate\` (\`id\` int NOT NULL AUTO_INCREMENT, \`banner\` varchar(255) NOT NULL, \`term_and_condition\` text NULL, \`season\` int NOT NULL, \`margin_level_comition\` int NOT NULL DEFAULT '20', \`reward\` json NOT NULL, \`start\` datetime(6) NOT NULL, \`end\` datetime(6) NOT NULL, \`top_ten\` json NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` timestamp NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD CONSTRAINT \`FK_fd32421f2d93414e46a8fcfd86b\` FOREIGN KEY (\`role_id\`) REFERENCES \`admin_role\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` ADD CONSTRAINT \`FK_a839db0fc7db17b170b8563cb08\` FOREIGN KEY (\`admin_id\`) REFERENCES \`admin\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD CONSTRAINT \`FK_fb74ab8e4ee3d2c6e73c261d8e3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD CONSTRAINT \`FK_9e64070c55b435d893e9bad1b9f\` FOREIGN KEY (\`code\`) REFERENCES \`payment\`(\`code\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD CONSTRAINT \`FK_b4a21d5bd902c38f79c019fbe99\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD CONSTRAINT \`FK_a98e1fec3345fa233a229aaddb3\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD CONSTRAINT \`FK_13c0b9b73e272c78393908bfe31\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD CONSTRAINT \`FK_fe462b1eeefec7ea85e4c3e76ef\` FOREIGN KEY (\`user_referral_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD CONSTRAINT \`FK_ddce579c4f227f34c959fa6daf9\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD CONSTRAINT \`FK_f63b17e9ec277e7833ba4f887b8\` FOREIGN KEY (\`order_item_id\`) REFERENCES \`order_item\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD CONSTRAINT \`FK_e388971ee7286854c382ad9902b\` FOREIGN KEY (\`balance_mutation_id\`) REFERENCES \`balance_mutation\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD CONSTRAINT \`FK_5b1000429c3647f4030faf5c6e6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD CONSTRAINT \`FK_05d6371b1cb3202d1ae180f16b6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD CONSTRAINT \`FK_8412298758b6d05db35fab3cd10\` FOREIGN KEY (\`balance_mutation_id\`) REFERENCES \`balance_mutation\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_rewards\` ADD CONSTRAINT \`FK_3f0698cc5c04fe7c6b05a63795a\` FOREIGN KEY (\`coin_reward_category_id\`) REFERENCES \`coin_reward_category\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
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
      `ALTER TABLE \`coin_mutation\` ADD CONSTRAINT \`FK_f39af5e392afdfc365f9d3812d5\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_eb0c94c9bf9c23aa12c954b9aa3\` FOREIGN KEY (\`coin_reward_id\`) REFERENCES \`coin_rewards\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_8a1ad43b2384b8ce428f1048526\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` ADD CONSTRAINT \`FK_c566c0c303be3023b6316e8cd2c\` FOREIGN KEY (\`coin_mutation_id\`) REFERENCES \`coin_mutation\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_2815bed0f4dfa7ebdc4815fc151\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_9370c9fe1283b4672c9c6c983ec\` FOREIGN KEY (\`membership_id\`) REFERENCES \`user_membership\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_a557a89b8c4977b07626b13f9a7\` FOREIGN KEY (\`withdraw_id\`) REFERENCES \`withdraw\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_27c5808edc2747cd8e20d4e6db0\` FOREIGN KEY (\`redeem_id\`) REFERENCES \`coin_reedems\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD CONSTRAINT \`FK_199e32a02ddc0f47cd93181d8fd\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD CONSTRAINT \`FK_e9674a6053adbaa1057848cddfa\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD CONSTRAINT \`FK_5e17c017aa3f5164cb2da5b1c6b\` FOREIGN KEY (\`product_id\`) REFERENCES \`product\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD CONSTRAINT \`FK_6312e502a3cc8068671253bdbaf\` FOREIGN KEY (\`variant_id\`) REFERENCES \`product_variant\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD CONSTRAINT \`FK_ca67dd080aac5ecf99609960cd2\` FOREIGN KEY (\`product_id\`) REFERENCES \`product\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` ADD CONSTRAINT \`FK_1c79fc4e8d97771b4b6f9b7bf2b\` FOREIGN KEY (\`sub_category_id\`) REFERENCES \`sub_category\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` ADD CONSTRAINT \`FK_4ec8c495300259f2322760a39fa\` FOREIGN KEY (\`category_id\`) REFERENCES \`category\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD CONSTRAINT \`FK_af6d18b8658d121f0ab54b2ba2f\` FOREIGN KEY (\`product_id\`) REFERENCES \`product\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD CONSTRAINT \`FK_0dce9bc93c2d2c399982d04bef1\` FOREIGN KEY (\`category_id\`) REFERENCES \`category\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD CONSTRAINT \`FK_bb5914af2b6f5d4e13115cdc07b\` FOREIGN KEY (\`sub_category_id\`) REFERENCES \`sub_category\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD CONSTRAINT \`FK_ce7d4629d50e5aceb9a46e5393a\` FOREIGN KEY (\`sub_sub_category_id\`) REFERENCES \`sub_sub_category\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD CONSTRAINT \`FK_2eb5ce4324613b4b457c364f4a2\` FOREIGN KEY (\`brand_id\`) REFERENCES \`brand\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD CONSTRAINT \`FK_f091e86a234693a49084b4c2c86\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD CONSTRAINT \`FK_dccd1ec2d6f5644a69adf163bc1\` FOREIGN KEY (\`product_id\`) REFERENCES \`product\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD CONSTRAINT \`FK_5021848c193b7efa87d454c1f1e\` FOREIGN KEY (\`flash_sale_id\`) REFERENCES \`flash_sale\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` ADD CONSTRAINT \`FK_874daeacb720af61a290acdce0f\` FOREIGN KEY (\`variant_id\`) REFERENCES \`product_variant\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD CONSTRAINT \`FK_94c02ba7c8c5b7d25714e7e50b6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD CONSTRAINT \`FK_acb096eef4d8b5acdd7acbb5c84\` FOREIGN KEY (\`parent_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` ADD CONSTRAINT \`FK_35cd6c3fafec0bb5d072e24ea20\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` ADD CONSTRAINT \`FK_b45057d193e66c356b3a5c2f5c4\` FOREIGN KEY (\`coin_setting_id\`) REFERENCES \`coin_settings\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` DROP FOREIGN KEY \`FK_b45057d193e66c356b3a5c2f5c4\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` DROP FOREIGN KEY \`FK_35cd6c3fafec0bb5d072e24ea20\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user\` DROP FOREIGN KEY \`FK_acb096eef4d8b5acdd7acbb5c84\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP FOREIGN KEY \`FK_94c02ba7c8c5b7d25714e7e50b6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP FOREIGN KEY \`FK_874daeacb720af61a290acdce0f\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP FOREIGN KEY \`FK_5021848c193b7efa87d454c1f1e\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP FOREIGN KEY \`FK_dccd1ec2d6f5644a69adf163bc1\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`cart\` DROP FOREIGN KEY \`FK_f091e86a234693a49084b4c2c86\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP FOREIGN KEY \`FK_2eb5ce4324613b4b457c364f4a2\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP FOREIGN KEY \`FK_ce7d4629d50e5aceb9a46e5393a\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP FOREIGN KEY \`FK_bb5914af2b6f5d4e13115cdc07b\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP FOREIGN KEY \`FK_0dce9bc93c2d2c399982d04bef1\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP FOREIGN KEY \`FK_af6d18b8658d121f0ab54b2ba2f\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` DROP FOREIGN KEY \`FK_4ec8c495300259f2322760a39fa\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` DROP FOREIGN KEY \`FK_1c79fc4e8d97771b4b6f9b7bf2b\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP FOREIGN KEY \`FK_ca67dd080aac5ecf99609960cd2\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_6312e502a3cc8068671253bdbaf\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_5e17c017aa3f5164cb2da5b1c6b\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP FOREIGN KEY \`FK_e9674a6053adbaa1057848cddfa\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order\` DROP FOREIGN KEY \`FK_199e32a02ddc0f47cd93181d8fd\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_27c5808edc2747cd8e20d4e6db0\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_a557a89b8c4977b07626b13f9a7\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_9370c9fe1283b4672c9c6c983ec\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_2815bed0f4dfa7ebdc4815fc151\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_c566c0c303be3023b6316e8cd2c\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_8a1ad43b2384b8ce428f1048526\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` DROP FOREIGN KEY \`FK_eb0c94c9bf9c23aa12c954b9aa3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`coin_mutation\` DROP FOREIGN KEY \`FK_f39af5e392afdfc365f9d3812d5\``,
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
      `ALTER TABLE \`coin_rewards\` DROP FOREIGN KEY \`FK_3f0698cc5c04fe7c6b05a63795a\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP FOREIGN KEY \`FK_8412298758b6d05db35fab3cd10\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP FOREIGN KEY \`FK_05d6371b1cb3202d1ae180f16b6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP FOREIGN KEY \`FK_5b1000429c3647f4030faf5c6e6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP FOREIGN KEY \`FK_e388971ee7286854c382ad9902b\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP FOREIGN KEY \`FK_f63b17e9ec277e7833ba4f887b8\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP FOREIGN KEY \`FK_ddce579c4f227f34c959fa6daf9\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP FOREIGN KEY \`FK_fe462b1eeefec7ea85e4c3e76ef\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP FOREIGN KEY \`FK_13c0b9b73e272c78393908bfe31\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP FOREIGN KEY \`FK_a98e1fec3345fa233a229aaddb3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP FOREIGN KEY \`FK_b4a21d5bd902c38f79c019fbe99\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP FOREIGN KEY \`FK_9e64070c55b435d893e9bad1b9f\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP FOREIGN KEY \`FK_fb74ab8e4ee3d2c6e73c261d8e3\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_activity\` DROP FOREIGN KEY \`FK_a839db0fc7db17b170b8563cb08\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin\` DROP FOREIGN KEY \`FK_fd32421f2d93414e46a8fcfd86b\``,
    );
    await queryRunner.query(`DROP TABLE \`widget_top_affiliate\``);
    await queryRunner.query(`DROP TABLE \`update_features\``);
    await queryRunner.query(`DROP TABLE \`slider_banner\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_1c4c95d773004250c157a744d6\` ON \`setting\``,
    );
    await queryRunner.query(`DROP TABLE \`setting\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_fffe693f6dd5d87a447f04b903\` ON \`notification_template\``,
    );
    await queryRunner.query(`DROP TABLE \`notification_template\``);
    await queryRunner.query(`DROP TABLE \`expedition\``);
    await queryRunner.query(`DROP TABLE \`file\``);
    await queryRunner.query(`DROP TABLE \`coin_event\``);
    await queryRunner.query(`DROP TABLE \`coin_settings\``);
    await queryRunner.query(`DROP TABLE \`admin_log\``);
    await queryRunner.query(`DROP TABLE \`address\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_b3a2ab3d9733917ef876376be3\` ON \`user\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_e12875dfb3b1d92d7d7c5377e2\` ON \`user\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_8e1f623798118e629b46a9e629\` ON \`user\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_e282acb94d2e3aec10f480e4f6\` ON \`user\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_0cd76a8cdee62eeff31d384b73\` ON \`user\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_065d4d8f3b5adb4a08841eae3c\` ON \`user\``,
    );
    await queryRunner.query(`DROP TABLE \`user\``);
    await queryRunner.query(
      `DROP INDEX \`REL_94c02ba7c8c5b7d25714e7e50b\` ON \`new_customer\``,
    );
    await queryRunner.query(`DROP TABLE \`new_customer\``);
    await queryRunner.query(`DROP TABLE \`cart\``);
    await queryRunner.query(`DROP INDEX \`unique contraint\` ON \`product\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_8cfaf4a1e80806d58e3dbe6922\` ON \`product\``,
    );
    await queryRunner.query(`DROP TABLE \`product\``);
    await queryRunner.query(`DROP TABLE \`brand\``);
    await queryRunner.query(`DROP TABLE \`flash_sale\``);
    await queryRunner.query(`DROP TABLE \`category\``);
    await queryRunner.query(`DROP TABLE \`sub_category\``);
    await queryRunner.query(`DROP TABLE \`sub_sub_category\``);
    await queryRunner.query(`DROP TABLE \`product_variant\``);
    await queryRunner.query(`DROP TABLE \`order_item\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_c88b8784ff22c5ebed06f20252\` ON \`order\``,
    );
    await queryRunner.query(`DROP TABLE \`order\``);
    await queryRunner.query(`DROP TABLE \`dashboard_notification\``);
    await queryRunner.query(
      `DROP INDEX \`REL_c566c0c303be3023b6316e8cd2\` ON \`coin_reedems\``,
    );
    await queryRunner.query(`DROP TABLE \`coin_reedems\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_959f31a8868cbf4dab3893e7d8\` ON \`coin_mutation\``,
    );
    await queryRunner.query(`DROP TABLE \`coin_mutation\``);
    await queryRunner.query(
      `DROP INDEX \`REL_9db9aeba890c43107ef9dc34c5\` ON \`coin\``,
    );
    await queryRunner.query(`DROP TABLE \`coin\``);
    await queryRunner.query(`DROP TABLE \`coin_rewards\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_fbc02e43fc80983e65cc7b49ff\` ON \`coin_reward_category\``,
    );
    await queryRunner.query(`DROP TABLE \`coin_reward_category\``);
    await queryRunner.query(
      `DROP INDEX \`REL_8412298758b6d05db35fab3cd1\` ON \`withdraw\``,
    );
    await queryRunner.query(`DROP TABLE \`withdraw\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_dbe321fbfebb63021b92a31dbc\` ON \`balance_mutation\``,
    );
    await queryRunner.query(`DROP TABLE \`balance_mutation\``);
    await queryRunner.query(
      `DROP INDEX \`REL_e388971ee7286854c382ad9902\` ON \`reward\``,
    );
    await queryRunner.query(`DROP TABLE \`reward\``);
    await queryRunner.query(
      `DROP INDEX \`REL_13c0b9b73e272c78393908bfe3\` ON \`user_membership\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_409bd6a8ccb8e023d60e64a3ef\` ON \`user_membership\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_dc1a14d196b57dcfe0849419eb\` ON \`user_membership\``,
    );
    await queryRunner.query(`DROP TABLE \`user_membership\``);
    await queryRunner.query(`DROP TABLE \`order_log\``);
    await queryRunner.query(
      `DROP INDEX \`REL_b4a21d5bd902c38f79c019fbe9\` ON \`order_shipping\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_6b94aff22906584ec324c37c01\` ON \`order_shipping\``,
    );
    await queryRunner.query(`DROP TABLE \`order_shipping\``);
    await queryRunner.query(
      `DROP INDEX \`REL_fb74ab8e4ee3d2c6e73c261d8e\` ON \`order_payment\``,
    );
    await queryRunner.query(`DROP TABLE \`order_payment\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_a8816ab86cdecd6cc7f576ff82\` ON \`payment\``,
    );
    await queryRunner.query(`DROP TABLE \`payment\``);
    await queryRunner.query(`DROP TABLE \`admin_activity\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_de87485f6489f5d0995f584195\` ON \`admin\``,
    );
    await queryRunner.query(`DROP TABLE \`admin\``);
    await queryRunner.query(`DROP TABLE \`admin_role\``);
  }
}
