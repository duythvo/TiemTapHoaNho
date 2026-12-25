<script lang="ts">
  import LogOut from '@lucide/svelte/icons/log-out'
  import Lock from '@lucide/svelte/icons/lock'
  import LockOpen from '@lucide/svelte/icons/lock-open'
  import Pencil from '@lucide/svelte/icons/pencil'
  import UserPlus from '@lucide/svelte/icons/user-plus'
  import Bang from '../../chung/Bang.svelte'
  import HopThoai from '../../chung/HopThoai.svelte'
  import { lucNao, type TaiKhoan } from '../../lib/admin'
  import { chuLoi, dangNhap, giuDangNhap, goi } from '../../lib/api'
  import { mang, phien } from '../../lib/mang.svelte'
  import { hienSo } from '../../lib/tien'
  import { toast } from '../../lib/toast'
  let { ds, taiLai }: { ds: TaiKhoan[]; taiLai: () => Promise<void> } = $props()
  let mo = $state<{ cu?: TaiKhoan } | null>(null), hoi = $state<{ x: TaiKhoan; viec: 'khoa' | 'ra' } | null>(null), gui = $state(false), loi = $state('')
  let f = $state({ username: '', name: '', mat_khau: '', la_admin: false })
  const minh = (x?: TaiKhoan) => x?.id === phien.nguoi?.id
  const moForm = (cu?: TaiKhoan) => { loi = ''; f = { username: cu?.username ?? '', name: cu?.name ?? '', mat_khau: '', la_admin: cu?.la_admin ?? false }; mo = { cu } }
  const coDoi = $derived(!!mo && (f.name !== (mo.cu?.name ?? '') || !!f.mat_khau || f.la_admin !== (mo.cu?.la_admin ?? false) || (!mo.cu && !!f.username)))
  async function chay(viec: () => Promise<unknown>, xong: string) {
    gui = true; loi = ''
    try { await viec(); toast.thanhCong(xong); mo = null; hoi = null; await taiLai() } catch (e) { loi = chuLoi(e); if (hoi) toast.loi(loi) } finally { gui = false }
  }
  const luu = () => chay(async () => {
    const cu = mo!.cu
    if (!cu) return goi('admin/tai-khoan', { ...f })
    await goi('admin/tai-khoan/' + cu.id, { name: f.name, la_admin: f.la_admin, ...(f.mat_khau ? { mat_khau: f.mat_khau } : {}) })
    // Đổi mật khẩu của chính mình thì phiên cũ hết hiệu lực, vào lại luôn
    if (minh(cu)) await (f.mat_khau ? dangNhap(cu.username, f.mat_khau) : giuDangNhap())
  }, mo?.cu ? `Đã lưu tài khoản ${mo.cu.username}` : `Đã thêm tài khoản ${f.username}`)
