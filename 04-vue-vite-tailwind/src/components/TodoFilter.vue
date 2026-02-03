<script setup lang="ts">
import type { FilterType } from '../types/todo';

const props = defineProps<{
  filter: FilterType;
  stats: { total: number; active: number; completed: number };
  onFilterChange: (filter: FilterType) => void;
  onClearCompleted: () => void;
}>();

const filters: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'active', label: '未完了' },
  { value: 'completed', label: '完了済み' },
];

function getCount(value: FilterType): number {
  switch (value) {
    case 'all': return props.stats.total;
    case 'active': return props.stats.active;
    case 'completed': return props.stats.completed;
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-gray-100 rounded-lg">
    <!-- フィルタボタン -->
    <div class="flex gap-2">
      <button
        v-for="{ value, label } in filters"
        :key="value"
        @click="onFilterChange(value)"
        class="px-4 py-2 rounded-lg font-medium transition-colors"
        :class="filter === value
          ? 'bg-blue-500 text-white'
          : 'bg-white text-gray-600 hover:bg-gray-200'"
      >
        {{ label }}
        <span class="ml-2 text-sm opacity-75">({{ getCount(value) }})</span>
      </button>
    </div>

    <!-- 完了済みをクリア -->
    <button
      v-if="stats.completed > 0"
      @click="onClearCompleted"
      class="px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
    >
      完了済みを削除
    </button>
  </div>
</template>
