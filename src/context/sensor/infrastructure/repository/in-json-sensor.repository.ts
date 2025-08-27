import { IotData } from '@context/sensor/domain/entities/iot-data.entity';
import { SensorRepository as DomainSensorRepository } from '@context/sensor/domain/repository/sensor.respository';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { SensorQueryOptions } from '@context/sensor/domain/interfaces/sensor-query-options';

@Injectable()
export class InJsonSensorRepository implements DomainSensorRepository {
  private iotData: IotData[];

  constructor() {
    const jsonPath = path.join(
      process.cwd(),
      'src',
      'context',
      'sensor',
      'infrastructure',
      'repository',
      'dummy_iot_data.json',
    );
    const rawData = fs.readFileSync(jsonPath, 'utf-8');
    this.iotData = JSON.parse(rawData) as IotData[];
  }

  getProjectData(projectId: string, options?: SensorQueryOptions): IotData[] {
    let filteredData = this.iotData.filter((data) => data.projectId === projectId);

    if (filteredData.length === 0) {
      throw new NotFoundException('No data found for projectId: ' + projectId);
    }

    if (options?.deviceId) {
      filteredData = filteredData.filter((data) => data.deviceId === options.deviceId);
    }

    if (options?.from) {
      if (!options.to) {
        throw new BadRequestException(`to is required when from is provided.`);
      }

      const fromDate = new Date(options.from);
      const toDate = new Date(options.to);

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        throw new BadRequestException(`Invalid date format in 'from' or 'to'.`);
      }

      if (fromDate >= toDate) {
        throw new BadRequestException(`from must be earlier than to.`);
      }
    }

    return filteredData;
  }
}
