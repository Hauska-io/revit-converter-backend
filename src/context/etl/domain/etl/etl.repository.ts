export const ETL_REPOSITORY = Symbol('EtlRepository');

export abstract class EtlRepository<InputType, OutputType> {
  //TODO: TYPE this file
  abstract extract(filePath: string): any;
  abstract transform(data: InputType[]): OutputType[];
  abstract load(data: OutputType[]): Promise<void>;
}
