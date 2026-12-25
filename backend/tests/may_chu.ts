import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const GOC = join(import.meta.dirname, '../..')
const EXE = join(GOC, '.pb', process.platform === 'win32' ? 'pocketbase.exe' : 'pocketbase')

export type KQ = { s: number; j: any }
export type May = (m: string, duong: string, body?: unknown, h?: Record<string, string>) => Promise<KQ>

const congTrong = () => new Promise<number>((ok) => {
  const s = createServer().listen(0, '127.0.0.1', () => { const p = (s.address() as any).port; s.close(() => ok(p)) })
})

export async function khoiDong(giaoDien?: string) {
  const dir = mkdtempSync(join(tmpdir(), 'tiem-'))
  const chung = ['--dir', dir, '--hooksDir', join(GOC, 'backend/pb_hooks'), '--migrationsDir', join(GOC, 'backend/pb_migrations')]
  execFileSync(EXE, ['superuser', 'upsert', 'goc@test.local', 'matkhau12345', ...chung], { stdio: 'pipe' })
  const url = `http://127.0.0.1:${await congTrong()}`
  const p = spawn(EXE, ['serve', '--http', url.slice(7), '--automigrate=false', ...(giaoDien ? ['--publicDir', giaoDien] : []), ...chung], { stdio: 'pipe' })
  let log = ''
  p.stdout.on('data', (d) => (log += d)); p.stderr.on('data', (d) => (log += d))
  for (let i = 0; ; i++) {
    try { if ((await fetch(url + '/api/health')).ok) break } catch {}
    if (i > 100) throw new Error('PocketBase không chạy: ' + log)
    await new Promise((r) => setTimeout(r, 100))
  }
  const goi = (token?: string): May => async (m, duong, body, h = {}) => {
    const r = await fetch(url + duong, {
      method: m, redirect: 'manual', body: body === undefined ? undefined : JSON.stringify(body),
      headers: { 'content-type': 'application/json', ...(token ? { authorization: token } : {}), ...h }
    })
    return { s: r.status, j: await r.json().catch(() => null) }
  }
  let may = 0 // mỗi lần đăng nhập là một máy khác, không đụng giới hạn dò mật khẩu
  const vao = async (bang: string, identity: string) => {
    const r = await goi()('POST', `/api/collections/${bang}/auth-with-password`, { identity, password: 'matkhau12345' }, bang === 'users' ? { 'CF-Connecting-IP': `10.0.0.${++may}` } : {})
    if (r.s !== 200) throw new Error('Đăng nhập lỗi ' + r.s + ' ' + log.slice(-2000))
    return r.j.token as string
  }
  const goc = goi(await vao('_superusers', 'goc@test.local'))
  for (const [username, name] of [['me', 'Mẹ'], ['ba', 'Ba'], ['chu', 'Chủ tiệm']]) {
    const r = await goc('POST', '/api/collections/users/records', { username, name, la_admin: username === 'chu', password: 'matkhau12345', passwordConfirm: 'matkhau12345' })
    if (r.s !== 200) throw new Error(JSON.stringify(r.j))
  }
  const tokenMe = await vao('users', 'me'), tokenBa = await vao('users', 'ba'), tokenChu = await vao('users', 'chu')
  const me = goi(tokenMe), ba = goi(tokenBa)
  let dem = 0
  return {
    url, khach: goi(), goc, me, ba, chu: goi(tokenChu), goi, vao, tokenMe, tokenBa, tokenChu, tokenGoc: await vao('_superusers', 'goc@test.local'),
    khoa: () => `khoa-test-${++dem}`,
    async themHang(o: object = {}) {
      const r = await me('POST', '/api/collections/san_pham/records', { ten: 'Hàng ' + ++dem, gia_ban: 15000, don_vi: 'gói', dang_ban: true, ...o })
      if (r.s !== 200) throw new Error(JSON.stringify(r.j))
      return r.j.id as string
    },
    sp: async (id: string) => (await me('GET', `/api/collections/san_pham/records/${id}`)).j,
    ds: async (bang: string, filter = '') => (await me('GET', `/api/collections/${bang}/records?perPage=500&filter=${encodeURIComponent(filter)}`)).j.items as any[],
    async dung() {
      p.kill(); await new Promise((r) => p.once('exit', r))
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 })
    }
  }
}
export type MayChu = Awaited<ReturnType<typeof khoiDong>>
