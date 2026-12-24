import { Request } from 'express';
import { UserTokenInfo } from 'src/shared';

export type ControllerResponseReturn<ReturnData> = {
  data: ReturnData;
  message?: string;
};

export type AuthRequest = Request & {
  user: UserTokenInfo;
};
