<script lang="ts">
  import ImageIcon from '@lucide/svelte/icons/image'
  import Pencil from '@lucide/svelte/icons/pencil'
  import QrCode from '@lucide/svelte/icons/qr-code'
  import ChanRoi from '../../chung/ChanRoi.svelte'
  import HopThoai from '../../chung/HopThoai.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { thuNho } from '../../lib/anh'
  import { chuLoi, goiMang, laLoiMang, mo, pb } from '../../lib/api'
  import { mang } from '../../lib/mang.svelte'
  import { NGAN_HANG } from '../../lib/ngan_hang'
  import { anhQR, hienQR, qr, taiCaiDat, type CaiDat } from '../../lib/qr.svelte'
  import { toast } from '../../lib/toast'
  import { boDau } from '../../lib/loc'
  let bin = $state(''), so = $state(''), ten = $state(''), gui = $state(false), loi = $state(''), sanSang = $state(false), hoi = $state(false), hoiAnh = $state(false), sua = $state(false)
  const dien = () => { bin = qr.cd?.bin ?? ''; so = qr.cd?.so_tk ?? ''; ten = qr.cd?.ten_tk ?? '' }
  async function tai() {
    loi = ''
    try { await taiCaiDat() } catch (e) { if (!qr.cd) { loi = laLoiMang(e) ? 'Cần có mạng để mở phần này' : chuLoi(e); return } }
    sanSang = true; if (!sua) dien()
  }
  tai()
  const soSach = $derived(so.replace(/[\s.-]/g, '')), dung = $derived(!!bin && /^[A-Za-z0-9]{4,19}$/.test(soSach) && !!ten.trim())
  const daCo = $derived(!!qr.cd?.bin && !!qr.cd.so_tk), go = $derived(sua || !daCo) // đã lưu thì chỉ xem, bấm Sửa mới gõ được
  const coDoi = $derived(go && (bin !== (qr.cd?.bin ?? '') || soSach !== (qr.cd?.so_tk ?? '') || ten.trim() !== (qr.cd?.ten_tk ?? '')))
  async function luu(du: object | FormData, chu: string) {
    gui = true
    try { await pb.collection('cai_dat').update<CaiDat>(qr.cd!.id, du, du instanceof FormData ? { fetch: (u: RequestInfo | URL, o?: RequestInit) => goiMang(u, o, 60000) } : mo); await taiCaiDat().catch(() => {}); toast.thanhCong(chu); return true } catch (e) { toast.loi(chuLoi(e)); return false } finally { gui = false }
  }
  async function chonAnh(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''
    if (!f) return
    let nho: Blob
    try { nho = await thuNho(f, 1400) } catch { return toast.loi('Không đọc được ảnh này') }
    const fd = new FormData(); fd.append('qr', new File([nho], 'qr.jpg', { type: 'image/jpeg' }))
    await luu(fd, 'Đã lưu ảnh mã QR')
  }
