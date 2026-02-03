<script lang="ts">
  import { todos } from '$lib/stores/todos';

  let title = '';
  let error = '';

  function handleSubmit() {
    if (!title.trim()) {
      error = 'タスク名を入力してください';
      return;
    }

    if (todos.add(title)) {
      title = '';
      error = '';
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      title = '';
      error = '';
    }
  }
</script>

<form on:submit|preventDefault={handleSubmit} class="mb-6">
  <div class="flex gap-2">
    <input
      type="text"
      bind:value={title}
      on:input={() => error && (error = '')}
      on:keydown={handleKeydown}
      placeholder="新しいタスクを入力..."
      class="flex-1 px-4 py-3 border border-gray-300 rounded-lg
             focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
             placeholder-gray-400 transition-all"
    />
    <button
      type="submit"
      class="px-6 py-3 bg-blue-500 text-white font-medium rounded-lg
             hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
             transition-colors"
    >
      追加
    </button>
  </div>
  {#if error}
    <p class="mt-2 text-sm text-red-500">{error}</p>
  {/if}
</form>
