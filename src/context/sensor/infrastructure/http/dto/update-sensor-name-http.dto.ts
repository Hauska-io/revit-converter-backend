import { UpdateSensorNameDto } from '@context/sensor/application/dto/update-sensor-name.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class UpdateSensorNameHttpDto implements UpdateSensorNameDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({
      description: 'New name for the sensor location',
      example: 'YARD_EMY',
    })
    locationName: string;
  }