</script>
<div class="space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-3"><p class="text-mo">Ai cũng bán và sửa hàng được. Chỉ admin vào được trang quản trị này.</p><button class="nut-chinh" disabled={!mang.coMang} onclick={() => moForm()}><UserPlus size={20} />Thêm tài khoản</button></div>
  <Bang ten="Tài khoản" cot={[{ ten: 'Tên' }, { ten: 'Tên đăng nhập' }, { ten: 'Quyền' }, { ten: 'Trạng thái' }, { ten: 'Dùng gần nhất' }, { ten: 'Việc đã làm', phai: true }, { ten: 'Thao tác', an: true }]} {ds} dv="tài khoản" rong="min-w-[60rem]">
    {#snippet dong(x)}<tr><td class="font-semibold break-words"><span class="flex items-center gap-3"><span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--mn) font-bold text-(--md) ring-1 ring-(--m)/25" aria-hidden="true">{x.name.slice(0, 1).toUpperCase()}</span><span>{x.name}{#if minh(x)}<span class="font-normal text-mo">{' (bạn)'}</span>{/if}</span></span></td><td class="break-all">{x.username}</td><td><span class="nhan-mau {x.la_admin ? 'm-nguoi' : 'm-he'}">{x.la_admin ? 'Admin' : 'Nhân viên'}</span></td><td><span class="rounded px-2 py-0.5 text-sm font-medium whitespace-nowrap {x.da_khoa ? 'bg-loi-nen text-loi' : 'bg-chinh-nhat text-chinh-dam'}">{x.da_khoa ? 'Đang khoá' : 'Đang dùng'}</span></td><td class="so whitespace-nowrap">{x.gan_nhat ? lucNao(x.gan_nhat) : 'Chưa làm gì'}</td><td class="so text-right">{hienSo(x.so_viec)}</td>
      <td class="py-1!"><span class="flex justify-end gap-2">{#if !minh(x)}{#if x.da_khoa}<button class="nut-phu min-h-10 whitespace-nowrap" disabled={gui || !mang.coMang} onclick={() => chay(() => goi('admin/tai-khoan/' + x.id, { da_khoa: false }), `Đã mở khoá ${x.username}`)}><LockOpen size={18} />Mở khoá</button>{:else}<button class="nut min-h-10 whitespace-nowrap text-mo" disabled={!mang.coMang} onclick={() => (hoi = { x, viec: 'ra' })}><LogOut size={18} />Đăng xuất mọi máy</button><button class="nut-loi min-h-10 whitespace-nowrap" disabled={!mang.coMang} onclick={() => (hoi = { x, viec: 'khoa' })}><Lock size={18} />Khoá</button>{/if}{/if}<button class="nut-phu min-h-10 whitespace-nowrap" disabled={!mang.coMang} onclick={() => moForm(x)}><Pencil size={18} />Sửa</button></span></td></tr>{/snippet}</Bang>
</div>
{#if mo}<HopThoai tieuDe={mo.cu ? `Sửa tài khoản ${mo.cu.username}` : 'Thêm tài khoản'} giu={coDoi} onDong={() => (mo = null)}>
  <form class="space-y-3" onsubmit={(e) => { e.preventDefault(); luu() }}>
    {#if !mo.cu}<div><label class="nhan" for="tk-u">Tên đăng nhập</label><input id="tk-u" class="o" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="VD: co_tu" required bind:value={f.username} /></div>{/if}
    <div><label class="nhan" for="tk-n">Tên hiển thị</label><input id="tk-n" class="o" maxlength="50" autocomplete="off" placeholder="VD: Cô Tư" required bind:value={f.name} /></div>
    <div><label class="nhan" for="tk-m">{mo.cu ? 'Mật khẩu mới (để trống thì giữ nguyên)' : 'Mật khẩu'}</label><input id="tk-m" class="o" autocomplete="new-password" autocapitalize="none" spellcheck="false" required={!mo.cu || (f.la_admin && !mo.cu.la_admin)} bind:value={f.mat_khau} /><p class="mt-1 text-sm text-mo">{f.la_admin ? 'Admin phải từ 10 ký tự, có cả chữ' : 'Từ 8 ký tự'}{mo.cu && f.mat_khau ? '. Các máy đang dùng tài khoản này phải đăng nhập lại' : ''}</p></div>
    {#if !minh(mo.cu)}<label class="flex min-h-11 items-center gap-3"><input type="checkbox" class="size-5 shrink-0 accent-chinh" bind:checked={f.la_admin} />Quyền admin: vào được trang quản trị</label>{/if}
    {#if loi}<p class="rounded-xl bg-loi-nen p-3 text-loi" role="alert">{loi}</p>{/if}
    <div class="grid grid-cols-2 gap-2"><button type="button" class="nut-phu" onclick={() => (mo = null)}>Không</button><button class="nut-chinh" disabled={gui || !coDoi || !mang.coMang}>{gui ? 'Đang lưu…' : mo.cu ? 'Lưu thay đổi' : 'Thêm'}</button></div>
  </form></HopThoai>{/if}
{#if hoi}{const { x, viec } = $derived(hoi)}<HopThoai tieuDe={viec === 'khoa' ? `Khoá tài khoản ${x.username}?` : `Đăng xuất ${x.username} khỏi mọi máy?`} onDong={() => (hoi = null)}><p class="mb-3">{viec === 'khoa' ? `${x.name} bị đăng xuất khỏi mọi máy và không vào lại được cho tới khi mở khoá. Đơn cũ vẫn còn.` : `${x.name} phải đăng nhập lại trên từng máy. Dùng khi mất điện thoại.`}</p>
  <div class="grid grid-cols-2 gap-2"><button class="nut-phu" onclick={() => (hoi = null)}>Không</button><button class="nut-loi" disabled={gui} onclick={() => chay(() => goi('admin/tai-khoan/' + x.id, viec === 'khoa' ? { da_khoa: true } : { dang_xuat: true }), viec === 'khoa' ? `Đã khoá ${x.username}` : `Đã đăng xuất ${x.username}`)}>{viec === 'khoa' ? 'Khoá' : 'Đăng xuất'}</button></div></HopThoai>{/if}
