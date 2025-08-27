export class ProviderAEnvironmentalData {
  constructor(
    public time: string, // e.g., "2019-03-21 13:00:00"
    //public garg_avg_value: number, // Average GARG value
    public temp: number, // Temperature in degrees (Celsius?)
    public humid: number, // Humidity percentage
    public pressure: number, // Atmospheric pressure in hPa
    public sensorId: string, // Atmospheric pressure in hPa
  ) {}
}
