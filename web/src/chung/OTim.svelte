<script lang="ts">
  import Search from '@lucide/svelte/icons/search'
  import X from '@lucide/svelte/icons/x'
  let { giaTri = $bindable(''), goi = 'Tìm tên hàng' }: { giaTri?: string; goi?: string } = $props()
</script>
<div class="relative flex-1">
  <Search class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-mo" size={20} />
  <input class="o pr-11 pl-10" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder={goi} aria-label={goi} bind:value={giaTri} />
  {#if giaTri}<button class="absolute top-0 right-0 flex h-full w-11 items-center justify-center text-mo" onclick={() => (giaTri = '')} aria-label="Xoá chữ tìm"><X size={20} /></button>{/if}
</div>
