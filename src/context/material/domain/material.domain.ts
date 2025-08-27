import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';

export class Material {
  constructor(
    public readonly id: string,
    public readonly materialProperties: JsonBColumn,
    public readonly metadata: JsonBColumn,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
