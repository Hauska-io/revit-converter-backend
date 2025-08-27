import { Module } from '@nestjs/common';
import { SimulationController } from './simulation.controller';
import { SimulationService } from './simulation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SimulationResultEntity } from '@entities/simulation-results.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SimulationResultEntity])],
  controllers: [SimulationController],
  providers: [SimulationService],
})
export class SimulationsModule {}
