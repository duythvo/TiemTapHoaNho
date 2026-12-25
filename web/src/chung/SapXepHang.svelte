<script lang="ts">
  import ArrowDown from '@lucide/svelte/icons/arrow-down'
  import ArrowUp from '@lucide/svelte/icons/arrow-up'
  import type { BoLocHang, SapXep } from '../lib/loc'
  let { loc }: { loc: BoLocHang } = $props()
  // Mỗi cách xếp có hai chiều, ghi rõ thành chữ cho khỏi đoán mũi tên
  const SAP: Record<SapXep, [string, string, string]> = { ten: ['Tên', 'A đến Z', 'Z đến A'], nhom: ['Nhóm', 'A đến Z', 'Z đến A'], gia: ['Giá bán', 'Thấp trước', 'Cao trước'], nhap: ['Giá nhập', 'Thấp trước', 'Cao trước'], lai: ['Lãi', 'Ít trước', 'Nhiều trước'], ton: ['Tồn', 'Ít trước', 'Nhiều trước'], han: ['Hạn dùng', 'Gần trước', 'Xa trước'], moi: ['Mới sửa', 'Mới trước', 'Cũ trước'] }
</script>
<div class="flex gap-2"><select class="o flex-1" value={loc.sap} onchange={(e) => { loc.sap = e.currentTarget.value as SapXep; loc.nguoc = false }} aria-label="Sắp xếp theo">{#each Object.entries(SAP) as [k, t] (k)}<option value={k}>{t[0]}</option>{/each}</select>
  <button class="nut-phu flex-1 px-2" onclick={() => (loc.nguoc = !loc.nguoc)} aria-label="Đổi chiều sắp xếp, đang {SAP[loc.sap][loc.nguoc ? 2 : 1]}">{#if loc.nguoc}<ArrowDown size={18} class="shrink-0" />{:else}<ArrowUp size={18} class="shrink-0" />{/if}{SAP[loc.sap][loc.nguoc ? 2 : 1]}</button></div>
