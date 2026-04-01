import { Controller, Get, Put, Param, Body, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AuthGuard } from '../auth/auth.guard';
import { AdminGuard } from '../auth/admin.guard';

@Controller('admin')
@UseGuards(AuthGuard, AdminGuard)
export class AdminController {
  constructor(private svc: AdminService) {}

  @Get('dashboard')
  dashboard() { return { data: this.svc.getDashboard() }; }

  @Get('consultations')
  consultations() { return { data: this.svc.getConsultations() }; }

  @Put('consultations/:id')
  updateConsultation(@Param('id') id: string, @Body() body: any) {
    this.svc.updateConsultation(id, body);
    return { success: true };
  }

  @Put('hero')
  updateHero(@Body() body: any) {
    this.svc.updateHero(body);
    return { success: true };
  }

  @Put('settings')
  updateSettings(@Body() body: any) {
    this.svc.updateSettings(body);
    return { success: true };
  }
}
