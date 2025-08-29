import { Controller, Get, Query, Param, Patch, Body } from '@nestjs/common';
import { GetProjectDataUseCase } from '@context/sensor/application/use-cases/get-project-data.use-case';
import { ApiQuery, ApiTags, ApiOperation, ApiBody, ApiParam } from '@nestjs/swagger';
import { SensorQueryDto } from '@context/sensor/infrastructure/http/dto/sensor-query.dto';
import { UpdateSensorLocationUseCase } from '@context/sensor/application/use-cases/update-sensor-location.use-case';
import { UpdateSensorLocationHttpDto } from '../dto/update-sensor-location-http.dto';
import { UpdateSensorNameUseCase } from '@context/sensor/application/use-cases/update-sensor-name.use-case';
import { UpdateSensorNameHttpDto } from '../dto/update-sensor-name-http.dto';

@ApiTags('Sensor')
@Controller('sensors')
export class SensorController {
  constructor(
    private readonly getProjectData: GetProjectDataUseCase,
    private readonly updateSensorLocation: UpdateSensorLocationUseCase,
    private readonly updateSensorName: UpdateSensorNameUseCase,
  ) {}

  @Get('/:projectId/data')
  @ApiOperation({ summary: 'Get data from a project' })
  @ApiQuery({
    name: 'deviceId',
    required: false,
    description: 'Filter data by device ID',
    type: String,
  })
  @ApiQuery({
    name: 'from',
    required: false,
    description: 'Filter data from this date (ISO format)',
    type: String,
    example: '2025-01-01T00:00:00.000Z',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    description: 'Filter data until this date (ISO format)',
    type: String,
    example: '2025-12-31T23:59:59.999Z',
  })
  get(@Param('projectId') projectId: string, @Query() query: SensorQueryDto) {
    return this.getProjectData.execute(projectId, query);
  }

  @Patch('/:sensorId')
  @ApiOperation({ summary: 'Patch a sensor' })
  @ApiParam({
    name: 'sensorId',
    required: false,
    description: 'Filter data by device ID',
    type: String,
  })
  @ApiBody({ type: UpdateSensorLocationHttpDto })
  async patch(@Param('sensorId') sensorId: string, @Body() body: UpdateSensorLocationHttpDto) {
    const { isIndoor } = body;
    return await this.updateSensorLocation.execute(sensorId, isIndoor);
  }

  @Patch('/:sensorId/name')
  @ApiOperation({ summary: 'Update sensor location name' })
  @ApiParam({
    name: 'sensorId',
    required: true,
    description: 'Sensor ID',
    type: String,
  })
  @ApiBody({ type: UpdateSensorNameHttpDto })
  async patchName(
    @Param('sensorId') sensorId: string,
    @Body() body: UpdateSensorNameHttpDto
  ) {
    const { locationName } = body;
    return await this.updateSensorName.execute(sensorId,locationName);
  }
}
