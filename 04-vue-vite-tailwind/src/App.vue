<script setup lang="ts">
import { useTodos } from './composables/useTodos';
import TodoInput from './components/TodoInput.vue';
import TodoFilter from './components/TodoFilter.vue';
import TodoList from './components/TodoList.vue';

const {
  todos,
  filter,
  stats,
  addTodo,
  deleteTodo,
  toggleTodo,
  updateTodo,
  clearCompleted,
} = useTodos();
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
    <div class="max-w-2xl mx-auto">
      <!-- ヘッダー -->
      <header class="text-center mb-8">
        <h1 class="text-4xl font-bold text-gray-800 mb-2">
          📝 Todo App
        </h1>
        <p class="text-gray-600">Vue 3 + Vite + Tailwind CSS</p>
      </header>

      <!-- メインコンテンツ -->
      <main class="bg-white rounded-xl shadow-lg p-6">
        <TodoInput :on-add="addTodo" />
        <TodoFilter
          :filter="filter"
          :stats="stats"
          :on-filter-change="(f) => filter = f"
          :on-clear-completed="clearCompleted"
        />
        <TodoList
          :todos="todos"
          :on-toggle="toggleTodo"
          :on-delete="deleteTodo"
          :on-update="updateTodo"
        />
      </main>

      <!-- フッター -->
      <footer class="text-center mt-6 text-sm text-gray-500">
        <p>ダブルクリックで編集 | データはlocalStorageに保存されます</p>
      </footer>
    </div>
  </div>
</template>
