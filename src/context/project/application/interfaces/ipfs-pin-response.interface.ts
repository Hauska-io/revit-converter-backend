export interface IpfsPinInfoDto {
  status_details: string;
}

export interface IpfsPin {
  cid: string;
  name: string;
}

export interface FxLandPinResponse {
  requestid: string;
  status: string;
  created: string; // ISO 8601 timestamp
  pin: IpfsPin;
  delegates: string[];
  info: IpfsPinInfoDto;
}
