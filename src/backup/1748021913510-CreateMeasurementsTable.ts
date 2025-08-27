import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMeasurementsTable1748021913510 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        CREATE TABLE measurements (
          id UUID NOT NULL,
          timestamp TIMESTAMPTZ NOT NULL,
          sensor_id UUID NOT NULL,
          project_id UUID NOT NULL,
          temperature_value NUMERIC(6,2),
          temperature_unit VARCHAR,
          humidity_value NUMERIC(6,2),
          humidity_unit VARCHAR,
          co2_value NUMERIC(6,2),
          co2_unit VARCHAR,
          source VARCHAR,
          PRIMARY KEY (id, timestamp) -- Composite primary key
        );
      `);

    await queryRunner.query(`
        SELECT create_hypertable('measurements', 'timestamp');
      `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS measurements;`);
  }
}
