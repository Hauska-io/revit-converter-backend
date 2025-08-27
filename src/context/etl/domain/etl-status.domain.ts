export class EtlStatus {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly status: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
