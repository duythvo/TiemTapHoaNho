<script lang="ts">
  import ShoppingCart from '@lucide/svelte/icons/shopping-cart'
  import ChinhSo from '../chung/ChinhSo.svelte'
  import DauTrang from '../chung/DauTrang.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KhungQuet from '../chung/KhungQuet.svelte'
  import SuaSo from '../chung/SuaSo.svelte'
  import { chuLoi, mo, pb } from '../lib/api'
  import { chuanHoa } from '../lib/barcode'
  import { di, thay } from '../lib/duong.svelte'
  import { gio } from '../lib/gio.svelte'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { mang } from '../lib/mang.svelte'
  import { hienSo, hienTien, thanhTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { kieu }: { kieu: 'ban' | 'nhap' | 'kiem' } = $props()
  let an = $state<SanPham | null>(null), la = $state(''), cho = $state<string>(''), sl = $state(1), go = $state(false), gui = $state(false)
  const sp = $derived(cho ? hang.theoId.get(cho) : undefined)
  const KIEU = [['ban', 'Bán hàng', 'ban/quet'], ['nhap', 'Nhập hàng', 'hang/quet'], ['kiem', 'Kiểm kho', 'hang/quet-kiem']] as const

  async function onMa(tho: string) {
    if (cho || an || gui) return
    const ma = chuanHoa(tho)
    let x = hang.theoBarcode(ma)
    // Máy khác có thể vừa thêm hàng này
    if (!x && mang.coMang) { gui = true; await hang.tai().catch(() => {}); gui = false; x = hang.theoBarcode(ma) }
    la = ''
    if (!x) { if (kieu === 'nhap') di(`hang/moi?ma=${encodeURIComponent(ma)}&quet=1`); else la = ma; return }
    if (!x.dang_ban) { an = x; return }
    tiep(x)
  }
  function tiep(x: SanPham) {
    if (kieu !== 'ban') return di(`hang/${kieu}/${x.id}?quet=1`)
    if (!gio.t.dong.length) hang.tai().catch(() => {}) // lấy giá mới nhất trong lúc chờ xác nhận
    cho = x.id; sl = 1
  }
  function xacNhan() {
    if (!gio.them(sp!, sl)) toast.loi('Đơn trước chưa rõ đã lưu chưa, mở đơn bấm Gửi lại')
    else toast.thanhCong(`Đã thêm ${hienSo(sl)} ${sp!.ten}`)
    cho = ''
  }
  async function banLai() {
    const x = an!
    gui = true
    try { hang.va(await pb.collection('san_pham').update<SanPham>(x.id, { dang_ban: true }, mo)); an = null; tiep(hang.theoId.get(x.id)!) } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe="Quét mã" ve={kieu === 'ban' ? 'ban' : 'hang'} />
  <div class="grid shrink-0 grid-cols-3 border-b border-vien bg-white">{#each KIEU as [id, ten, d] (id)}<button class="mt justify-center" aria-pressed={kieu === id} onclick={() => { cho = la = ''; thay(d) }}>{ten}</button>{/each}</div>
  <div class="min-h-0 flex-1"><KhungQuet {onMa} tamDung={!!cho || !!an || gui} /></div>
  {#if la}
    <div class="shrink-0 bg-canh-bao-nen p-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] text-canh-bao" role="alert"><p class="break-all">Chưa có hàng mang mã <b>{la}</b></p>
      <button class="nut-phu mt-2 w-full" disabled={!mang.coMang} onclick={() => di(`hang/moi?ma=${encodeURIComponent(la)}${kieu === 'ban' ? '&ban=1' : ''}`)}>Thêm hàng này</button></div>
  {:else if sp}
    <div class="shrink-0 space-y-3 rounded-t-2xl bg-white p-3 pb-[calc(.75rem+env(safe-area-inset-bottom))]" role="region" aria-label="Món vừa quét" aria-live="polite">
      <div class="flex items-center gap-3"><Hinh {sp} co="size-20" />
        <div class="flex-1"><p class="line-clamp-2 text-lg font-semibold break-words">{sp.ten}</p><p class="so text-3xl leading-tight font-extrabold text-chinh">{hienTien(sp.gia_ban)}</p>
          <p class="text-sm text-mo">Còn khoảng {hienSo(sp.ton)} {sp.don_vi}{gio.soLuong.has(sp.id) ? ` · trong đơn đã có ${hienSo(gio.soLuong.get(sp.id)!)}` : ''}</p></div></div>
      <div class="flex items-center gap-3"><span class="flex-1">Số lượng</span><ChinhSo so={sl} ten={sp.ten} class="w-40" doi={(n) => (sl = Math.max(1, n))} go={() => (go = true)} /></div>
      <div class="grid grid-cols-[1fr_2fr] gap-2"><button class="nut-phu" onclick={() => (cho = '')}>Bỏ qua</button><button class="nut-chinh so" onclick={xacNhan}>Thêm vào đơn · {hienTien(thanhTien(sp.gia_ban, sl))}</button></div>
    </div>
  {:else if kieu === 'ban' && gio.t.dong.length}
    <div class="shrink-0 bg-white p-2 pb-[calc(.5rem+env(safe-area-inset-bottom))]"><button class="nut-chinh so w-full" onclick={() => thay('ban/xac-nhan')}><ShoppingCart size={20} class="shrink-0" />Xem đơn ({gio.t.dong.length} món) · {hienTien(gio.tong)}</button></div>
  {/if}
</div>
{#if go}<SuaSo tieuDe="Số lượng" kieu="so" dau={sl} onDong={() => (go = false)} onXong={(n) => { sl = n; go = false }} />{/if}
{#if an}
  <HopThoai tieuDe="Món này đang ngừng bán" onDong={() => (an = null)}>
    <p class="mb-3 break-words">{an.ten} · {hienTien(an.gia_ban)}</p>
    <button class="nut-chinh w-full" disabled={gui || !mang.coMang} onclick={banLai}>Bán lại hàng này</button>
  </HopThoai>
{/if}
