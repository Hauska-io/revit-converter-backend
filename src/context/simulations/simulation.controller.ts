import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { SimulationService } from './simulation.service';
import { CondensationRiskDto } from './condesation-risk.dto';
import { ThermalComfortDto } from './thermal-comfort.dto';

@ApiTags('Simulations')
@Controller('simulations')
export class SimulationController {
  constructor(private readonly simulationService: SimulationService) {}

  @Get('/condensation-risk')
  @ApiOperation({ summary: 'Run condensation risk simulation' })
  async condensationRisk(@Query() params: CondensationRiskDto) {
    const { startDate, endDate, phiSiCr, projectId, rSe } = params;
    return await this.simulationService.runAndPersistSurfaceCondensationMetrics(
      startDate,
      endDate,
      phiSiCr,
      rSe,
      projectId,
    );
  }

  @Get('/thermal-comfort')
  @ApiOperation({ summary: 'Run thermal comfort simulation (PMV/PPD)' })
  async thermalComfort(@Query() params: ThermalComfortDto) {
    const { startDate, endDate, clothing, metabolicRate, projectId } = params;
    return await this.simulationService.runAndPersistThermalComfortMetrics(
      startDate,
      endDate,
      clothing,
      metabolicRate,
      projectId,
    );
  }

  @Get(':projectId/results')
  @ApiOperation({ summary: 'Get simulation results for a project' })
  @ApiParam({ name: 'projectId', required: true, type: String })
  async getSimulationResults(@Param('projectId') projectId: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.simulationService.getSimulationResultsByProject(projectId);
  }
}
