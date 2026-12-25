<script lang="ts">
  import Eye from '@lucide/svelte/icons/eye'
  import EyeOff from '@lucide/svelte/icons/eye-off'
  import Store from '@lucide/svelte/icons/store'
  import { vaoAdmin } from '../lib/admin'
  import { dangNhap, laLoiMang } from '../lib/api'
  let ten = $state(''), mk = $state(''), hien = $state(false), gui = $state(false), loi = $state('')
  async function vao(e: SubmitEvent) {
    e.preventDefault()
    gui = true; loi = ''
    try { await dangNhap(ten, mk); vaoAdmin() } catch (x: any) {
      loi = laLoiMang(x) ? 'Không có mạng, thử lại sau' : x.status === 429 ? 'Sai nhiều lần quá, chờ một phút rồi thử lại' : x.status === 403 ? 'Tài khoản này đang bị khoá, hỏi admin giúp' : 'Sai tên hoặc mật khẩu'
    } finally { gui = false }
  }
</script>
<div class="cuon flex flex-1 flex-col items-center px-5 py-8">
  <div class="my-auto w-full max-w-sm">
    <div class="mx-auto mb-3 flex size-20 items-center justify-center rounded-3xl bg-chinh text-white"><Store size={44} /></div>
    <h1 class="mb-6 text-center text-3xl font-bold">Tiệm tạp hoá</h1>
    <form onsubmit={vao} class="space-y-4">
      <div><label class="nhan" for="ten">Tên đăng nhập</label><input id="ten" class="o" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required bind:value={ten} /></div>
      <div><label class="nhan" for="mk">Mật khẩu</label>
        <div class="flex gap-2"><input id="mk" class="o" type={hien ? 'text' : 'password'} autocomplete="current-password" required bind:value={mk} />
          <button type="button" class="nut-phu px-3" onclick={() => (hien = !hien)} aria-label={hien ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>{#if hien}<EyeOff />{:else}<Eye />{/if}</button></div></div>
      {#if loi}<p class="rounded-xl bg-loi-nen p-3 text-loi" role="alert">{loi}</p>{/if}
      <button class="nut-chinh w-full text-lg" disabled={gui}>{gui ? 'Đang vào…' : 'Đăng nhập'}</button>
    </form>
  </div>
</div>
