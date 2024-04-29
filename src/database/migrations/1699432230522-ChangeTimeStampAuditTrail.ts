import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeTimeStampAuditTrail1699432230522
  implements MigrationInterface
{
  name = 'ChangeTimeStampAuditTrail1699432230522';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`order\` DROP COLUMN \`created_at\``);
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(`ALTER TABLE \`order\` DROP COLUMN \`updated_by\``);
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`created_at\``);
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`updated_by\``);
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`admin\` DROP COLUMN \`created_at\``);
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(`ALTER TABLE \`admin\` DROP COLUMN \`updated_by\``);
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` ADD \`updated_by\` timestamp NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`updated_by\` timestamp NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`widget_top_affiliate\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`slider_banner\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`setting\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`expedition\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(`ALTER TABLE \`admin\` DROP COLUMN \`updated_by\``);
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`admin\` DROP COLUMN \`created_at\``);
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`admin_role\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`address\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`updated_by\``);
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`created_at\``);
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`category\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_category\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`sub_sub_category\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product_variant\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_item\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(`ALTER TABLE \`order\` DROP COLUMN \`updated_by\``);
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`order\` DROP COLUMN \`created_at\``);
    await queryRunner.query(
      `ALTER TABLE \`order\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_log\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` DROP COLUMN \`updated_by\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`updated_by\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` DROP COLUMN \`created_at\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)`,
    );
  }
}
