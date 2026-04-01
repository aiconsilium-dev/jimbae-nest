import { Injectable, OnModuleInit } from '@nestjs/common';
import Database from 'better-sqlite3';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import * as path from 'path';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private db: Database.Database;

  onModuleInit() {
    this.db = new Database(path.join(process.cwd(), 'jimbae.db'));
    this.db.pragma('journal_mode = WAL');
    this.createTables();
    this.seed();
  }

  getDb(): Database.Database {
    return this.db;
  }

  private createTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT, phone TEXT UNIQUE, email TEXT, kakao_id TEXT, role TEXT DEFAULT 'client', password_hash TEXT, created_at TEXT, updated_at TEXT);
      CREATE TABLE IF NOT EXISTS consultations (id TEXT PRIMARY KEY, user_id TEXT, name TEXT, phone TEXT, email TEXT, property_type TEXT, property_address TEXT, description TEXT, status TEXT DEFAULT '미확인', admin_memo TEXT, source TEXT DEFAULT 'web', created_at TEXT);
      CREATE TABLE IF NOT EXISTS cases (id TEXT PRIMARY KEY, user_id TEXT, consultation_id TEXT, attorney_id TEXT, case_number TEXT, court TEXT, property_type TEXT, property_address TEXT, tenant_name TEXT, monthly_rent INTEGER, deposit INTEGER, overdue_months INTEGER, status TEXT DEFAULT '상담', fee_amount INTEGER DEFAULT 2200000, fee_paid INTEGER DEFAULT 0, started_at TEXT, completed_at TEXT, created_at TEXT);
      CREATE TABLE IF NOT EXISTS case_timeline (id TEXT PRIMARY KEY, case_id TEXT, stage TEXT, title TEXT, description TEXT, date TEXT, created_at TEXT);
      CREATE TABLE IF NOT EXISTS case_documents (id TEXT PRIMARY KEY, case_id TEXT, doc_type TEXT, file_name TEXT, file_url TEXT, file_size INTEGER, uploaded_by TEXT, created_at TEXT);
      CREATE TABLE IF NOT EXISTS attorneys (id TEXT PRIMARY KEY, name TEXT, title TEXT, education TEXT, career TEXT, photo_url TEXT, sort_order INTEGER, is_active INTEGER DEFAULT 1);
      CREATE TABLE IF NOT EXISTS services (id TEXT PRIMARY KEY, title TEXT, description TEXT, targets TEXT, sort_order INTEGER, is_active INTEGER DEFAULT 1);
      CREATE TABLE IF NOT EXISTS success_cases (id TEXT PRIMARY KEY, category TEXT, title TEXT, description TEXT, region TEXT, duration_days INTEGER, strategy TEXT, is_published INTEGER DEFAULT 1, published_at TEXT);
      CREATE TABLE IF NOT EXISTS faqs (id TEXT PRIMARY KEY, question TEXT, answer TEXT, sort_order INTEGER, is_active INTEGER DEFAULT 1);
      CREATE TABLE IF NOT EXISTS pricing (id TEXT PRIMARY KEY, plan_name TEXT, price INTEGER, includes TEXT, note TEXT, is_active INTEGER DEFAULT 1);
      CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT);
      CREATE TABLE IF NOT EXISTS hero_settings (id TEXT PRIMARY KEY, main_copy TEXT, sub_copy TEXT, description TEXT, cta_text TEXT, bg_image_url TEXT, is_active INTEGER DEFAULT 1);
      CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY, case_id TEXT, user_id TEXT, amount INTEGER, method TEXT, status TEXT DEFAULT '대기', paid_at TEXT, created_at TEXT);
      CREATE TABLE IF NOT EXISTS process_steps (id TEXT PRIMARY KEY, step_number INTEGER, title TEXT, description TEXT, legal_basis TEXT, sort_order INTEGER);
      CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, user_id TEXT, case_id TEXT, type TEXT, title TEXT, content TEXT, is_sent INTEGER DEFAULT 0, sent_at TEXT, created_at TEXT);
    `);
  }

  private seed() {
    const existing = this.db.prepare('SELECT COUNT(*) as c FROM users').get() as any;
    if (existing.c > 0) return;

    const uid = () => crypto.randomUUID();
    const now = new Date().toISOString();
    const hash = bcrypt.hashSync('admin1234', 10);

    // Admin
    this.db.prepare('INSERT INTO users VALUES (?,?,?,?,?,?,?,?,?)').run(uid(), '관리자', '010-0000-0000', 'admin@jimbae.kr', null, 'admin', hash, now, now);

    // Attorneys
    this.db.prepare('INSERT INTO attorneys VALUES (?,?,?,?,?,?,?,?)').run(uid(), '신동운', '대표변호사', '서울대학교 법학전문대학원', '대법원 국선변호인\nHUG 전세피해지원 변호사\n인하대학교 법률 강의', null, 1, 1);
    this.db.prepare('INSERT INTO attorneys VALUES (?,?,?,?,?,?,?,?)').run(uid(), '김치현', '파트너변호사', 'KAIST 경영공학 / 고려대 법학전문대학원', '삼성전자 법무팀 출신\n부동산 데이터 분석 전문\nLegalTech 자문위원', null, 2, 1);

    // Services
    const svcs = [['주택 명도','아파트, 빌라, 원룸, 다가구, 오피스텔의 월세 미납 및 계약 만료 퇴거','["아파트/빌라","원룸/다가구","오피스텔","월세 미납","계약만료"]',1],['상가 명도','상가, 사무실, 점포 등 상업용 부동산 명도 처리','["상가/점포","사무실/공장","무단 전대","계약위반"]',2],['토지 명도','토지, 농지의 불법 점유 및 무단 사용에 대한 명도','["토지/농지","무단 점유","경매 후 인도"]',3],['특수 명도','상속, 공유자 분쟁, 경매 낙찰 후 인도 등 특수한 상황','["상속 분쟁","공유자 분쟁","경매 낙찰"]',4]];
    svcs.forEach(s => this.db.prepare('INSERT INTO services VALUES (?,?,?,?,?,?)').run(uid(), s[0], s[1], s[2], s[3], 1));

    // FAQs
    const faqs = [['명도소송은 얼마나 걸리나요?','평균 3~6개월입니다. 재판부와 피고의 대응에 따라 달라질 수 있습니다.',1],['세입자가 잠적한 경우에도 가능한가요?','네, 공시송달 제도를 활용하여 소송을 진행할 수 있습니다.',2],['소송 비용은 누가 부담하나요?','민사소송법에 따라 패소자가 부담합니다. 승소 시 소송비용확정신청 가능합니다.',3],['강제집행까지 가는 경우가 많나요?','실제 강제집행은 약 5% 내외입니다. 대부분 판결 후 자진 퇴거합니다.',4],['내용증명을 꼭 보내야 하나요?','필수는 아니지만, 증거 확보와 의지 표명 효과가 있어 실무적으로 권장합니다.',5]];
    faqs.forEach(f => this.db.prepare('INSERT INTO faqs VALUES (?,?,?,?,?)').run(uid(), f[0], f[1], f[2], 1));

    // Success cases
    const cases = [['주택','서울 강남구 원룸 월세 미납','8개월 미납, 92일 만에 명도 완료','서울',92,'가처분 신속 처리'],['상가','인천 부평구 상가 계약만료','계약 만료 후 퇴거 거부, 가처분+본안 진행','인천',105,'임대차 종료 입증'],['주택','경기 수원시 빌라 불법 점유','임대차 종료 후 무단 거주, 강제집행까지','경기',118,'공시송달 활용'],['토지','충남 천안시 농지 무단 경작','토지 반환 소송, 판결 후 자진 퇴거','충남',85,'소유권 입증'],['상가','서울 마포구 사무실 명도','임대료 6개월 미납, 가처분 후 합의','서울',67,'조기 합의 유도'],['주택','경기 성남시 오피스텔 퇴거','계약 위반 세입자 명도, 88일 완료','경기',88,'계약 위반 입증']];
    cases.forEach(c => this.db.prepare('INSERT INTO success_cases VALUES (?,?,?,?,?,?,?,?,?)').run(uid(), c[0], c[1], c[2], c[3], c[4], c[5], 1, now));

    // Pricing
    this.db.prepare('INSERT INTO pricing VALUES (?,?,?,?,?,?)').run(uid(), '짐빼 플랜', 2200000, '["사안 검토 및 전략 수립","변호사 명의 내용증명 발송","부동산점유이전금지가처분 신청","명도소송 본안 (변호사 직접 출석)","미납월세 및 부당이득 청구","의뢰인 전용 진행상황 포털","소송비용 확정신청"]', '부가세 별도 · 성공보수 없음', 1);

    // Process steps
    const steps = [[1,'상담','사안 검토 및 전략 수립. 카카오톡 또는 전화 상담.','임대차계약법, 민법 제623조'],[2,'가처분 신청','부동산점유이전금지가처분 신청. 점유 이전 방지.','민사집행법 제300조'],[3,'본안 소송','명도소송 본안 진행. 변호사 직접 법원 출석.','민법 제213조, 제211조'],[4,'강제집행','판결 확정 후 강제집행. 집행관 통한 인도.','민사집행법 제136~138조']];
    steps.forEach(s => this.db.prepare('INSERT INTO process_steps VALUES (?,?,?,?,?,?)').run(uid(), s[0], s[1], s[2], s[3], s[0]));

    // Hero
    this.db.prepare('INSERT INTO hero_settings VALUES (?,?,?,?,?,?,?)').run(uid(), '상담은 길게,', '소송은 짧게.', '월세 미납, 계약 만료 — 명도소송 전문 변호사가 처음부터 끝까지', '카카오톡 상담하기', null, 1);

    // Site settings
    const settings = [['firm_name','법무법인 인성파트너스'],['phone','0507-1492-2030'],['email','shindw@snu.ac.kr'],['address','서울특별시 영등포구 양평로 144 온스퀘어빌딩 2층'],['kakao_url','']];
    settings.forEach(s => this.db.prepare('INSERT INTO site_settings VALUES (?,?,?)').run(s[0], s[1], now));

    // Sample consultations
    const consults = [['박건물','010-1234-5678','주택','서울 강남구 역삼동','월세 8개월 미납, 연락 두절'],['이상가','010-2345-6789','상가','인천 부평구 부평동','계약 만료 후 퇴거 거부'],['최토지','010-3456-7890','토지','충남 천안시','농지 무단 경작 3년째'],['김임대','010-4567-8901','주택','경기 수원시','불법 점유, 연락 안 됨'],['정세입','010-5678-9012','상가','서울 마포구','임대료 6개월 미납']];
    const statuses = ['미확인','미확인','미확인','상담중','수임완료'];
    consults.forEach((c, i) => this.db.prepare('INSERT INTO consultations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(uid(), null, c[0], c[1], null, c[2], c[3], c[4], statuses[i], null, 'web', now));

    console.log('시드 데이터 투입 완료');
  }
}
