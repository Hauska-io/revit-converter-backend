import { Inject, Injectable } from '@nestjs/common';
import { CreateRevitElementInput } from '@context/revit-elements/application/use-cases/create-revit-element.dto';
import { MaterialEntity } from '@context/material/infrastructure/persistence/material.entity';
import { Repository } from 'typeorm';
import {
  REVIT_ELEMENT_REPOSITORY,
  RevitElementRepository,
} from '@context/revit-elements/domain/repository/revit-element.repository';
import {
  POSTGRES_SENSOR_REPOSITORY,
  RealSensorRepository,
} from '@context/sensor/domain/repository/real-sensor.repository';
import { Sensor } from '@context/sensor/domain/entities/sensor.domain';
import { RevitElement } from '@context/revit-elements/domain/entities/revit-elements.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CreateRevitElementUseCase {
  constructor(
    @Inject(REVIT_ELEMENT_REPOSITORY)
    private readonly revitElementRepository: RevitElementRepository,

    @InjectRepository(MaterialEntity)
    private readonly materialRepo: Repository<MaterialEntity>,

    @Inject(POSTGRES_SENSOR_REPOSITORY)
    private readonly sensorRepo: RealSensorRepository,
  ) {}

  async execute(input: CreateRevitElementInput): Promise<RevitElement> {
    const { uniqueId, category, revitElementMetadata, linkedSensorIds, modelId, materials } = input;

    const sensors = await this.sensorRepo.getSensorsById(linkedSensorIds);
    const sensorIds = sensors.map((sensor: Sensor) => sensor.id);

    const savedMaterials: MaterialEntity[] = [];

    for (const material of materials) {
      const materialEntity = this.materialRepo.create({
        materialProperties: material.materialProperties,
        materialMetadata: material.materialMetadata,
      });
      const savedMaterial = await this.materialRepo.save(materialEntity);
      savedMaterials.push(savedMaterial);
    }

    const revitElement = await this.revitElementRepository.createRevitElement(
      uniqueId,
      category,
      savedMaterials,
      revitElementMetadata,
      sensorIds,
      modelId,
    );

    return revitElement;
  }
}
// / this case should return the following response
// {
//   "code": 201,
//   "data": [
//     {
//       "id": "17298c4f-dba9-40cd-88c9-7e33cac25a50",
//       "metadata": {
//         "thermalExpansionCoefficient": 0.000012
//       },
//       "category": "Walls",
//       "elementId": "24c1ecf4-127d-4525-948a-9f999b5bc5ef",
//       "modelId": "25ecf74d-e275-45b7-8788-08349a719b30",
//       "sensors": [
//         {
//           "id": "1afc1c91-7b64-4170-a8f0-9d91b87490db",
//           "metaData": {
//             "type": "temperature",
//             "model": "SENSOR MK9"
//           },
//           "magnitude": "temperature",
//           "unitsMeasurements": [
//             "C",
//             "%",
//             "hPa"
//           ],
//           "location": {
//             "name": "bath_EMY",
//             "altitude": 15.5,
//             "latitude": 40.7128,
//             "longitude": -74.006
//           },
//           "project_id": "8c9daeee-0e3e-4084-9a8d-8bc32106c8fa"
//         }
//       ],
//       "material": {
//         "id": "3e0f2c4f-dd4b-4d77-b5b0-756b350ed598",
//         "materialProperties": {
//           "friction": 0.5,
//           "density": 2500
//         },
//         "materialMetadata": {
//           "thermalExpansionCoefficient": 0.000012
//         },
//         "created_at": "2025-06-17T19:12:26.076Z",
//         "updated_at": "2025-06-17T19:12:26.076Z"
//       },
//       "createdAt": "2025-06-17T19:12:26.087Z",
//       "updatedAt": "2025-06-17T19:12:26.087Z"
//     }
//   ]
// }
