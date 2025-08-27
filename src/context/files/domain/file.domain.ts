export class File {
  constructor(
    public readonly id: string,
    public readonly originalName: string,
    public readonly extension: string,
    public readonly cid: string,
    public readonly projectId: string,
    public readonly rawResponse: string,
    public readonly ipfsRawResponse: string,
    public readonly type: FileType,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}

export enum FileType {
  METADATA = 'metadata',
  MODEL = 'model',
  SIMULATION_RESULT = 'simulation_result',
}
