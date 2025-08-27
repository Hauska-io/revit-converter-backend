export class Project {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly address: string,
    public readonly dataProviderId: string,
  ) {}
}