</script>
{#if loi}<div class="p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
{:else if !sanSang}<Skeleton dong={3} />
{:else}
  <div class="mx-auto grid max-w-4xl gap-3 md:grid-cols-2">
    <form class="the space-y-3 p-4" onsubmit={(e) => { e.preventDefault(); hoi = true }}>
      <h2 class="text-lg font-bold">Mã QR kèm sẵn số tiền</h2><p class="text-mo">Khách quét là có đúng số tiền và mã đơn, không phải gõ.</p>
      {#if go}
      <div><label class="nhan" for="nh">Ngân hàng</label><select id="nh" class="o" bind:value={bin}><option value="">Chọn ngân hàng</option>{#each NGAN_HANG as [b, n] (b)}<option value={b}>{n}</option>{/each}</select></div>
      <div><label class="nhan" for="stk">Số tài khoản</label><input id="stk" class="o so" inputmode="numeric" autocomplete="off" bind:value={so} /></div>
      <div><label class="nhan" for="ctk">Tên chủ tài khoản</label><input id="ctk" class="o uppercase" autocomplete="off" placeholder="NGUYEN VAN A" bind:value={ten} /></div>
        <div class="grid gap-2 {daCo ? 'grid-cols-2' : ''}">{#if daCo}<button type="button" class="nut-phu" disabled={gui} onclick={() => { sua = false; dien() }}>Không sửa nữa</button>{/if}<button class="nut-chinh" disabled={!dung || !coDoi || gui || !mang.coMang}>{gui ? 'Đang lưu…' : 'Lưu tài khoản'}</button></div>
      {:else}
        <dl class="space-y-2 rounded-xl bg-stone-100 p-3">{#each [['Ngân hàng', NGAN_HANG.find((n) => n[0] === qr.cd?.bin)?.[1]], ['Số tài khoản', qr.cd?.so_tk], ['Tên chủ tài khoản', qr.cd?.ten_tk]] as [n, v] (n)}<div><dt class="text-sm text-mo">{n}</dt><dd class="so text-lg font-semibold break-words">{v}</dd></div>{/each}</dl>
        <button type="button" class="nut-phu w-full" onclick={() => hienQR(10000, 'Thu ma QR')}><QrCode size={20} />Xem thử mã 10.000đ</button>
        <button type="button" class="nut w-full border border-chinh text-chinh" disabled={gui || !mang.coMang} onclick={() => { dien(); sua = true }}><Pencil size={20} />Sửa tài khoản</button>
      {/if}
    </form>
    <div class="the space-y-3 p-4"><h2 class="text-lg font-bold">Ảnh mã QR có sẵn</h2><p class="text-mo">Chụp màn hình mã QR trong app ngân hàng rồi chọn vào đây. Khách phải tự gõ số tiền.</p>
      {#if qr.cd?.qr}<img src={anhQR(qr.cd)} alt="Mã QR của tiệm" class="mx-auto max-h-64 rounded-xl border border-vien object-contain" />{/if}
      <label class="nut-phu w-full cursor-pointer {gui || !mang.coMang ? 'pointer-events-none opacity-50' : ''}"><ImageIcon size={20} />{qr.cd?.qr ? 'Đổi ảnh khác' : 'Chọn ảnh mã QR'}<input type="file" accept="image/*" class="sr-only" disabled={gui || !mang.coMang} onchange={chonAnh} /></label>
      {#if qr.cd?.qr}<button class="nut-loi w-full" disabled={gui || !mang.coMang} onclick={() => (hoiAnh = true)}>Bỏ ảnh này</button>{/if}</div>
  </div>
{/if}
{#if hoi}<HopThoai tieuDe="Kiểm tra lại số tài khoản" onDong={() => (hoi = false)}><p class="text-mo">{NGAN_HANG.find((n) => n[0] === bin)?.[1]}</p><p class="so text-2xl font-bold break-all">{soSach}</p><p class="mb-2 font-semibold uppercase break-words">{ten}</p><p class="mb-3 text-canh-bao">Sai số là tiền của khách vào tài khoản người khác. Lưu xong nhớ quét thử một lần.</p>
  <button class="nut-chinh w-full" disabled={gui} onclick={async () => { hoi = false; if (await luu({ bin, so_tk: soSach, ten_tk: boDau(ten).toUpperCase().trim() }, 'Đã lưu tài khoản nhận tiền')) { sua = false; dien() } }}>Đúng rồi, lưu</button></HopThoai>{/if}
{#if hoiAnh}<HopThoai tieuDe="Bỏ ảnh mã QR?" onDong={() => (hoiAnh = false)}><p class="mb-3">Muốn dùng lại thì phải chọn ảnh lần nữa.</p><div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoiAnh = false)}>Không</button><button class="nut-loi" disabled={gui} onclick={async () => { await luu({ qr: null }, 'Đã bỏ ảnh'); hoiAnh = false }}>Bỏ ảnh</button></div></HopThoai>{/if}
<ChanRoi doi={coDoi && !gui} />
