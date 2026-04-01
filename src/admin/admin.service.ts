import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AdminService {
  constructor(private db: DatabaseService) {}

  getDashboard() {
    const d = this.db.getDb();
    return {
      total_consultations: (d.prepare('SELECT COUNT(*) as c FROM consultations').get() as any).c,
      pending: (d.prepare("SELECT COUNT(*) as c FROM consultations WHERE status = '미확인'").get() as any).c,
      total_cases: (d.prepare('SELECT COUNT(*) as c FROM cases').get() as any).c,
      total_attorneys: (d.prepare('SELECT COUNT(*) as c FROM attorneys WHERE is_active = 1').get() as any).c,
    };
  }

  getConsultations() {
    return this.db.getDb().prepare('SELECT * FROM consultations ORDER BY created_at DESC').all();
  }

  updateConsultation(id: string, data: any) {
    const sets: string[] = [];
    const vals: any[] = [];
    if (data.status) { sets.push('status = ?'); vals.push(data.status); }
    if (data.admin_memo !== undefined) { sets.push('admin_memo = ?'); vals.push(data.admin_memo); }
    if (sets.length === 0) return false;
    vals.push(id);
    this.db.getDb().prepare(`UPDATE consultations SET ${sets.join(', ')} WHERE id = ?`).run(...vals);
    return true;
  }

  updateHero(data: any) {
    const hero = this.db.getDb().prepare('SELECT id FROM hero_settings WHERE is_active = 1 LIMIT 1').get() as any;
    if (!hero) return false;
    this.db.getDb().prepare('UPDATE hero_settings SET main_copy=?, sub_copy=?, description=?, cta_text=? WHERE id=?').run(data.main_copy, data.sub_copy, data.description, data.cta_text, hero.id);
    return true;
  }

  updateSettings(data: Record<string, string>) {
    const now = new Date().toISOString();
    Object.entries(data).forEach(([key, value]) => {
      this.db.getDb().prepare('UPDATE site_settings SET value=?, updated_at=? WHERE key=?').run(value, now, key);
    });
    return true;
  }
}
