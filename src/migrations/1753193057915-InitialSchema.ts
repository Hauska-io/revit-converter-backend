import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1753193057915 implements MigrationInterface {
  name = 'InitialSchema1753193057915';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS projects;`);
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS telemetry;`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE t.typname = 'files_type_enum'
          AND n.nspname = 'projects'
      ) THEN
        CREATE TYPE projects.files_type_enum AS ENUM ('metadata', 'model', 'simulation_result');
      END IF;
    END
    $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE t.typname = 'sensors_units_measurements_enum'
          AND n.nspname = 'projects'
      ) THEN
        CREATE TYPE projects.sensors_units_measurements_enum AS ENUM ('C', '%', 'hPa');
      END IF;
    END
    $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE t.typname = 'revit_elements_category_enum'
          AND n.nspname = 'projects'
      ) THEN
        CREATE TYPE projects.revit_elements_category_enum AS ENUM (
          'Piers','Ramps','Structural Connections','Communication Devices','Plumbing Fixtures',
          'Ceilings','Bridge Framing','Sprinklers','Doors','Lighting Devices','Bridge Cables',
          'Medical Equipment','Site','Fire Protection','Abutments','Furniture Systems',
          'Telephone Devices','Audio Visual Devices','Signage','Structural Framing',
          'Electrical Fixtures','Data Devices','Lighting Fixtures','Generic Models',
          'Electrical Equipment','Curtain Panels','Fire Alarm Devices','Temporary Structures',
          'Roads','Floors','Windows','Parts','Columns','Bridge Decks','Vertical Circulation',
          'Vibration Management','Curtain Wall Mullions','Walls','Structural Columns','Entourage',
          'Nurse Call Devices','Roofs','Plumbing Equipment','Specialty Equipment','Expansion Joints',
          'Structural Foundations','Security Devices','Food Service Equipment','Bearings',
          'Mechanical Control Devices','Casework','Mechanical Equipment','Structural Tendons',
          'Furniture','Hardscape','Stairs'
        );
      END IF;
    END
    $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS telemetry.measurements (
        id uuid NOT NULL,
        "timestamp" TIMESTAMPTZ NOT NULL,
        sensor_id uuid NOT NULL,
        project_id uuid NOT NULL,
        source varchar NOT NULL,
        CONSTRAINT "PK_510c76a23e901764be54b7ca9c5" PRIMARY KEY (id, "timestamp")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS telemetry.sensors_measurements (
        id uuid NOT NULL,
        "timestamp" TIMESTAMPTZ NOT NULL,
        sensor_measurement_id uuid NOT NULL,
        metric varchar NOT NULL,
        value numeric(6,2) NOT NULL,
        unit varchar,
        measurement_id uuid,
        measurement_timestamp TIMESTAMPTZ NOT NULL,
        CONSTRAINT "PK_5c85d1c7ec5d7937ee70a219aa0" PRIMARY KEY (id, "timestamp")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.data_providers (
        id uuid NOT NULL DEFAULT uuid_generate_v4(),
        name varchar(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT now(),
        updated_at TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_06eb0f56f2355eb4a1db576e617" PRIMARY KEY (id)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.files (
        id uuid NOT NULL DEFAULT uuid_generate_v4(),
        original_name varchar NOT NULL,
        extension varchar NOT NULL,
        type projects.files_type_enum,
        cid varchar NOT NULL,
        raw_response text NOT NULL,
        ipfs_raw_response text,
        created_at TIMESTAMP NOT NULL DEFAULT now(),
        updated_at TIMESTAMP NOT NULL DEFAULT now(),
        project_id uuid,
        CONSTRAINT "PK_6c16b9093a142e0e7613b04a3d9" PRIMARY KEY (id)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.projects (
        id uuid NOT NULL DEFAULT uuid_generate_v4(),
        name varchar NOT NULL,
        address varchar NOT NULL,
        simulation boolean DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT now(),
        updated_at TIMESTAMP NOT NULL DEFAULT now(),
        data_provider_id uuid,
        CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY (id)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.sensors (
        id uuid NOT NULL DEFAULT uuid_generate_v4(),
        "metaData" jsonb,
        magnitude varchar NOT NULL,
        units_measurements projects.sensors_units_measurements_enum[] NOT NULL,
        location jsonb NOT NULL,
        project_id uuid NOT NULL,
        "isIndoor" boolean DEFAULT false,
        CONSTRAINT "PK_b8bd5fcfd700e39e96bcd9ba6b7" PRIMARY KEY (id)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.materials (
        id uuid NOT NULL DEFAULT uuid_generate_v4(),
        "materialProperties" jsonb,
        "materialMetadata" jsonb,
        created_at TIMESTAMP NOT NULL DEFAULT now(),
        updated_at TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_2fd1a93ecb222a28bef28663fa0" PRIMARY KEY (id)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.revit_elements (
        id uuid NOT NULL DEFAULT uuid_generate_v4(),
        metadata jsonb,
        category projects.revit_elements_category_enum NOT NULL,
        unique_id text NOT NULL,
        model_id uuid NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT now(),
        updated_at TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_f979f340d0f0191109f4ca884f3" PRIMARY KEY (id)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.revit_elements_sensors_sensors (
        "revitElementsId" uuid NOT NULL,
        "sensorsId" uuid NOT NULL,
        CONSTRAINT "PK_0ed1ebf6e32a7c58cb5712d561c" PRIMARY KEY ("revitElementsId","sensorsId")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_3af3d7196bd6c992419d9083cb"
      ON projects.revit_elements_sensors_sensors ("revitElementsId");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_871f7bc3bd86d50204fcd77bef"
      ON projects.revit_elements_sensors_sensors ("sensorsId");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS projects.revit_elements_materials_materials (
        "revitElementsId" uuid NOT NULL,
        "materialsId" uuid NOT NULL,
        CONSTRAINT "PK_61bc8c1e2c4f368f52c6ede91f4" PRIMARY KEY ("revitElementsId","materialsId")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_c2710ed2a788446fa96a0b22ad"
      ON projects.revit_elements_materials_materials ("revitElementsId");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_8efb7ce2aa275b53679be46d52"
      ON projects.revit_elements_materials_materials ("materialsId");
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_13a2c3468a16c1e7fea5c699ec5'
      ) THEN
        ALTER TABLE telemetry.sensors_measurements
        ADD CONSTRAINT "FK_13a2c3468a16c1e7fea5c699ec5"
        FOREIGN KEY (measurement_id, measurement_timestamp)
        REFERENCES telemetry.measurements(id,"timestamp")
        ON UPDATE NO ACTION ON DELETE NO ACTION;
      END IF;
    END $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_b3c17c323fdc479a109e517f138'
      ) THEN
        ALTER TABLE projects.files
        ADD CONSTRAINT "FK_b3c17c323fdc479a109e517f138"
        FOREIGN KEY (project_id) REFERENCES projects.projects(id)
        ON DELETE CASCADE ON UPDATE NO ACTION;
      END IF;
    END $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_2fa433df13f21b5e7d2307cba0c'
      ) THEN
        ALTER TABLE projects.projects
        ADD CONSTRAINT "FK_2fa433df13f21b5e7d2307cba0c"
        FOREIGN KEY (data_provider_id) REFERENCES projects.data_providers(id)
        ON UPDATE NO ACTION ON DELETE NO ACTION;
      END IF;
    END $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_5de9eeba4fd2c4745bbff67ee42'
      ) THEN
        ALTER TABLE projects.sensors
        ADD CONSTRAINT "FK_5de9eeba4fd2c4745bbff67ee42"
        FOREIGN KEY (project_id) REFERENCES projects.projects(id)
        ON UPDATE NO ACTION ON DELETE NO ACTION;
      END IF;
    END $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_3af3d7196bd6c992419d9083cb2'
      ) THEN
        ALTER TABLE projects.revit_elements_sensors_sensors
        ADD CONSTRAINT "FK_3af3d7196bd6c992419d9083cb2"
        FOREIGN KEY ("revitElementsId") REFERENCES projects.revit_elements(id)
        ON UPDATE CASCADE ON DELETE CASCADE;
      END IF;
    END $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_871f7bc3bd86d50204fcd77befb'
      ) THEN
        ALTER TABLE projects.revit_elements_sensors_sensors
        ADD CONSTRAINT "FK_871f7bc3bd86d50204fcd77befb"
        FOREIGN KEY ("sensorsId") REFERENCES projects.sensors(id)
        ON UPDATE CASCADE ON DELETE CASCADE;
      END IF;
    END $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_c2710ed2a788446fa96a0b22ad4'
      ) THEN
        ALTER TABLE projects.revit_elements_materials_materials
        ADD CONSTRAINT "FK_c2710ed2a788446fa96a0b22ad4"
        FOREIGN KEY ("revitElementsId") REFERENCES projects.revit_elements(id)
        ON UPDATE CASCADE ON DELETE CASCADE;
      END IF;
    END $$;
    `);

    await queryRunner.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FK_8efb7ce2aa275b53679be46d521'
      ) THEN
        ALTER TABLE projects.revit_elements_materials_materials
        ADD CONSTRAINT "FK_8efb7ce2aa275b53679be46d521"
        FOREIGN KEY ("materialsId") REFERENCES projects.materials(id)
        ON UPDATE CASCADE ON DELETE CASCADE;
      END IF;
    END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE projects.revit_elements_materials_materials DROP CONSTRAINT IF EXISTS "FK_8efb7ce2aa275b53679be46d521";`,
    );
    await queryRunner.query(
      `ALTER TABLE projects.revit_elements_materials_materials DROP CONSTRAINT IF EXISTS "FK_c2710ed2a788446fa96a0b22ad4";`,
    );
    await queryRunner.query(
      `ALTER TABLE projects.revit_elements_sensors_sensors DROP CONSTRAINT IF EXISTS "FK_871f7bc3bd86d50204fcd77befb";`,
    );
    await queryRunner.query(
      `ALTER TABLE projects.revit_elements_sensors_sensors DROP CONSTRAINT IF EXISTS "FK_3af3d7196bd6c992419d9083cb2";`,
    );
    await queryRunner.query(
      `ALTER TABLE projects.sensors DROP CONSTRAINT IF EXISTS "FK_5de9eeba4fd2c4745bbff67ee42";`,
    );
    await queryRunner.query(
      `ALTER TABLE projects.projects DROP CONSTRAINT IF EXISTS "FK_2fa433df13f21b5e7d2307cba0c";`,
    );
    await queryRunner.query(
      `ALTER TABLE projects.files DROP CONSTRAINT IF EXISTS "FK_b3c17c323fdc479a109e517f138";`,
    );
    await queryRunner.query(
      `ALTER TABLE telemetry.sensors_measurements DROP CONSTRAINT IF EXISTS "FK_13a2c3468a16c1e7fea5c699ec5";`,
    );

    await queryRunner.query(`DROP INDEX IF EXISTS projects."IDX_8efb7ce2aa275b53679be46d52";`);
    await queryRunner.query(`DROP INDEX IF EXISTS projects."IDX_c2710ed2a788446fa96a0b22ad";`);
    await queryRunner.query(`DROP INDEX IF EXISTS projects."IDX_871f7bc3bd86d50204fcd77bef";`);
    await queryRunner.query(`DROP INDEX IF EXISTS projects."IDX_3af3d7196bd6c992419d9083cb";`);

    await queryRunner.query(`DROP TABLE IF EXISTS projects.revit_elements_materials_materials;`);
    await queryRunner.query(`DROP TABLE IF EXISTS projects.revit_elements_sensors_sensors;`);
    await queryRunner.query(`DROP TABLE IF EXISTS projects.revit_elements;`);
    await queryRunner.query(`DROP TABLE IF EXISTS projects.materials;`);
    await queryRunner.query(`DROP TABLE IF EXISTS projects.sensors;`);
    await queryRunner.query(`DROP TABLE IF EXISTS projects.projects;`);
    await queryRunner.query(`DROP TABLE IF EXISTS projects.files;`);
    await queryRunner.query(`DROP TABLE IF EXISTS projects.data_providers;`);
    await queryRunner.query(`DROP TABLE IF EXISTS telemetry.sensors_measurements;`);
    await queryRunner.query(`DROP TABLE IF EXISTS telemetry.measurements;`);

    await queryRunner.query(`DROP TYPE IF EXISTS projects.revit_elements_category_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS projects.sensors_units_measurements_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS projects.files_type_enum;`);
  }
}
