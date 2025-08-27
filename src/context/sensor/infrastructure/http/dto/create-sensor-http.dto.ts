import { IsNotEmpty, IsString, ValidateNested, IsNumber, IsObject, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CreateSensorDto, LocationDto } from '@context/sensor/application/dto/create-sensor.dto';
import { ProjectExists } from '@context/common/validators/project-exists.decorator';
import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { AirSensorUnit } from '@context/sensor/domain/enum/sensor.enum';

export class LocationHttpDto implements LocationDto {
  @ApiProperty({ description: 'Name of the location', example: 'Room 101' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Latitude of the location', example: 40.7128 })
  @IsNotEmpty()
  @IsNumber()
  latitude: number;

  @ApiProperty({ description: 'Longitude of the location', example: -74.006 })
  @IsNotEmpty()
  @IsNumber()
  longitude: number;

  @ApiProperty({ description: 'Altitude of the location', example: 15.5 })
  @IsNotEmpty()
  @IsNumber()
  altitude: number;
}
export class CreateSensorHttpDto implements CreateSensorDto {
  @ApiProperty({
    description: 'Metadata for the sensor',
    example: '{"model": "SENSOR MK9", "type": "temperature"}',
  })
  @IsNotEmpty()
  @IsObject()
  metaData: JsonBColumn;

  @ApiProperty({
    description: 'The type of measurement this sensor records',
    example: 'temperature',
  })
  @IsNotEmpty()
  @IsString()
  magnitude: string;

  @ApiProperty({
    description: 'Units of measurement for the sensor',
    example: AirSensorUnit.Temperature,
    enum: AirSensorUnit,
    enumName: 'Category',
  })
  @IsNotEmpty()
  @IsEnum(AirSensorUnit, {
    message: ' unitsMeasurements must be a valid AirSensorUnit enum value',
    each: true,
  })
  unitsMeasurements: AirSensorUnit[];

  @ApiProperty({
    description: 'The UUID of the project this sensor belongs to',
    example: 'd7597063-587d-4763-8216-838ddaee68f9',
  })
  @IsString()
  @ProjectExists()
  projectId: string;

  @ApiProperty({
    description: 'Location details of the sensor',
    example: {
      name: 'Room 101',
      latitude: 40.7128,
      longitude: -74.006,
      altitude: 15.5,
    },
  })
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => LocationHttpDto)
  location: LocationHttpDto;
}
