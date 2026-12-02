import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserTokenInfo } from 'src/shared';
import { parseMs } from './utils';

type RefreshTokenPayload = Omit<UserTokenInfo, 'iat' | 'exp'>;

@Injectable()
export class RefreshTokenService {
  private jwt: JwtService;
  private secret: string;
  private expiresIn: number;

  constructor(private configService: ConfigService) {
    const secret = this.configService.get<string>('REFRESH_TOKEN_SECRET');
    if (!secret) throw new Error('REFRESH_TOKEN_SECRET is not set');
    this.secret = secret;

    const expiration =
      this.configService.get<string>('REFRESH_TOKEN_EXPIRATION_MS') || '7d';
    this.expiresIn = parseMs(expiration, 'REFRESH_TOKEN_EXPIRATION_MS');

    this.jwt = new JwtService({
      secret: this.secret,
      signOptions: { expiresIn: this.expiresIn },
    });
  }

  async signAsync(payload: RefreshTokenPayload) {
    return this.jwt.signAsync(payload);
  }

  verify(token: string) {
    return this.jwt.verify(token, {
      secret: this.secret,
    });
  }
  decode(token: string): UserTokenInfo {
    return this.jwt.decode<UserTokenInfo>(token);
  }
}
