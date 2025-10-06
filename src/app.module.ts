import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database.module';
import { SensorModule } from '@context/sensor/sensor.module';
import { ProjectModule } from '@context/project/project.module';
import { RevitElementModule } from '@context/revit-elements/revit-element.module';
import { DataProviderModule } from '@context/data-provider/data-provider.module';
import { EtlModule } from '@context/etl/etl.module';
import { MaterialModule } from '@context/material/material.module';
import { SimulationsModule } from '@context/simulations/simulations.module';
// import { SimpleStorageServiceModule } from '@context/s3/simple-storage-service.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SensorModule,
    DatabaseModule,
    ProjectModule,
    RevitElementModule,
    DataProviderModule,
    EtlModule,
    MaterialModule,
    SimulationsModule,
    // SimpleStorageServiceModule, // Temporarily disabled - AWS not configured
  ],
})
export class AppModule {}
