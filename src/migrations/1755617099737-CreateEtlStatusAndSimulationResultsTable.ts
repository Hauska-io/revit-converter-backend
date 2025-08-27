import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateEtlStatusAndSimulationResultsTable1755617099737 implements MigrationInterface {
  name = 'CreateEtlStatusAndSimulationResultsTable1755617099737';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "projects"."simulation_results" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "unique_id" character varying, "model_id" character varying, "element_id" character varying NOT NULL, "theta_i" character varying NOT NULL, "phi_i" character varying NOT NULL, "theta_e" character varying NOT NULL, "p_sat_i" character varying NOT NULL, "p_i" character varying NOT NULL, "p_sat_si" character varying NOT NULL, "theta_si_min" character varying NOT NULL, "sum_R_layers" character varying NOT NULL, "R_se" character varying NOT NULL, "R_si" character varying NOT NULL, "U_value" character varying NOT NULL, "project_id" uuid NOT NULL, "simulation_type" character varying, "start_date" TIMESTAMP WITH TIME ZONE, "end_date" TIMESTAMP WITH TIME ZONE, "phi_si_cr" double precision, "rse_input" double precision, "rsi_input" double precision, "classification" character varying, "margin" character varying, "f_Rsi" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_322b83262709e8860e10cd6d92c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "projects"."etl_status" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "status" character varying NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "project_id" uuid, CONSTRAINT "REL_9203bce5f9f61c199f4427b1bf" UNIQUE ("project_id"), CONSTRAINT "PK_52bc5f6623d907ea676f47ddad5" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "projects"."sensors" ADD "sensor_parent_id" uuid`);
    await queryRunner.query(`ALTER TABLE "projects"."projects" ADD "parent_id" character varying`);
    await queryRunner.query(
      `ALTER TABLE "projects"."etl_status" ADD CONSTRAINT "FK_9203bce5f9f61c199f4427b1bf5" FOREIGN KEY ("project_id") REFERENCES "projects"."projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "projects"."etl_status" DROP CONSTRAINT "FK_9203bce5f9f61c199f4427b1bf5"`,
    );
    await queryRunner.query(`ALTER TABLE "projects"."projects" DROP COLUMN "parent_id"`);
    await queryRunner.query(`ALTER TABLE "projects"."sensors" DROP COLUMN "sensor_parent_id"`);
    await queryRunner.query(`DROP TABLE "projects"."etl_status"`);
    await queryRunner.query(`DROP TABLE "projects"."simulation_results"`);
  }
}
