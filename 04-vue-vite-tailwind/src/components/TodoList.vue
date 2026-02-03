<script setup lang="ts">
import type { Todo } from '../types/todo';
import TodoItem from './TodoItem.vue';

defineProps<{
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string) => boolean;
}>();
</script>

<template>
  <div v-if="todos.length === 0" class="text-center py-12 text-gray-400">
    <p class="text-lg">タスクがありません</p>
    <p class="text-sm mt-2">新しいタスクを追加してください</p>
  </div>

  <ul v-else class="space-y-3">
    <TodoItem
      v-for="todo in todos"
      :key="todo.id"
      :todo="todo"
      :on-toggle="onToggle"
      :on-delete="onDelete"
      :on-update="onUpdate"
    />
  </ul>
</template>
