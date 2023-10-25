import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDashboardNotificationRelationWithUserMembership1698208684087 implements MigrationInterface {
    name = 'AddDashboardNotificationRelationWithUserMembership1698208684087'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_9370c9fe1283b4672c9c6c983ec\``);
        await queryRunner.query(`ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_9370c9fe1283b4672c9c6c983ec\` FOREIGN KEY (\`membership_id\`) REFERENCES \`user_membership\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_9370c9fe1283b4672c9c6c983ec\``);
        await queryRunner.query(`ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_9370c9fe1283b4672c9c6c983ec\` FOREIGN KEY (\`membership_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
