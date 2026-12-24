<script lang="ts">let { dong = 6 }: { dong?: number } = $props()</script>
<div class="space-y-2" aria-busy="true" aria-label="Đang tải">
  {#each { length: dong }, i (i)}
    <div class="the flex animate-pulse items-center gap-3 p-3">
      <div class="size-14 shrink-0 rounded-xl bg-stone-200"></div>
      <div class="flex-1 space-y-2"><div class="h-4 w-3/4 rounded bg-stone-200"></div><div class="h-4 w-1/3 rounded bg-stone-200"></div></div>
    </div>
  {/each}
</div>
