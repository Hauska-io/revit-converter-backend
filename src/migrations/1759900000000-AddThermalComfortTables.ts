import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddThermalComfortTables1759900000000 implements MigrationInterface {
  name = 'AddThermalComfortTables1759900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "projects"."thermal_comfort_results" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "sensor_id" uuid NOT NULL,
        "space_name" character varying NOT NULL,
        "project_id" uuid NOT NULL,
        "simulation_type" character varying,
        "run_id" uuid NOT NULL,
        "period_start" TIMESTAMP WITH TIME ZONE NOT NULL,
        "period_end" TIMESTAMP WITH TIME ZONE NOT NULL,
        "air_speed_ms" double precision NOT NULL,
        "clo" double precision NOT NULL,
        "met" double precision NOT NULL,
        "mean_pmv" double precision NOT NULL,
        "acceptable_percentage" double precision NOT NULL,
        "top_driver" integer NOT NULL,
        "sample_count" integer NOT NULL,
        "neutral_rh_samples" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_thermal_comfort_results" PRIMARY KEY ("id")
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_thermal_comfort_results_project_id" ON "projects"."thermal_comfort_results" ("project_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_thermal_comfort_results_sensor_id" ON "projects"."thermal_comfort_results" ("sensor_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_thermal_comfort_results_run_id" ON "projects"."thermal_comfort_results" ("run_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "projects"."IDX_thermal_comfort_results_run_id"`);
    await queryRunner.query(`DROP INDEX "projects"."IDX_thermal_comfort_results_sensor_id"`);
    await queryRunner.query(`DROP INDEX "projects"."IDX_thermal_comfort_results_project_id"`);
    await queryRunner.query(`DROP TABLE "projects"."thermal_comfort_results"`);
  }
}
