import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateOrderItem1688520053393 implements MigrationInterface {
    name = 'UpdateOrderItem1688520053393'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`order_item\` ADD \`img\` varchar(255) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`order_item\` DROP COLUMN \`img\``);
    }

}
