import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function OnlyOneField(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'onlyOneField',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(_: any, args: ValidationArguments) {
          const object = args.object as Record<string, any>;
          const definedFields = Object.values(object).filter((value) => value !== undefined);
          return definedFields.length <= 1;
        },
        defaultMessage(args: ValidationArguments) {
          return `Only one filter can be provided: ${Object.keys(args.object).join(', ')}`;
        },
      },
    });
  };
}
