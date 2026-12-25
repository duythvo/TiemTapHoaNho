<script lang="ts">
  import CalendarClock from '@lucide/svelte/icons/calendar-clock'
  import DatabaseBackup from '@lucide/svelte/icons/database-backup'
  import Download from '@lucide/svelte/icons/download'
  import Pencil from '@lucide/svelte/icons/pencil'
  import Trash2 from '@lucide/svelte/icons/trash-2'
  import Bang from '../../chung/Bang.svelte'
  import HopThoai from '../../chung/HopThoai.svelte'
  import Skeleton from '../../chung/Skeleton.svelte'
  import { hienCo, layAdmin, lucNao, type HeThong } from '../../lib/admin'
  import { chuLoi, goi, laLoiMang, pb } from '../../lib/api'
  import { mang } from '../../lib/mang.svelte'
  import { taiFile } from '../../lib/tai_file'
  import { toast } from '../../lib/toast'
  let h = $state.raw<HeThong | null>(null), loi = $state(''), dang = $state(''), xoa = $state(''), sua = $state(false), gio = $state('2'), giu = $state('14')
  async function tai() { loi = ''; try { h = await layAdmin('he-thong') } catch (e) { loi = laLoiMang(e) ? 'Cần có mạng để xem bản sao lưu' : chuLoi(e) } }
  tai()
  async function chay(ten: string, viec: () => Promise<unknown>, xong: string) {
    dang = ten
    try { await viec(); if (xong) toast.thanhCong(xong); await tai() } catch (e) { toast.loi(chuLoi(e)) } finally { dang = ''; xoa = '' }
  }
  const taiVe = (ten: string) => chay(ten, async () => {
    const r = await fetch('/api/tiem/admin/sao-luu/' + ten, { headers: { authorization: pb.authStore.token, 'ngrok-skip-browser-warning': '1' } })
    if (!r.ok) throw new Error()
    await taiFile(await r.arrayBuffer(), ten, 'application/zip')
  }, '')
</script>
{#if loi}<div class="the p-6 text-center"><p class="mb-3 text-loi">{loi}</p><button class="nut-phu" onclick={tai}>Thử lại</button></div>
{:else if !h}<Skeleton dong={4} />
{:else}
  <div class="space-y-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <section class="the-mau m-ban space-y-3 p-4"><h2 class="flex items-center gap-2 text-lg font-bold"><DatabaseBackup size={20} class="shrink-0 text-(--m)" />Sao lưu ngay</h2><p class="text-mo">Gồm toàn bộ hàng, đơn, thu chi, tài khoản và ảnh. Nên làm trước khi nhập Excel hoặc sửa nhiều.</p><button class="nut-chinh" disabled={!!dang || !mang.coMang} onclick={() => chay('tao', () => goi('admin/sao-luu', {}, 120000), 'Đã tạo bản sao lưu')}><DatabaseBackup size={20} />{dang === 'tao' ? 'Đang sao lưu…' : 'Tạo bản sao lưu'}</button></section>
      <section class="the-mau m-don space-y-3 p-4"><h2 class="flex items-center gap-2 text-lg font-bold"><CalendarClock size={20} class="shrink-0 text-(--m)" />Tự động mỗi ngày</h2>
        {#if sua}<form class="space-y-3" onsubmit={(e) => { e.preventDefault(); chay('lich', async () => { await goi('admin/sao-luu/lich', { gio: +gio, giu: +giu }); sua = false }, 'Đã lưu lịch sao lưu') }}>
          <div class="grid grid-cols-2 gap-3"><div><label class="nhan" for="sl-gio">Lúc</label><select id="sl-gio" class="o" bind:value={gio}>{#each Array(24) as _, i (i)}<option value={String(i)}>{i} giờ</option>{/each}</select></div><div><label class="nhan" for="sl-giu">Giữ lại</label><select id="sl-giu" class="o" bind:value={giu}>{#each [...new Set([7, 14, 30, 60, h.sao_luu.giu])].sort((a, b) => a - b) as n (n)}<option value={String(n)}>{n} bản</option>{/each}</select></div></div>
          <div class="grid grid-cols-2 gap-2"><button type="button" class="nut-phu" onclick={() => (sua = false)}>Không sửa nữa</button><button class="nut-chinh" disabled={!!dang || !mang.coMang}>{dang === 'lich' ? 'Đang lưu…' : 'Lưu lịch'}</button></div></form>
        {:else}<p>{h.sao_luu.gio === null ? 'Chưa đặt lịch theo giờ' : `Lúc ${h.sao_luu.gio} giờ`}, giữ {h.sao_luu.giu} bản mới nhất. Máy chủ phải đang bật vào giờ đó.</p><button class="nut-phu" disabled={!mang.coMang} onclick={() => { gio = String(h!.sao_luu.gio ?? 2); giu = String(h!.sao_luu.giu); sua = true }}><Pencil size={18} />Sửa lịch</button>{/if}</section>
    </div>
    <p class="rounded-xl bg-canh-bao-nen p-3 text-canh-bao">Các bản này nằm cùng ổ đĩa với dữ liệu, hỏng ổ là mất cả hai. Thỉnh thoảng tải một bản về cất nơi khác, và đừng gửi cho người ngoài vì có đủ dữ liệu của tiệm.</p>
    <section class="space-y-3"><h2 class="text-lg font-bold">Các bản đang có</h2>
      <Bang ten="Các bản sao lưu" cot={[{ ten: 'Tạo lúc' }, { ten: 'Cách tạo' }, { ten: 'Tên file' }, { ten: 'Dung lượng', phai: true }, { ten: 'Thao tác', an: true }]} ds={h.sao_luu.ds} dv="bản" rong="min-w-[48rem]" trong="Chưa có bản nào">
        {#snippet dong(x)}<tr><td class="so font-semibold whitespace-nowrap">{lucNao(x.luc)}</td><td><span class="nhan-mau {x.ten.startsWith('tay-') ? 'm-ban' : 'm-don'}">{x.ten.startsWith('tay-') ? 'Tạo bằng tay' : 'Tự động'}</span></td><td class="so break-all text-mo">{x.ten}</td><td class="so text-right whitespace-nowrap">{hienCo(x.co)}</td><td class="py-1!"><span class="flex justify-end gap-2"><button class="nut-phu min-h-10 whitespace-nowrap" disabled={!!dang || !mang.coMang} onclick={() => taiVe(x.ten)}><Download size={18} />{dang === x.ten ? 'Đang tải…' : 'Tải về'}</button><button class="nut-tron size-10 text-loi" disabled={!!dang || !mang.coMang} onclick={() => (xoa = x.ten)} aria-label="Xoá bản {lucNao(x.luc)}"><Trash2 size={20} /></button></span></td></tr>{/snippet}</Bang></section>
  </div>
{/if}
{#if xoa}<HopThoai tieuDe="Xoá bản sao lưu này?" onDong={() => (xoa = '')}><p class="mb-3 break-all">{xoa}. Xoá rồi không lấy lại được.</p><div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (xoa = '')}>Không</button><button class="nut-loi" disabled={!!dang} onclick={() => chay('xoa', () => goi('admin/sao-luu/xoa', { ten: xoa }), 'Đã xoá bản sao lưu')}>Xoá</button></div></HopThoai>{/if}
