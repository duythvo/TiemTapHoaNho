<script lang="ts">
  import Check from '@lucide/svelte/icons/check'
  import DauTrang from '../chung/DauTrang.svelte'
  import Hinh from '../chung/Hinh.svelte'
  import HopThoai from '../chung/HopThoai.svelte'
  import KhungQuet from '../chung/KhungQuet.svelte'
  import { chuLoi, mo, pb } from '../lib/api'
  import { chuanHoa } from '../lib/barcode'
  import { di, lui } from '../lib/duong.svelte'
  import { gio } from '../lib/gio.svelte'
  import { hang } from '../lib/hang.svelte'
  import type { SanPham } from '../lib/loc'
  import { mang } from '../lib/mang.svelte'
  import { hienSo, hienTien } from '../lib/tien'
  import { toast } from '../lib/toast'
  let { kieu }: { kieu: 'ban' | 'nhap' | 'kiem' } = $props()
  let an = $state<SanPham | null>(null), la = $state(''), cuoi = $state(''), gui = $state(false)
  const spCuoi = $derived(cuoi ? hang.theoId.get(cuoi) : undefined)
  const dong = $derived(gio.t.dong.find((d) => d.san_pham === cuoi))
  const TEN = { ban: 'Quét để bán', nhap: 'Quét nhập hàng', kiem: 'Quét kiểm kho' }

  async function onMa(tho: string) {
    const ma = chuanHoa(tho)
    let sp = hang.theoBarcode(ma)
    // Máy khác có thể vừa thêm hàng này
    if (!sp && mang.coMang) { gui = true; await hang.tai().catch(() => {}); gui = false; sp = hang.theoBarcode(ma) }
    if (!sp) { la = ma; cuoi = ''; if (kieu === 'nhap') { la = ''; di(`hang/moi?ma=${encodeURIComponent(ma)}&quet=1`) } return }
    la = ''
    if (!sp.dang_ban) { an = sp; return }
    tiep(sp)
  }
  function tiep(sp: SanPham) {
    if (kieu !== 'ban') { di(`hang/${kieu}/${sp.id}?quet=1`); return }
    if (!gio.t.dong.length) hang.tai().catch(() => {})
    if (!gio.them(sp)) toast.loi('Đơn trước chưa rõ đã lưu chưa, quay lại bấm Gửi lại')
    cuoi = sp.id
  }
  async function banLai() {
    const sp = an!
    gui = true
    try { hang.va(await pb.collection('san_pham').update<SanPham>(sp.id, { dang_ban: true }, mo)); an = null; tiep(hang.theoId.get(sp.id)!) } catch (e) { toast.loi(chuLoi(e)) } finally { gui = false }
  }
</script>
<div class="flex h-full flex-col">
  <DauTrang tieuDe={TEN[kieu]} ve={kieu === 'ban' ? 'ban' : 'hang'}>
    {#if kieu === 'ban' && gio.t.dong.length}<button class="nut-chinh mr-1" onclick={() => lui('ban')}><Check size={20} />Xong ({gio.t.dong.length})</button>{/if}
  </DauTrang>
  <div class="min-h-0 flex-1"><KhungQuet {onMa} tamDung={!!an || gui} /></div>
  {#if la}
    <div class="shrink-0 bg-canh-bao-nen p-3 text-canh-bao" role="alert"><p class="break-all">Chưa có hàng mang mã <b>{la}</b></p>
      <button class="nut-phu mt-2 w-full" disabled={!mang.coMang} onclick={() => di(`hang/moi?ma=${encodeURIComponent(la)}`)}>Thêm hàng này</button></div>
  {:else if kieu === 'ban' && spCuoi}
    <div class="flex shrink-0 items-center gap-3 bg-white p-3" aria-live="polite">
      <Hinh sp={spCuoi} />
      <div class="flex-1"><p class="line-clamp-2 text-lg font-semibold break-words">{spCuoi.ten}</p>
        <p class="so text-[2.4rem] leading-tight font-extrabold text-chinh">{hienTien(dong?.gia ?? spCuoi.gia_ban)}</p></div>
      {#if dong}<span class="so shrink-0 rounded-xl bg-chinh-nhat px-3 py-2 text-2xl font-bold text-chinh-dam">×{hienSo(dong.so_luong)}</span>{/if}
    </div>
  {/if}
</div>
{#if an}
  <HopThoai tieuDe="Hàng này đang ẩn" onDong={() => (an = null)}>
    <p class="mb-3 break-words">{an.ten} · {hienTien(an.gia_ban)}</p>
    <button class="nut-chinh w-full" disabled={gui || !mang.coMang} onclick={banLai}>Bán lại hàng này</button>
  </HopThoai>
{/if}
