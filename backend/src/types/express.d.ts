import { UserTokenInfo } from 'src/shared';

declare global {
  namespace Express {
    interface Request {
      user?: UserTokenInfo;
      accessToken?: string;
    }
  }
}

export {};
