<script lang="ts">
  import ONgay from './ONgay.svelte'
  import { homNay } from '../lib/han'
  // moiNgay: chọn được cả ngày sắp tới (hạn dùng)
  let { tu = $bindable(), den = $bindable(), moiNgay = false }: { tu: string; den: string; moiNgay?: boolean } = $props()
  // Chọn ngược thì kéo đầu kia theo, không bao giờ ra khoảng sai
  const doiTu = (v: string) => { tu = v; if (den < v) den = v }
  const doiDen = (v: string) => { den = v; if (tu > v) tu = v }
  const id = $props.id()
</script>
<div class="grid w-full grid-cols-2 gap-2">
  <div><label class="nhan" for="{id}t">Từ ngày</label><ONgay id="{id}t" giaTri={tu} toiDa={moiNgay ? undefined : homNay()} doi={doiTu} /></div>
  <div><label class="nhan" for="{id}d">Đến ngày</label><ONgay id="{id}d" giaTri={den} toiDa={moiNgay ? undefined : homNay()} doi={doiDen} /></div>
</div>
