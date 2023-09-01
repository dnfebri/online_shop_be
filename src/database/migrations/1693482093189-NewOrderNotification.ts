import { MigrationInterface, QueryRunner } from 'typeorm';

export class NewOrderNotification1693482093189 implements MigrationInterface {
  name = 'NewOrderNotification1693482093189';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`new_order_notification\` (\`id\` int NOT NULL AUTO_INCREMENT, \`is_read\` tinyint NOT NULL, \`order_id\` int NULL, UNIQUE INDEX \`REL_1fc46ea1f73e911fbed8664a22\` (\`order_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_order_notification\` ADD CONSTRAINT \`FK_1fc46ea1f73e911fbed8664a223\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`new_order_notification\` DROP FOREIGN KEY \`FK_1fc46ea1f73e911fbed8664a223\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_1fc46ea1f73e911fbed8664a22\` ON \`new_order_notification\``,
    );
    await queryRunner.query(`DROP TABLE \`new_order_notification\``);
  }
}
