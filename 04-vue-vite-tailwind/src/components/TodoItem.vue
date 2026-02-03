<script setup lang="ts">
import { ref, nextTick } from 'vue';
import type { Todo } from '../types/todo';

const props = defineProps<{
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string) => boolean;
}>();

const isEditing = ref(false);
const editTitle = ref(props.todo.title);
const inputRef = ref<HTMLInputElement | null>(null);

async function handleEdit() {
  isEditing.value = true;
  editTitle.value = props.todo.title;
  await nextTick();
  inputRef.value?.focus();
  inputRef.value?.select();
}

function handleSave() {
  if (props.onUpdate(props.todo.id, editTitle.value)) {
    isEditing.value = false;
  }
}

function handleCancel() {
  isEditing.value = false;
  editTitle.value = props.todo.title;
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    handleSave();
  } else if (e.key === 'Escape') {
    handleCancel();
  }
}
</script>

<template>
  <li
    class="group flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border
           transition-all hover:shadow-md"
    :class="{ 'bg-gray-50': todo.completed }"
  >
    <!-- チェックボックス -->
    <input
      type="checkbox"
      :checked="todo.completed"
      @change="onToggle(todo.id)"
      class="w-5 h-5 text-blue-500 rounded border-gray-300
             focus:ring-blue-500 cursor-pointer"
    />

    <!-- タイトル -->
    <input
      v-if="isEditing"
      ref="inputRef"
      v-model="editTitle"
      @keydown="handleKeydown"
      @blur="handleSave"
      type="text"
      class="flex-1 px-2 py-1 border border-blue-300 rounded
             focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
    <span
      v-else
      @dblclick="handleEdit"
      class="flex-1 cursor-pointer select-none"
      :class="todo.completed ? 'line-through text-gray-400' : 'text-gray-700'"
    >
      {{ todo.title }}
    </span>

    <!-- アクションボタン -->
    <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <button
        v-if="!isEditing"
        @click="handleEdit"
        class="px-3 py-1 text-sm text-blue-500 hover:bg-blue-50 rounded transition-colors"
      >
        編集
      </button>
      <button
        @click="onDelete(todo.id)"
        class="px-3 py-1 text-sm text-red-500 hover:bg-red-50 rounded transition-colors"
      >
        削除
      </button>
    </div>
  </li>
</template>
