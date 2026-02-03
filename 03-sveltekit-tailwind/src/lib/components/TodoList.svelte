<script lang="ts">
  import { filteredTodos } from '$lib/stores/todos';
  import TodoItem from './TodoItem.svelte';
</script>

{#if $filteredTodos.length === 0}
  <div class="text-center py-12 text-gray-400">
    <p class="text-lg">タスクがありません</p>
    <p class="text-sm mt-2">新しいタスクを追加してください</p>
  </div>
{:else}
  <ul class="space-y-3">
    {#each $filteredTodos as todo (todo.id)}
      <TodoItem {todo} />
    {/each}
  </ul>
{/if}
