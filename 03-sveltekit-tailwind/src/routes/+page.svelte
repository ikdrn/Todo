<script lang="ts">
  import { onMount } from 'svelte';
  import { todos } from '$lib/stores/todos';
  import TodoInput from '$lib/components/TodoInput.svelte';
  import TodoFilter from '$lib/components/TodoFilter.svelte';
  import TodoList from '$lib/components/TodoList.svelte';

  // SSR後にlocalStorageから再読み込み
  onMount(() => {
    todos.init();
  });
</script>

<svelte:head>
  <title>Todo App - SvelteKit + Tailwind</title>
</svelte:head>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
  <div class="max-w-2xl mx-auto">
    <!-- ヘッダー -->
    <header class="text-center mb-8">
      <h1 class="text-4xl font-bold text-gray-800 mb-2">
        📝 Todo App
      </h1>
      <p class="text-gray-600">SvelteKit + Tailwind CSS</p>
    </header>

    <!-- メインコンテンツ -->
    <main class="bg-white rounded-xl shadow-lg p-6">
      <TodoInput />
      <TodoFilter />
      <TodoList />
    </main>

    <!-- フッター -->
    <footer class="text-center mt-6 text-sm text-gray-500">
      <p>ダブルクリックで編集 | データはlocalStorageに保存されます</p>
    </footer>
  </div>
</div>
