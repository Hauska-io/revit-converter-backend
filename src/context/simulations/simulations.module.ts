import { Module } from '@nestjs/common';
import { SimulationController } from './simulation.controller';
import { SimulationService } from './simulation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SimulationResultEntity } from '@entities/simulation-results.entity';
import { ThermalComfortResultEntity } from '@entities/thermal-comfort-result.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([SimulationResultEntity, ThermalComfortResultEntity]),
  ],
  controllers: [SimulationController],
  providers: [SimulationService],
})
export class SimulationsModule {}
