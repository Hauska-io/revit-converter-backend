import { JsonBColumn } from '@common/interfaces/jsonb-column.interface';

export interface PatchDto {
  materialProperties?: JsonBColumn;
  metadata?: JsonBColumn;
}
