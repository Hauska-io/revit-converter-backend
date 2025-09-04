import { Module } from '@nestjs/common';
import { SensorController } from './infrastructure/http/controllers/sensor.controller';
import { GetProjectDataUseCase } from '@context/sensor/application/use-cases/get-project-data.use-case';
import { InJsonSensorRepository } from './infrastructure/repository/in-json-sensor.repository';
import { SENSOR_REPOSITORY } from '@context/sensor/domain/repository/sensor.respository';
import { CreateSensorUseCase } from '@context/sensor/application/use-cases/create-sensor.use-case';
import { PostgresSensorRepository } from './infrastructure/repository/postgres-sensor.repository';
import { SensorEntity } from './infrastructure/persistence/sensor.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { POSTGRES_SENSOR_REPOSITORY } from './domain/repository/real-sensor.repository';
import { MeasurementsEntity } from '@context/measurements/infrastructure/persistence/measurements.entity';
import { ValidationModule } from '@context/common/validators/validation.module';
import { UpdateSensorLocationUseCase } from './application/use-cases/update-sensor-location.use-case';
import { UpdateSensorNameUseCase } from './application/use-cases/update-sensor-name.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([SensorEntity, MeasurementsEntity]), ValidationModule],
  controllers: [SensorController],
  providers: [
    GetProjectDataUseCase,
    CreateSensorUseCase,
    UpdateSensorLocationUseCase,
    UpdateSensorNameUseCase,
    {
      provide: SENSOR_REPOSITORY,
      useClass: InJsonSensorRepository,
    },
    {
      provide: POSTGRES_SENSOR_REPOSITORY,
      useClass: PostgresSensorRepository,
    },
  ],
  exports: [
    {
      provide: POSTGRES_SENSOR_REPOSITORY,
      useClass: PostgresSensorRepository,
    },
    CreateSensorUseCase,
  ],
})
export class SensorModule {}
