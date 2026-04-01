import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  login(@Body() body: { phone: string; password: string }) {
    const result = this.auth.login(body.phone, body.password);
    if (!result) throw new HttpException({ error: '인증 실패' }, HttpStatus.UNAUTHORIZED);
    return { data: result };
  }
}
