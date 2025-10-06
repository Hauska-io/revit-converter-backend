/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { SimulationResultEntity } from '@entities/simulation-results.entity';
import { ThermalComfortResultEntity } from '@entities/thermal-comfort-result.entity';
import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import {
  calculatePMV,
  calculatePPD,
  classifyComfortBand,
  calculateSpaceRollups,
} from './utils/pmv-calculator.util';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SimulationService {
  constructor(
    @InjectDataSource()
    private dataSource: DataSource,
    @InjectRepository(SimulationResultEntity)
    private readonly simResultRepo: Repository<SimulationResultEntity>,
    @InjectRepository(ThermalComfortResultEntity)
    private readonly thermalComfortRepo: Repository<ThermalComfortResultEntity>,
  ) {}

  async runAndPersistSurfaceCondensationMetrics(
    startDate: string,
    endDate: string,
    phiSiCr: number,
    rSe: number,
    projectId: string,
  ): Promise<any[]> {
    const rows = await this.getSurfaceCondensationMetrics(
      startDate,
      endDate,
      phiSiCr,
      rSe,
      projectId,
    );

    const seen = new Set<string>();
    const uniqueRows = rows.filter((r: any) => {
      const key = String(r.element_id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // eslint-disable-next-line @typescript-eslint/no-base-to-string
    const toStr = (v: unknown) => (v === null || v === undefined ? undefined : String(v));

    const payload: QueryDeepPartialEntity<SimulationResultEntity>[] = uniqueRows.map((r: any) => ({
      elementId: String(r.element_id),
      thetaI: String(r.theta_i),
      phiI: String(r.phi_i),
      thetaE: String(r.theta_e),
      pSatI: String(r.p_sat_i),
      pI: String(r.p_i),
      pSatSi: String(r.p_sat_si),
      thetaSiMin: String(r.theta_si_min),
      sumRLayers: String(r.sum_r_layers),
      rSe: String(r.r_se),
      rSi: String(r.r_si),
      uValue: String(r.u_value),
      projectId: String(projectId),
      simulationType: 'condensation-risk',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      phiSiCr,
      rSeInput: rSe,
      rSiInput: 0.13,
      classification: toStr(r.classification),
      safetyMargin: toStr(r.margin),
      temperatureFactor: toStr(r.f_rsi),
      uniqueId: toStr(r.unique_id),
      modelId: toStr(r.model_id),
    }));

    if (payload.length) {
      await this.simResultRepo.insert(payload);
    }

    return uniqueRows;
  }

  async getSurfaceCondensationMetrics(
    startDate: string,
    endDate: string,
    phiSiCr: number,
    rSe: number,
    projectId: string,
  ): Promise<any> {
    const sql = `
WITH
  params AS (
    SELECT
      $1::date   AS start_date,
      $2::date   AS end_date,
      $3::numeric AS phi_si_cr,
      $4::numeric AS R_se,
      $5::text   AS project_id
  ),

    filtered_revit_elements AS (
    SELECT
      re.id                                AS element_id,
      ress."sensorsId"                     AS sensor_id,
      re.metadata::jsonb->'MaterialQuantities' AS mq,
      s."isIndoor"                         AS is_indoor,
      re.category,
      (re.metadata::jsonb->>'LevelName' = 'Level 1') AS is_first_level,
      (m."materialProperties"->'ThermalConductivity'->>'Value')::numeric AS lambda,
      re.unique_id,
      re.model_id
    FROM projects.revit_elements re
    JOIN projects.revit_elements_sensors_sensors ress
      ON ress."revitElementsId" = re.id
    JOIN projects.sensors s
      ON s.id = ress."sensorsId"
    JOIN projects.revit_elements_materials_materials rem
      ON rem."revitElementsId" = re.id
    JOIN projects.materials m
      ON m.id = rem."materialsId"
    JOIN params p
      ON s.project_id::text = p.project_id
    WHERE
      re.category IN ('Walls','Floors','Roofs','Ceilings','Curtain Panels')
      AND EXISTS (
        SELECT 1
        FROM projects.revit_elements_sensors_sensors ri
        JOIN projects.sensors si ON si.id = ri."sensorsId"
        WHERE ri."revitElementsId" = re.id
          AND si."isIndoor" = TRUE
      )
      AND m."materialProperties"->'ThermalConductivity' IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM jsonb_array_elements(re.metadata::jsonb->'MaterialQuantities') AS layer
        WHERE layer->'Thickness' IS NOT NULL
      )
  ),

  element_props AS (
    SELECT DISTINCT element_id, category, mq, lambda, is_first_level
    FROM filtered_revit_elements
  ),

  layer_resistances AS (
    SELECT
      ep.element_id,
      SUM((layer->'Thickness'->>'Value')::numeric / ep.lambda) AS sum_R_layers
    FROM element_props ep
    CROSS JOIN LATERAL jsonb_array_elements(ep.mq) AS layer
    GROUP BY ep.element_id
  ),

  thermal_performance AS (
    SELECT
      lr.element_id,
      lr.sum_R_layers,
      p.R_se,
      CASE ep.category
        WHEN 'Floors'         THEN 0.17
        WHEN 'Walls'          THEN 0.13
        WHEN 'Curtain Panels' THEN 0.13
        WHEN 'Ceilings'       THEN 0.10
        WHEN 'Roofs'          THEN 0.10
      END AS R_si,
      1.0 / (p.R_se + lr.sum_R_layers
             + CASE ep.category
                 WHEN 'Floors'         THEN 0.17
                 WHEN 'Walls'          THEN 0.13
                 WHEN 'Curtain Panels' THEN 0.13
                 WHEN 'Ceilings'       THEN 0.10
                 WHEN 'Roofs'          THEN 0.10
               END
          ) AS U_value
    FROM layer_resistances lr
    JOIN element_props   ep ON ep.element_id = lr.element_id
    CROSS JOIN params    p
  ),

  interior_sensor_avgs AS (
    SELECT
      fre.element_id,
      fre.sensor_id,
      AVG(CASE WHEN sm.metric = 'temperature' THEN sm.value END)       AS avg_theta,
      AVG(CASE WHEN sm.metric = 'humidity'    THEN sm.value/100.0 END) AS avg_phi
    FROM telemetry.measurements m
    JOIN telemetry.sensors_measurements sm
      ON sm.measurement_id = m.id
    JOIN filtered_revit_elements fre
      ON fre.sensor_id = m.sensor_id
    JOIN params p
      ON m.timestamp >= p.start_date
     AND m.timestamp <  p.end_date
    WHERE fre.is_indoor
    GROUP BY fre.element_id, fre.sensor_id
  ),

  exterior_sensor_avgs AS (
    SELECT
      fre.element_id,
      fre.sensor_id,
      AVG(CASE WHEN sm.metric = 'temperature' THEN sm.value END) AS avg_theta_e
    FROM telemetry.measurements m
    JOIN telemetry.sensors_measurements sm
      ON sm.measurement_id = m.id
    JOIN filtered_revit_elements fre
      ON fre.sensor_id = m.sensor_id
    JOIN params p
      ON m.timestamp >= p.start_date
     AND m.timestamp <  p.end_date
    WHERE NOT fre.is_indoor
    GROUP BY fre.element_id, fre.sensor_id
  ),

  selected_sensors AS (
    SELECT
      i.element_id,
      i.avg_theta  AS theta_i,
      i.avg_phi    AS phi_i,
      e.avg_theta_e AS theta_e_raw
    FROM interior_sensor_avgs i
    LEFT JOIN exterior_sensor_avgs e
      ON i.element_id = e.element_id
      AND e.avg_theta_e = (
            SELECT MIN(avg_theta_e)
            FROM exterior_sensor_avgs e2
            WHERE e2.element_id = i.element_id
          )
    WHERE i.avg_theta = (
            SELECT MAX(avg_theta)
            FROM interior_sensor_avgs i2
            WHERE i2.element_id = i.element_id
          )
  ),

  annual_external AS (
    SELECT
      AVG(sm.value) AS theta_e_annual
    FROM telemetry.measurements m
    JOIN telemetry.sensors_measurements sm
      ON sm.measurement_id = m.id
    JOIN projects.sensors s
      ON s.id = m.sensor_id
    JOIN params p
      ON s.project_id::text = p.project_id
    WHERE sm.metric = 'temperature'
      AND s."isIndoor" = FALSE
      -- ventana anual desplazada 1 mes hacia adelante :contentReference[oaicite:0]{index=0}
      AND m.timestamp >= (p.start_date - interval '5 months')
      AND m.timestamp <  (p.end_date   + interval '7 months')
  ),

  sensor_metrics AS (
    SELECT
      ss.element_id,
      ss.theta_i,
      ss.phi_i,
      CASE
        WHEN ss.theta_e_raw IS NOT NULL THEN ss.theta_e_raw
        WHEN ep.is_first_level      THEN ss.theta_i - 6.0
        -- combinar θ_e_annual con θ_i: (θ_i + θ_e_annual)/2 :contentReference[oaicite:1]{index=1}
        ELSE (ae.theta_e_annual + ss.theta_i) / 2.0
      END AS theta_e
    FROM selected_sensors ss
    JOIN element_props ep
      ON ep.element_id = ss.element_id
    CROSS JOIN annual_external ae
  ),

  computed_metrics AS (
    SELECT
      sm.element_id,
      sm.theta_i,
      sm.phi_i,
      sm.theta_e,
      tp.sum_R_layers,
      tp.R_se,
      tp.R_si,
      tp.U_value,
      CASE WHEN sm.theta_i >= 0
           THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
           ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
      END AS p_sat_i,
      sm.phi_i *
      CASE WHEN sm.theta_i >= 0
           THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
           ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
      END AS p_i,
      (sm.phi_i *
        CASE WHEN sm.theta_i >= 0
             THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
             ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
        END
      ) / params.phi_si_cr AS p_sat_si,
      CASE
        WHEN ((sm.phi_i *
               CASE WHEN sm.theta_i >= 0
                    THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
                    ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
               END
              ) / params.phi_si_cr) >= 610.5
        THEN
          (237.3 * ln(
            ((sm.phi_i *
              CASE WHEN sm.theta_i >= 0
                   THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
                   ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
              END
            ) / params.phi_si_cr) / 610.5
          ))
          /
          (17.269 - ln(
            ((sm.phi_i *
              CASE WHEN sm.theta_i >= 0
                   THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
                   ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
              END
            ) / params.phi_si_cr) / 610.5
          ))
        ELSE
          (265.5 * ln(
            ((sm.phi_i *
              CASE WHEN sm.theta_i >= 0
                   THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
                   ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
              END
            ) / params.phi_si_cr) / 610.5
          ))
          /
          (21.875 - ln(
            ((sm.phi_i *
              CASE WHEN sm.theta_i >= 0
                   THEN 610.5 * exp(17.269 * sm.theta_i / (237.3 + sm.theta_i))
                   ELSE 610.5 * exp(21.875 * sm.theta_i / (265.5 + sm.theta_i))
              END
            ) / params.phi_si_cr) / 610.5
          ))
      END AS theta_si_min
    FROM sensor_metrics sm
    JOIN thermal_performance tp
      ON tp.element_id = sm.element_id
    CROSS JOIN params
  ),

  final_results AS (
    SELECT
      cm.element_id,
      cm.theta_i,
      cm.phi_i,
      cm.theta_e,
      cm.p_sat_i,
      cm.p_i,
      cm.p_sat_si,
      cm.theta_si_min,
      cm.sum_R_layers,
      cm.R_se,
      cm.R_si,
      cm.U_value,
      ((cm.theta_si_min - cm.theta_e)
       / NULLIF((cm.theta_i - cm.theta_e),0)
      ) AS f_Rsi_min,
      (1.0 - cm.R_si * cm.U_value) AS f_Rsi,
      ((1.0 - cm.R_si * cm.U_value)
       - ((cm.theta_si_min - cm.theta_e)
          / NULLIF((cm.theta_i - cm.theta_e),0))
      ) AS margin,
      CASE
        WHEN ((1.0 - cm.R_si * cm.U_value)
              - ((cm.theta_si_min - cm.theta_e)
                 / NULLIF((cm.theta_i - cm.theta_e),0))
             ) >= 0.01 THEN 'Safe'
        WHEN ABS(
               (1.0 - cm.R_si * cm.U_value)
               - ((cm.theta_si_min - cm.theta_e)
                  / NULLIF((cm.theta_i - cm.theta_e),0))
             ) < 0.01 THEN 'Near Threshold'
        ELSE 'Risk'
      END AS classification
    FROM computed_metrics cm
  )

SELECT
  fre.unique_id,
  fre.model_id,
  fr.*
FROM final_results fr
JOIN filtered_revit_elements fre
  ON fre.element_id = fr.element_id;
`;

    const canSimulate = await this.checkIfSimulationIsPossible(projectId);

    if (!canSimulate) {
      throw new UnprocessableEntityException(
        'It is not possible to perform the condensation risk simulation because there is no Revit element that meets the simulation requirements.',
      );
    }
    return await this.dataSource.query(sql, [startDate, endDate, phiSiCr, rSe, projectId]);
  }

  async checkIfSimulationIsPossible(projectId: string): Promise<boolean> {
    const sql = `
WITH
  params AS (
    SELECT
      $1::text   AS project_id
  ),

    filtered_revit_elements AS (
    SELECT
      re.id                                AS element_id,
      ress."sensorsId"                     AS sensor_id,
      re.metadata::jsonb->'MaterialQuantities' AS mq,
      s."isIndoor"                         AS is_indoor,
      re.category,
      (re.metadata::jsonb->>'LevelName' = 'Level 1') AS is_first_level,
      (m."materialProperties"->'ThermalConductivity'->>'Value')::numeric AS lambda,
      re.unique_id                         AS revit_element_id,
      re.model_id
    FROM projects.revit_elements re
    JOIN projects.revit_elements_sensors_sensors ress
      ON ress."revitElementsId" = re.id
    JOIN projects.sensors s
      ON s.id = ress."sensorsId"
    JOIN projects.revit_elements_materials_materials rem
      ON rem."revitElementsId" = re.id
    JOIN projects.materials m
      ON m.id = rem."materialsId"
    JOIN params p
      ON s.project_id::text = p.project_id
    WHERE
      re.category IN ('Walls','Floors','Roofs','Ceilings','Curtain Panels')
      AND EXISTS (
        SELECT 1
        FROM projects.revit_elements_sensors_sensors ri
        JOIN projects.sensors si ON si.id = ri."sensorsId"
        WHERE ri."revitElementsId" = re.id
          AND si."isIndoor" = TRUE
      )
      AND m."materialProperties"->'ThermalConductivity' IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM jsonb_array_elements(re.metadata::jsonb->'MaterialQuantities') AS layer
        WHERE layer->'Thickness' IS NOT NULL
      )
  )
  
  SELECT COUNT(*) FROM filtered_revit_elements;`;

    const canSimulation = await this.dataSource.query(sql, [projectId]);
    await this.copySimulationsToChildProjects(projectId);
    return canSimulation[0].count > 0 ? true : false;
  }

  private async copySimulationsToChildProjects(parentProjectId: string): Promise<void> {
    const sql = `
          WITH
      params AS (
        SELECT
          $1::uuid AS parent_id,
          gen_random_uuid()                           AS new_project_id
      ),

      ins_project AS (
      INSERT INTO projects.projects (id, name, address, simulation, created_at, updated_at, data_provider_id, parent_id)
      SELECT p.new_project_id, pr.name, pr.address, TRUE, pr.created_at, pr.updated_at, pr.data_provider_id, p.parent_id
      FROM projects.projects pr
      JOIN params p ON TRUE
      WHERE pr.id = p.parent_id
      RETURNING id
    ),

    src_sensors AS (
      SELECT
        s.id AS old_sensor_id,
        s."metaData",
        s.magnitude,
        s.units_measurements,
        s.location,
        s."isIndoor",
        gen_random_uuid() AS new_sensor_id
      FROM projects.sensors s
      JOIN params p ON s.project_id = p.parent_id
    ),

    ins_sensors AS (
      INSERT INTO projects.sensors
        ("id","metaData",magnitude,units_measurements,location,project_id,"isIndoor", sensor_parent_id)
      SELECT
        ss.new_sensor_id, ss."metaData", ss.magnitude, ss.units_measurements, ss.location,
        p.new_project_id, ss."isIndoor", ss.old_sensor_id
      FROM src_sensors ss
      JOIN params p ON TRUE
      RETURNING id
    ),

    src_revit AS (
      SELECT DISTINCT ON (re.id)
        re.id        AS old_revit_id,
        re.unique_id,
        re.model_id,
        re.category,
        re.metadata,
        gen_random_uuid() AS new_revit_id
      FROM projects.revit_elements re
      JOIN projects.revit_elements_sensors_sensors ress
        ON ress."revitElementsId" = re.id
      JOIN src_sensors ss
        ON ss.old_sensor_id = ress."sensorsId"
      ORDER BY re.id
    ),

    ins_revit AS (
      INSERT INTO projects.revit_elements (id, unique_id, model_id, category, metadata)
      SELECT sr.new_revit_id, sr.unique_id, sr.model_id, sr.category, sr.metadata
      FROM src_revit sr
      RETURNING id
    ),

    src_materials AS (
      SELECT DISTINCT ON (m.id)
        m.id AS old_material_id,
        m."materialProperties",
        m."materialMetadata",
        gen_random_uuid() AS new_material_id
      FROM projects.materials m
      JOIN projects.revit_elements_materials_materials remm
        ON remm."materialsId" = m.id
      JOIN src_revit sr
        ON sr.old_revit_id = remm."revitElementsId"
      ORDER BY m.id
    ),

    ins_materials AS (
      INSERT INTO projects.materials (id, "materialProperties", "materialMetadata")
      SELECT sm.new_material_id, sm."materialProperties", sm."materialMetadata"
      FROM src_materials sm
      RETURNING id
    ),

    ins_rel_revit_sensors AS (
      INSERT INTO projects.revit_elements_sensors_sensors ("revitElementsId","sensorsId")
      SELECT
        sr.new_revit_id,
        ss.new_sensor_id
      FROM projects.revit_elements_sensors_sensors ress
      JOIN src_sensors ss
        ON ss.old_sensor_id = ress."sensorsId"
      JOIN src_revit sr
        ON sr.old_revit_id = ress."revitElementsId"
      RETURNING 1
    ),

    ins_rel_revit_materials AS (
      INSERT INTO projects.revit_elements_materials_materials ("revitElementsId","materialsId")
      SELECT
        sr.new_revit_id,
        sm.new_material_id
      FROM projects.revit_elements_materials_materials remm
      JOIN src_revit sr
        ON sr.old_revit_id = remm."revitElementsId"
      JOIN src_materials sm
        ON sm.old_material_id = remm."materialsId"
      RETURNING 1
    )

    SELECT
      (SELECT COUNT(*) FROM ins_sensors)               AS sensors_cloned,
      (SELECT COUNT(*) FROM ins_rel_revit_sensors)     AS rel_revit_sensors_cloned,
      (SELECT COUNT(*) FROM ins_rel_revit_materials)   AS rel_revit_materials_cloned;
  `;
    await this.dataSource.query(sql, [parentProjectId]);
  }

  async getSimulationResultsByProject(projectId: string): Promise<any> {
    const condensationRows = await this.simResultRepo.find({
      where: { projectId },
      order: { elementId: 'ASC' },
    });

    const thermalComfortRows = await this.thermalComfortRepo.find({
      where: { projectId },
      order: { sensorId: 'ASC' },
    });

    // Return empty object only if no results exist
    if (condensationRows.length === 0 && thermalComfortRows.length === 0) {
      return { data: [] };
    }

    const data: any[] = [];

    if (condensationRows.length > 0) {
      const executionsMap = new Map<string, SimulationResultEntity[]>();

      for (const row of condensationRows) {
        const key = `${row.startDate?.toISOString()}_${row.endDate?.toISOString()}_${row.phiSiCr}_${row.rSeInput}_${row.rSiInput}`;
        if (!executionsMap.has(key)) {
          executionsMap.set(key, []);
        }
        executionsMap.get(key)!.push(row);
      }

      for (const executionRows of executionsMap.values()) {
        const head = executionRows[0];
        data.push({
          simulationType: head.simulationType ?? 'condensation-risk',
          timestamp: head.created_at,
          parameters: {
            startDate: head.startDate ? head.startDate.toISOString() : null,
            endDate: head.endDate ? head.endDate.toISOString() : null,
            phiSiCr: head.phiSiCr ?? null,
            rSe: head.rSeInput ?? (head.rSe ? Number(head.rSe) : null),
            rSi: head.rSiInput ?? (head.rSi ? Number(head.rSi) : null),
          },
          results: executionRows.map((r) => ({
            id: r.id,
            elementId: r.elementId,
            thetaI: r.thetaI,
            phiI: r.phiI,
            thetaE: r.thetaE,
            pSatI: r.pSatI,
            pI: r.pI,
            pSatSi: r.pSatSi,
            thetaSiMin: r.thetaSiMin,
            sumRLayers: r.sumRLayers,
            rSe: r.rSe,
            rSi: r.rSi,
            uValue: r.uValue,
            classification: r.classification,
            safetyMargin: r.safetyMargin,
            temperatureFactor: r.temperatureFactor,
            uniqueId: r.uniqueId,
            modelId: r.modelId,
          })),
        });
      }
    }

    if (thermalComfortRows.length > 0) {
      const executionsMap = new Map<string, ThermalComfortResultEntity[]>();

      for (const row of thermalComfortRows) {
        const key = row.runId;
        if (!executionsMap.has(key)) {
          executionsMap.set(key, []);
        }
        executionsMap.get(key)!.push(row);
      }

      for (const executionRows of executionsMap.values()) {
        const head = executionRows[0];
        data.push({
          simulationType: head.simulationType ?? 'thermal-comfort',
          timestamp: head.created_at,
          runId: head.runId,
          parameters: {
            periodStart: head.periodStart ? head.periodStart.toISOString() : null,
            periodEnd: head.periodEnd ? head.periodEnd.toISOString() : null,
            clothing: head.clo,
            metabolicRate: head.met,
            airSpeed: head.airSpeedMs,
          },
          results: executionRows.map((r) => ({
            id: r.id,
            sensorId: r.sensorId,
            spaceName: r.spaceName,
            meanPmv: r.meanPmv,
            acceptablePercentage: r.acceptablePercentage,
            topDriver: r.topDriver,
            sampleCount: r.sampleCount,
            neutralRhCount: r.neutralRhSamples,
          })),
        });
      }
    }

    // Return plain array when data exists (maintains existing contract)
    return data;
  }

  async runAndPersistThermalComfortMetrics(
    startDate: string,
    endDate: string,
    clothing: number,
    metabolicRate: number,
    projectId: string,
  ): Promise<any[]> {
    const rows = await this.getThermalComfortMetrics(
      startDate,
      endDate,
      clothing,
      metabolicRate,
      projectId,
    );

    const runId = uuidv4();

    const payload: QueryDeepPartialEntity<ThermalComfortResultEntity>[] = rows.map((r: any) => ({
      sensorId: String(r.sensorId),
      spaceName: String(r.spaceName),
      projectId: String(projectId),
      simulationType: 'thermal-comfort',
      runId: runId,
      periodStart: new Date(startDate),
      periodEnd: new Date(endDate),
      airSpeedMs: 0.1,
      clo: clothing,
      met: metabolicRate,
      meanPmv: r.meanPmv,
      acceptablePercentage: r.acceptablePercentage,
      topDriver: r.topDriver,
      sampleCount: r.sampleCount,
      neutralRhSamples: r.neutralRhCount,
    }));

    if (payload.length) {
      await this.thermalComfortRepo.insert(payload);
    }

    return rows;
  }

  async getThermalComfortMetrics(
    startDate: string,
    endDate: string,
    clothing: number,
    metabolicRate: number,
    projectId: string,
  ): Promise<any> {
    const sql = `
WITH
  params AS (
    SELECT
      $1::date AS start_date,
      $2::date AS end_date,
      $3::text AS project_id
  ),

  indoor_sensors AS (
    SELECT
      s.id AS sensor_id,
      s.location->>'name' AS space_name
    FROM projects.sensors s
    JOIN params p
      ON s.project_id::text = p.project_id
    WHERE s."isIndoor" = TRUE
  )

SELECT
  iss.sensor_id,
  iss.space_name,
  m.timestamp,
  MAX(CASE WHEN sm.metric = 'temperature' THEN sm.value END) AS t_air_c,
  MAX(CASE WHEN sm.metric = 'humidity' THEN sm.value END) AS rh_pct
FROM telemetry.measurements m
JOIN telemetry.sensors_measurements sm
  ON sm.measurement_id = m.id
JOIN indoor_sensors iss
  ON iss.sensor_id = m.sensor_id
JOIN params p
  ON m.timestamp >= p.start_date
 AND m.timestamp < p.end_date
WHERE sm.metric IN ('temperature', 'humidity')
GROUP BY iss.sensor_id, iss.space_name, m.timestamp
ORDER BY iss.sensor_id, m.timestamp;
`;

    const measurements = await this.dataSource.query(sql, [
      startDate,
      endDate,
      projectId,
    ]);

    const sensorGroups = new Map<string, any[]>();
    for (const row of measurements) {
      const key = row.sensor_id;
      if (!sensorGroups.has(key)) {
        sensorGroups.set(key, []);
      }
      sensorGroups.get(key)!.push(row);
    }

    const results = [];
    for (const [sensorId, sensorMeasurements] of sensorGroups.entries()) {
      const pmvValues: number[] = [];
      const ppdValues: number[] = [];
      const comfortBands: any[] = [];
      let neutralRhCount = 0;
      let validSampleCount = 0;

      for (const row of sensorMeasurements) {
        // 1. Check raw temperature value before casting - skip if null/undefined
        if (row.t_air_c === null || row.t_air_c === undefined) {
          continue;
        }
        const tAir = Number(row.t_air_c);

        // Guard against NaN/±Infinity after casting
        if (!Number.isFinite(tAir)) {
          continue;
        }

        // 2. Check raw humidity value before casting - use 50% neutral RH if missing
        let rh: number;
        if (row.rh_pct === null || row.rh_pct === undefined) {
          rh = 50.0;
          neutralRhCount++;
        } else {
          rh = Number(row.rh_pct);

          // If cast yields NaN/±Infinity, fall back to neutral 50%
          if (!Number.isFinite(rh)) {
            rh = 50.0;
            neutralRhCount++;
          }
        }

        const pmv = calculatePMV({
          tAir: tAir,
          rh: rh,
          airSpeed: 0.1,
          mrt: tAir,
          clothing,
          metabolicRate,
        });

        const ppd = calculatePPD(pmv);
        const comfortBand = classifyComfortBand(pmv);

        pmvValues.push(pmv);
        ppdValues.push(ppd);
        comfortBands.push(comfortBand);
        validSampleCount++;
      }

      // Skip sensors with no valid samples
      if (validSampleCount === 0) {
        continue;
      }

      const rollups = calculateSpaceRollups(pmvValues, ppdValues, comfortBands);

      results.push({
        sensorId: sensorId,
        spaceName: sensorMeasurements[0].space_name,
        neutralRhCount: neutralRhCount,
        ...rollups,
      });
    }

    return results;
  }
}
