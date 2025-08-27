export interface SensorData {
  deviceId: string;
  projectId: string;
  timestamp: Date; // ISO 8601
  measurements: {
    temperature: {
      value: number;
      unit: string;
    };
    humidity: {
      value: number;
      unit: string;
    };
    pressure: {
      value: number;
      unit: string;
    };
  };
  metadata: {
    // location: {
    //   name: string;
    //   latitude: number;
    //   longitude: number;
    //   altitude: number;
    // };
    source: string;
  };
}
