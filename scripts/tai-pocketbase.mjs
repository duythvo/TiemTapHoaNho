// Tải PocketBase đúng hệ điều hành vào .pb/, kiểm sha256 trước khi giải nén.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const BAN = '0.43.3'
const SHA = {
  windows_amd64: '803d660b16799070b7fcc5198dd1fb2223c92cce4700afd443968952a119a687',
  linux_amd64: '9e34bd66faa6fbb972d17964f980a47947c1f1e8175edaecc9ad02845f07f607',
  darwin_arm64: 'e8adbd86a6cbd5893dab691979d7dd1884746b25a12666c90703f9fc3398271d',
  darwin_amd64: 'e18ed6c8e8335feb5a0808fb0624e3e31cf7f11300832247f68247dd4c3ee9c8'
}
const os = { win32: 'windows', linux: 'linux', darwin: 'darwin' }[process.platform]
const may = `${os}_${process.arch === 'arm64' ? 'arm64' : 'amd64'}`
const dich = new URL('../.pb/', import.meta.url)
const exe = new URL(os === 'windows' ? 'pocketbase.exe' : 'pocketbase', dich)
const danhDau = new URL('version', dich)

if (existsSync(exe) && existsSync(danhDau) && readFileSync(danhDau, 'utf8') === BAN) process.exit(0)
if (!SHA[may]) throw new Error('Chưa hỗ trợ ' + may)
mkdirSync(dich, { recursive: true })
const ten = `pocketbase_${BAN}_${may}.zip`
const res = await fetch(`https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${BAN}/${ten}`)
if (!res.ok) throw new Error('Tải lỗi ' + res.status)
const buf = Buffer.from(await res.arrayBuffer())
if (createHash('sha256').update(buf).digest('hex') !== SHA[may]) throw new Error('Sai sha256, dừng lại')
writeFileSync(new URL('pb.zip', dich), buf)
// Windows 10+ có sẵn bsdtar đọc được zip
if (os === 'windows') execFileSync('C:/Windows/System32/tar.exe', ['-xf', 'pb.zip'], { cwd: dich })
else execFileSync('unzip', ['-o', '-q', 'pb.zip'], { cwd: dich })
writeFileSync(danhDau, BAN)
console.log('Đã tải PocketBase', BAN)
