import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { TokenExpiredError } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import {
  ACCESS_TOKEN_NAME,
  REFRESH_TOKEN_NAME,
  setAccessTokenCookieData,
} from './utils';

@Injectable()
export class RefreshTokenMiddleware implements NestMiddleware {
  constructor(private authService: AuthService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const accessToken = req.cookies[ACCESS_TOKEN_NAME];
    const refreshToken = req.cookies[REFRESH_TOKEN_NAME];
    if (!accessToken && refreshToken) {
      try {
        const payload = await this.authService.decodeRefreshToken(refreshToken);
        if (!payload) throw new UnauthorizedException('Invalid refresh token');
        const newToken = await this.authService.refreshToken(payload);

        setAccessTokenCookieData(res, newToken);

        req.accessToken = newToken;
        return next();
      } catch {
        throw new UnauthorizedException('Invalid refresh token');
      }
    }

    if (accessToken) {
      try {
        this.authService.verifyToken(accessToken);
        return next();
      } catch (err) {
        if (err instanceof TokenExpiredError && refreshToken) {
          try {
            const newToken = await this.authService.refreshToken(refreshToken);
            res.cookie(ACCESS_TOKEN_NAME, newToken, {
              httpOnly: true,
              sameSite: 'strict',
              secure: process.env.NODE_ENV === 'production',
            });

            req.accessToken = newToken;
            return next();
          } catch {
            throw new UnauthorizedException('Invalid refresh token');
          }
        }

        throw new UnauthorizedException();
      }
    }

    return next();
  }
}
