<script lang="ts">
  import { todos } from '$lib/stores/todos';
  import type { Todo } from '$lib/types/todo';

  export let todo: Todo;

  let isEditing = false;
  let editTitle = todo.title;

  function handleEdit() {
    isEditing = true;
    editTitle = todo.title;
  }

  function handleSave() {
    if (todos.update(todo.id, editTitle)) {
      isEditing = false;
    }
  }

  function handleCancel() {
    isEditing = false;
    editTitle = todo.title;
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  }
</script>

<li
  class="group flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border
         transition-all hover:shadow-md {todo.completed ? 'bg-gray-50' : ''}"
>
  <!-- チェックボックス -->
  <input
    type="checkbox"
    checked={todo.completed}
    on:change={() => todos.toggle(todo.id)}
    class="w-5 h-5 text-blue-500 rounded border-gray-300
           focus:ring-blue-500 cursor-pointer"
  />

  <!-- タイトル -->
  {#if isEditing}
    <input
      type="text"
      bind:value={editTitle}
      on:keydown={handleKeydown}
      on:blur={handleSave}
      class="flex-1 px-2 py-1 border border-blue-300 rounded
             focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  {:else}
    <span
      on:dblclick={handleEdit}
      class="flex-1 cursor-pointer select-none
             {todo.completed ? 'line-through text-gray-400' : 'text-gray-700'}"
      role="button"
      tabindex="0"
      on:keypress={(e) => e.key === 'Enter' && handleEdit()}
    >
      {todo.title}
    </span>
  {/if}

  <!-- アクションボタン -->
  <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
    {#if !isEditing}
      <button
        on:click={handleEdit}
        class="px-3 py-1 text-sm text-blue-500 hover:bg-blue-50 rounded transition-colors"
      >
        編集
      </button>
    {/if}
    <button
      on:click={() => todos.delete(todo.id)}
      class="px-3 py-1 text-sm text-red-500 hover:bg-red-50 rounded transition-colors"
    >
      削除
    </button>
  </div>
</li>
