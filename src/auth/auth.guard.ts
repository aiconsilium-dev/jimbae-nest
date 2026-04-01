import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService) {}
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new UnauthorizedException({ error: '인증 토큰이 필요합니다' });
    const user = this.auth.verify(token);
    if (!user) throw new UnauthorizedException({ error: '유효하지 않은 토큰' });
    req.user = user;
    return true;
  }
}
