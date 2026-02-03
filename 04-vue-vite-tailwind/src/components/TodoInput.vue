<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
  onAdd: (title: string) => boolean;
}>();

const title = ref('');
const error = ref('');

function handleSubmit() {
  if (!title.value.trim()) {
    error.value = 'タスク名を入力してください';
    return;
  }

  if (props.onAdd(title.value)) {
    title.value = '';
    error.value = '';
  }
}

function handleInput() {
  if (error.value) {
    error.value = '';
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    title.value = '';
    error.value = '';
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="mb-6">
    <div class="flex gap-2">
      <input
        v-model="title"
        @input="handleInput"
        @keydown="handleKeydown"
        type="text"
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
    <p v-if="error" class="mt-2 text-sm text-red-500">{{ error }}</p>
  </form>
</template>
