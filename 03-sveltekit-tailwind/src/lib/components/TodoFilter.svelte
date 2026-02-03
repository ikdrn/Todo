<script lang="ts">
  import { filter, stats, todos } from '$lib/stores/todos';
  import type { FilterType } from '$lib/types/todo';

  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'すべて' },
    { value: 'active', label: '未完了' },
    { value: 'completed', label: '完了済み' },
  ];

  function getCount(value: FilterType, s: typeof $stats): number {
    switch (value) {
      case 'all': return s.total;
      case 'active': return s.active;
      case 'completed': return s.completed;
    }
  }
</script>

<div class="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-gray-100 rounded-lg">
  <!-- フィルタボタン -->
  <div class="flex gap-2">
    {#each filters as { value, label }}
      <button
        on:click={() => filter.set(value)}
        class="px-4 py-2 rounded-lg font-medium transition-colors
               {$filter === value
                 ? 'bg-blue-500 text-white'
                 : 'bg-white text-gray-600 hover:bg-gray-200'}"
      >
        {label}
        <span class="ml-2 text-sm opacity-75">({getCount(value, $stats)})</span>
      </button>
    {/each}
  </div>

  <!-- 完了済みをクリア -->
  {#if $stats.completed > 0}
    <button
      on:click={() => todos.clearCompleted()}
      class="px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
    >
      完了済みを削除
    </button>
  {/if}
</div>
