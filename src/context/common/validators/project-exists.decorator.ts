import { registerDecorator, ValidationOptions } from 'class-validator';
import { ProjectExistsValidator } from './project-exists.validator';

export function ProjectExists(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'ProjectExists',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: ProjectExistsValidator,
    });
  };
}
