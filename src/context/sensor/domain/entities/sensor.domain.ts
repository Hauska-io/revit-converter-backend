import { AirSensorUnit } from '../enum/sensor.enum';
import { Location } from '../interfaces/sensor.interface';

export class Sensor {
  constructor(
    public readonly id: string,
    public readonly metaData: string,
    public readonly projectId: string,
    public readonly magnitude: string,
    public readonly location: Location,
    public readonly unitsMeasurements: AirSensorUnit[],
    public isIndoor: boolean,
    // public readonly timestamp: string,
  ) {}

  setIsIndoor(isIndoor: boolean): void {
    this.isIndoor = isIndoor;
  }

  setLocationName(locationName: string): void {
    this.location.name = locationName;
  }
}
