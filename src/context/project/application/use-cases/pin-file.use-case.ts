import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FxLandPinResponse } from '../interfaces/ipfs-pin-response.interface';

@Injectable()
export class PinFileUseCase {
  constructor(private readonly configService: ConfigService) {}

  async execute(cid: string, name: string): Promise<FxLandPinResponse> {
    const fxLandBaseUrl = this.configService.getOrThrow<string>('FX_LAND_BASE_URL');
    const authToken = this.configService.getOrThrow<string>('FX_LAND_AUTH_TOKEN');

    const payload = { cid, name };
    const response = await fetch(`${fxLandBaseUrl}/pins`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new InternalServerErrorException(`Pinning failed: ${response.statusText}`);
    }

    const data = (await response.json()) as FxLandPinResponse;
    return data;
  }
}
