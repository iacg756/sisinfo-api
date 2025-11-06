import { MigrationInterface, QueryRunner } from "typeorm";

export class MyMigration1762392282788 implements MigrationInterface {
    name = 'MyMigration1762392282788'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`name\``);
        await queryRunner.query(`ALTER TABLE \`user\` ADD \`nombre\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`user\` ADD \`email\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`user\` ADD \`passwordHash\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`user\` ADD \`telf\` int NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`user\` ADD \`direccion\` varchar(255) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`direccion\``);
        await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`telf\``);
        await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`passwordHash\``);
        await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`email\``);
        await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`nombre\``);
        await queryRunner.query(`ALTER TABLE \`user\` ADD \`name\` varchar(255) NOT NULL`);
    }

}
