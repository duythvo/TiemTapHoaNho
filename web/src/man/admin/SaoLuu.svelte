<script lang="ts">
  import DatabaseBackup from '@lucide/svelte/icons/database-backup'
  import Download from '@lucide/svelte/icons/download'
  import Pencil from '@lucide/svelte/icons/pencil'
  import Trash2 from '@lucide/svelte/icons/trash-2'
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
      <section class="the space-y-3 p-4"><h2 class="text-lg font-bold">Sao lưu ngay</h2><p class="text-mo">Gồm toàn bộ hàng, đơn, thu chi, tài khoản và ảnh. Nên làm trước khi nhập Excel hoặc sửa nhiều.</p><button class="nut-chinh" disabled={!!dang || !mang.coMang} onclick={() => chay('tao', () => goi('admin/sao-luu', {}, 120000), 'Đã tạo bản sao lưu')}><DatabaseBackup size={20} />{dang === 'tao' ? 'Đang sao lưu…' : 'Tạo bản sao lưu'}</button></section>
      <section class="the space-y-3 p-4"><h2 class="text-lg font-bold">Tự động mỗi ngày</h2>
        {#if sua}<form class="space-y-3" onsubmit={(e) => { e.preventDefault(); chay('lich', async () => { await goi('admin/sao-luu/lich', { gio: +gio, giu: +giu }); sua = false }, 'Đã lưu lịch sao lưu') }}>
          <div class="grid grid-cols-2 gap-3"><div><label class="nhan" for="sl-gio">Lúc</label><select id="sl-gio" class="o" bind:value={gio}>{#each Array(24) as _, i (i)}<option value={String(i)}>{i} giờ</option>{/each}</select></div><div><label class="nhan" for="sl-giu">Giữ lại</label><select id="sl-giu" class="o" bind:value={giu}>{#each [...new Set([7, 14, 30, 60, h.sao_luu.giu])].sort((a, b) => a - b) as n (n)}<option value={String(n)}>{n} bản</option>{/each}</select></div></div>
          <div class="grid grid-cols-2 gap-2"><button type="button" class="nut-phu" onclick={() => (sua = false)}>Không sửa nữa</button><button class="nut-chinh" disabled={!!dang || !mang.coMang}>{dang === 'lich' ? 'Đang lưu…' : 'Lưu lịch'}</button></div></form>
        {:else}<p>{h.sao_luu.gio === null ? 'Chưa đặt lịch theo giờ' : `Lúc ${h.sao_luu.gio} giờ`}, giữ {h.sao_luu.giu} bản mới nhất. Máy chủ phải đang bật vào giờ đó.</p><button class="nut-phu" disabled={!mang.coMang} onclick={() => { gio = String(h!.sao_luu.gio ?? 2); giu = String(h!.sao_luu.giu); sua = true }}><Pencil size={18} />Sửa lịch</button>{/if}</section>
    </div>
    <p class="rounded-xl bg-canh-bao-nen p-3 text-canh-bao">Các bản này nằm cùng ổ đĩa với dữ liệu, hỏng ổ là mất cả hai. Thỉnh thoảng tải một bản về cất nơi khác, và đừng gửi cho người ngoài vì có đủ dữ liệu của tiệm.</p>
    <section class="the overflow-hidden"><h2 class="border-b border-vien p-4 text-lg font-bold">Các bản đang có ({h.sao_luu.ds.length})</h2>
      <ul class="divide-y divide-vien">{#each h.sao_luu.ds as x (x.ten)}<li class="flex flex-wrap items-center gap-x-4 gap-y-2 p-3 pl-4"><div class="flex-1 basis-48"><p class="so font-semibold">{lucNao(x.luc)}</p><p class="so text-sm break-all text-mo">{x.ten.startsWith('tay-') ? 'Tạo bằng tay' : 'Tự động'} · {hienCo(x.co)}</p></div>
        <button class="nut-phu min-h-10" disabled={!!dang || !mang.coMang} onclick={() => taiVe(x.ten)}><Download size={18} />{dang === x.ten ? 'Đang tải…' : 'Tải về'}</button><button class="nut-tron text-loi" disabled={!!dang || !mang.coMang} onclick={() => (xoa = x.ten)} aria-label="Xoá bản {lucNao(x.luc)}"><Trash2 size={20} /></button></li>{:else}<li class="p-8 text-center text-mo">Chưa có bản nào</li>{/each}</ul></section>
  </div>
{/if}
{#if xoa}<HopThoai tieuDe="Xoá bản sao lưu này?" onDong={() => (xoa = '')}><p class="mb-3 break-all">{xoa}. Xoá rồi không lấy lại được.</p><div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (xoa = '')}>Không</button><button class="nut-loi" disabled={!!dang} onclick={() => chay('xoa', () => goi('admin/sao-luu/xoa', { ten: xoa }), 'Đã xoá bản sao lưu')}>Xoá</button></div></HopThoai>{/if}
