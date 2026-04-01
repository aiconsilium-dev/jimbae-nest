import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(private db: DatabaseService) {}

  login(phone: string, password: string) {
    const user = this.db.getDb().prepare('SELECT * FROM users WHERE phone = ?').get(phone) as any;
    if (!user || !bcrypt.compareSync(password, user.password_hash)) return null;
    const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });
    return { token, user: { id: user.id, name: user.name, role: user.role } };
  }

  verify(token: string) {
    try { return jwt.verify(token, process.env.JWT_SECRET || 'secret') as any; } catch { return null; }
  }
}
