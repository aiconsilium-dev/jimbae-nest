import { Controller, Get, Post, Body, Param, HttpException, HttpStatus } from '@nestjs/common';
import { PublicService } from './public.service';

@Controller()
export class PublicController {
  constructor(private svc: PublicService) {}

  @Get('content/:type')
  getContent(@Param('type') type: string) {
    const data = this.svc.getContent(type);
    if (data === null) throw new HttpException({ error: '알 수 없는 콘텐츠 유형' }, HttpStatus.BAD_REQUEST);
    return { data };
  }

  @Get('settings')
  getSettings() { return { data: this.svc.getSettings() }; }

  @Post('consultations')
  create(@Body() body: any) {
    if (!body.name || !body.phone) throw new HttpException({ error: '이름과 연락처는 필수입니다' }, HttpStatus.BAD_REQUEST);
    return { data: this.svc.createConsultation(body), success: true };
  }
}
