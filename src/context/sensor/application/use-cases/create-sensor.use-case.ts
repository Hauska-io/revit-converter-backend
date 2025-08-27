import { Inject, Injectable } from '@nestjs/common';
import { CreateSensorDto } from '@context/sensor/application/dto/create-sensor.dto';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';
import {
  POSTGRES_SENSOR_REPOSITORY,
  RealSensorRepository,
} from '@context/sensor/domain/repository/real-sensor.repository';

@Injectable()
export class CreateSensorUseCase {
  constructor(
    @Inject(POSTGRES_SENSOR_REPOSITORY)
    private sensorRepository: RealSensorRepository,
  ) {}

  execute(sensor: CreateSensorDto): Promise<Sensor> {
    return this.sensorRepository.createSensor(sensor);
  }
}
