import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { JwtPayloadType } from '../../shared/types/auth/jwt-payload.type';
import { OrNeverType } from '../../shared/types/or-never.type';
import { CacheService } from 'src/core/cache/cache.service';
import { formatString } from 'src/shared/utils/string';
import { CACHE_KEY_AUTH } from 'src/shared/constants';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private cacheService: CacheService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('auth.secret'),
    });
  }

  public async validate(
    payload: JwtPayloadType,
  ): Promise<OrNeverType<JwtPayloadType>> {
    if (!payload.id) {
      throw new UnauthorizedException();
    }

    const isSessionExist = await this.cacheService.get(
      formatString(CACHE_KEY_AUTH.SESSION, payload.id),
    );
    if (!isSessionExist) {
      throw new UnauthorizedException('Session is invalid, please relogin');
    }

    return payload;
  }
}
