// src/common/validation/validation.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { ProjectModule } from '@context/project/project.module';
import { ProjectExistsValidator } from './project-exists.validator';

@Module({
  imports: [forwardRef(() => ProjectModule)],
  providers: [ProjectExistsValidator],
  exports: [ProjectExistsValidator],
})
export class ValidationModule {}
