<script lang="ts">
  import HopThoai from './HopThoai.svelte'
  let { ds, onDung, onSua }: { ds: string[]; onDung: () => void; onSua: () => void } = $props()
</script>
<HopThoai tieuDe="Kiểm tra lại giúp" onDong={onSua}>
  <ul class="mb-3 list-disc space-y-1 pl-5">{#each ds as d (d)}<li class="break-words">{d}</li>{/each}</ul>
  <div class="grid grid-cols-2 gap-2"><button type="button" class="nut-phu" onclick={onDung}>Đúng rồi, lưu</button><button type="button" class="nut-chinh" onclick={onSua}>Sửa lại</button></div>
</HopThoai>
