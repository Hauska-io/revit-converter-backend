import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { AirSensorUnit } from '@context/sensor/domain/enum/sensor.enum';

export class CreateSensorDto {
  metaData: JsonBColumn;
  magnitude: string;
  unitsMeasurements: AirSensorUnit[];
  projectId: string;
  location: LocationDto;
}

export class LocationDto {
  name: string;
  latitude: number;
  longitude: number;
  altitude: number;
}
