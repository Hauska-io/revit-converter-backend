import { Body, Controller, HttpCode, Param, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { PatchHttpDto } from './dto/patch-http.dto';
import { PatchMaterialUseCase } from '@context/material/application/patch-material.use-case';

@ApiTags('Materials')
@Controller('materials')
export class MaterialController {
  constructor(private readonly patchMaterialUseCase: PatchMaterialUseCase) {}

  @Patch(':id')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Patch a material',
  })
  @ApiBody({ type: PatchHttpDto })
  async update(@Param('id') id: string, @Body() body: PatchHttpDto) {
    return await this.patchMaterialUseCase.execute(id, body);
  }
}
