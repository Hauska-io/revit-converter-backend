import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { SimulationService } from './simulation.service';
import { CondensationRiskDto } from './condesation-risk.dto';

@ApiTags('Simulations')
@Controller('simulations')
export class SimulationController {
  constructor(private readonly simulationService: SimulationService) {}
  @Get('/condensation-risk')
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

  @Get(':projectId/results')
  @ApiOperation({ summary: 'Get simulation results for a project' })
  @ApiParam({ name: 'projectId', required: true, type: String })
  async getSimulationResults(@Param('projectId') projectId: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.simulationService.getSimulationResultsByProject(projectId);
  }
}
