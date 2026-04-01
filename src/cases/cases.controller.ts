import { Controller, Get, Post, Put, Param, Body, Req, UseGuards } from '@nestjs/common';
import { CasesService } from './cases.service';
import { AuthGuard } from '../auth/auth.guard';
import { AdminGuard } from '../auth/admin.guard';

@Controller()
export class CasesController {
  constructor(private svc: CasesService) {}

  @Get('my/cases')
  @UseGuards(AuthGuard)
  myCases(@Req() req: any) { return { data: this.svc.getMyCases(req.user.id) }; }

  @Get('my/cases/:id')
  @UseGuards(AuthGuard)
  myCase(@Param('id') id: string) { return { data: this.svc.getCase(id) }; }

  @Get('my/cases/:id/timeline')
  @UseGuards(AuthGuard)
  timeline(@Param('id') id: string) { return { data: this.svc.getTimeline(id) }; }

  @Get('my/cases/:id/documents')
  @UseGuards(AuthGuard)
  documents(@Param('id') id: string) { return { data: this.svc.getDocuments(id) }; }

  @Get('admin/cases')
  @UseGuards(AuthGuard, AdminGuard)
  allCases() { return { data: this.svc.getAllCases() }; }

  @Post('admin/cases')
  @UseGuards(AuthGuard, AdminGuard)
  createCase(@Body() body: any) { return { data: this.svc.createCase(body), success: true }; }

  @Post('admin/cases/:id/timeline')
  @UseGuards(AuthGuard, AdminGuard)
  addTimeline(@Param('id') id: string, @Body() body: any) { return { data: this.svc.addTimeline(id, body), success: true }; }
}
