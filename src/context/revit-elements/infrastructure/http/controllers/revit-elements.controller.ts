import { Controller, Body, Post, HttpCode, Get, Patch, Param, Put, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiQuery } from '@nestjs/swagger';
import { CreateRevitElementHttpDto } from '@context/revit-elements/infrastructure/http/dto/create-revit-element-http.dto';
import { CreateRevitElementUseCase } from '@context/revit-elements/application/use-cases/create-revit-element.use-case';
import { GetRevitElementsUseCase } from '@context/revit-elements/application/use-cases/get-revit-elements.use-case';
import { PatchRevitElementUseCase } from '@context/revit-elements/application/use-cases/patch-revit-element.use-case';
import { PatchRevitElementHttpDto } from '../patch-revit-element-http.dto';
import { AssignMaterialToElementHttpDto } from '../dto/reassign-material-http.dto';
import { ReassignMaterialUseCase } from '@context/revit-elements/application/use-cases/reassign-material.use-case';

@ApiTags('Revit elements')
@Controller('revit-elements')
export class ProjectController {
  constructor(
    private readonly createRevitElement: CreateRevitElementUseCase,
    private readonly getRevitElements: GetRevitElementsUseCase,
    private readonly patchRevitElement: PatchRevitElementUseCase,
    private readonly reassignMaterial: ReassignMaterialUseCase,
  ) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({
    summary: 'Create a revit element and relationship with a sensor',
  })
  @ApiBody({ type: CreateRevitElementHttpDto })
  post(@Body() body: CreateRevitElementHttpDto) {
    return this.createRevitElement.execute(body);
  }

  @Get()
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all revit elements filtered by project' })
  @ApiQuery({ name: 'projectId', required: true, type: String, description: 'Project ID' })
  getAll(@Query('projectId') projectId: string) {
    return this.getRevitElements.execute(projectId);
  }

  @Patch(':id')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Patch a revit element',
  })
  @ApiBody({ type: PatchRevitElementHttpDto })
  update(@Param('id') id: string, @Body() body: PatchRevitElementHttpDto) {
    return this.patchRevitElement.execute(id, body);
  }

  @Put('material')
  @HttpCode(200)
  @ApiOperation({ summary: 'Assign material to a Revit element' })
  @ApiBody({ type: AssignMaterialToElementHttpDto })
  async assignMaterial(@Body() body: AssignMaterialToElementHttpDto) {
    const { elementId, materialId } = body;
    await this.reassignMaterial.execute(elementId, materialId);
    return 'Reassigned material';
  }
}
