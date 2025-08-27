import { UpdateSensorLocationDto } from '@context/sensor/application/dto/update-sensor-location.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateSensorLocationHttpDto implements UpdateSensorLocationDto {
  @IsBoolean()
  @ApiProperty({
    description: 'Sets whether the sensor is indoors or outdoors',
    example: 'true',
  })
  isIndoor: boolean;
}
