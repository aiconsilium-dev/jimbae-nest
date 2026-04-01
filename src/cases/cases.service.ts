import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as crypto from 'crypto';

@Injectable()
export class CasesService {
  constructor(private db: DatabaseService) {}

  getMyCases(userId: string) {
    return this.db.getDb().prepare('SELECT * FROM cases WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  }

  getCase(id: string) {
    return this.db.getDb().prepare('SELECT * FROM cases WHERE id = ?').get(id);
  }

  getTimeline(caseId: string) {
    return this.db.getDb().prepare('SELECT * FROM case_timeline WHERE case_id = ? ORDER BY date').all(caseId);
  }

  getDocuments(caseId: string) {
    return this.db.getDb().prepare('SELECT * FROM case_documents WHERE case_id = ? ORDER BY created_at DESC').all(caseId);
  }

  getAllCases() {
    return this.db.getDb().prepare('SELECT * FROM cases ORDER BY created_at DESC').all();
  }

  createCase(data: any) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.db.getDb().prepare('INSERT INTO cases (id, user_id, consultation_id, attorney_id, property_type, property_address, tenant_name, monthly_rent, deposit, overdue_months, started_at, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(id, data.user_id, data.consultation_id, data.attorney_id, data.property_type, data.property_address, data.tenant_name, data.monthly_rent, data.deposit, data.overdue_months, now, now);
    return { id };
  }

  addTimeline(caseId: string, data: any) {
    const id = crypto.randomUUID();
    this.db.getDb().prepare('INSERT INTO case_timeline (id, case_id, stage, title, description, date, created_at) VALUES (?,?,?,?,?,?,?)').run(id, caseId, data.stage, data.title, data.description, data.date || new Date().toISOString().slice(0,10), new Date().toISOString());
    return { id };
  }
}
