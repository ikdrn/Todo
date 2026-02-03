import { ref, computed, watch } from 'vue';
import type { Todo, FilterType } from '../types/todo';

const STORAGE_KEY = 'vue-todos';

/**
 * localStorageから読み込み
 */
function loadTodos(): Todo[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('localStorage読み込みエラー:', error);
    return [];
  }
}

/**
 * localStorageに保存
 */
function saveTodos(todos: Todo[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('localStorage保存エラー:', error);
  }
}

/**
 * Todo操作のComposable
 */
export function useTodos() {
  const todos = ref<Todo[]>(loadTodos());
  const filter = ref<FilterType>('all');

  // 変更時に自動保存
  watch(todos, (newTodos) => {
    saveTodos(newTodos);
  }, { deep: true });

  // フィルタリングされたTodos
  const filteredTodos = computed(() => {
    switch (filter.value) {
      case 'active':
        return todos.value.filter((todo) => !todo.completed);
      case 'completed':
        return todos.value.filter((todo) => todo.completed);
      default:
        return todos.value;
    }
  });

  // 統計情報
  const stats = computed(() => ({
    total: todos.value.length,
    active: todos.value.filter((t) => !t.completed).length,
    completed: todos.value.filter((t) => t.completed).length,
  }));

  // 新しいTodoを追加
  function addTodo(title: string): boolean {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return false;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      completed: false,
      createdAt: Date.now(),
    };

    todos.value.push(newTodo);
    return true;
  }

  // Todoを削除
  function deleteTodo(id: string): void {
    const index = todos.value.findIndex((todo) => todo.id === id);
    if (index !== -1) {
      todos.value.splice(index, 1);
    }
  }

  // 完了状態をトグル
  function toggleTodo(id: string): void {
    const todo = todos.value.find((t) => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
    }
  }

  // Todoのタイトルを更新
  function updateTodo(id: string, title: string): boolean {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return false;

    const todo = todos.value.find((t) => t.id === id);
    if (todo) {
      todo.title = trimmedTitle;
    }
    return true;
  }

  // 完了済みをすべて削除
  function clearCompleted(): void {
    todos.value = todos.value.filter((todo) => !todo.completed);
  }

  return {
    todos: filteredTodos,
    filter,
    stats,
    addTodo,
    deleteTodo,
    toggleTodo,
    updateTodo,
    clearCompleted,
  };
}
