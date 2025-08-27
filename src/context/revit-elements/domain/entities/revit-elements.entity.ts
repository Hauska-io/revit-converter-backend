import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';
import { Category } from './category.enum';

export class RevitElement {
  constructor(
    public readonly id: string,
    public readonly uniqueId: string,
    public readonly modelId: string,
    public readonly category: Category,
    public readonly metadata: JsonBColumn,
    // public readonly updatedAt: Date,
    // public readonly createdAt: Date,
  ) {}
}
