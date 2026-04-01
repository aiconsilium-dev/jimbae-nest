import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as crypto from 'crypto';

@Injectable()
export class PublicService {
  constructor(private db: DatabaseService) {}

  getContent(type: string) {
    const map: Record<string, string> = { services: 'services', faqs: 'faqs', attorneys: 'attorneys', pricing: 'pricing', cases: 'success_cases', hero: 'hero_settings', process: 'process_steps' };
    const table = map[type];
    if (!table) return null;
    if (type === 'hero') return this.db.getDb().prepare(`SELECT * FROM ${table} WHERE is_active = 1 LIMIT 1`).get();
    const order = ['faqs','services','process'].includes(type) ? 'ORDER BY sort_order' : '';
    return this.db.getDb().prepare(`SELECT * FROM ${table} WHERE ${type === 'process' ? '1=1' : '1=1'} ${order}`).all();
  }

  getSettings() {
    return this.db.getDb().prepare('SELECT key, value FROM site_settings').all();
  }

  createConsultation(data: any) {
    const id = crypto.randomUUID();
    this.db.getDb().prepare('INSERT INTO consultations (id, name, phone, email, property_type, property_address, description, source, created_at) VALUES (?,?,?,?,?,?,?,?,?)').run(id, data.name, data.phone, data.email || null, data.property_type, data.property_address || null, data.description || null, data.source || 'web', new Date().toISOString());
    return { id };
  }
}
