import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1713720000000 implements MigrationInterface {
  name = 'Init1713720000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS characters (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "externalId" integer NOT NULL UNIQUE,
        name varchar(150) NOT NULL,
        status varchar(30),
        species varchar(30),
        gender varchar(30),
        "originName" varchar(80),
        "imageUrl" varchar(255),
        "apiCreatedAt" timestamptz,
        "sourceUpdatedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_characters_status" ON characters (status);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_characters_species" ON characters (species);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_characters_name" ON characters (name);`,
    );

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS sync_runs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        status varchar(30) NOT NULL,
        "startedAt" timestamptz NOT NULL,
        "finishedAt" timestamptz,
        "recordsUpserted" integer NOT NULL DEFAULT 0,
        "errorMessage" text,
        "createdAt" timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_sync_runs_startedAt" ON sync_runs ("startedAt");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_sync_runs_startedAt";`);
    await queryRunner.query(`DROP TABLE IF EXISTS sync_runs;`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_characters_name";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_characters_species";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_characters_status";`);
    await queryRunner.query(`DROP TABLE IF EXISTS characters;`);
  }
}
