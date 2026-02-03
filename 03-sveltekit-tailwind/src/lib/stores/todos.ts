import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';
import type { Todo, FilterType } from '$lib/types/todo';

const STORAGE_KEY = 'sveltekit-todos';

/**
 * localStorageから初期値を読み込み
 */
function loadTodos(): Todo[] {
  if (!browser) return [];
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
  if (!browser) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('localStorage保存エラー:', error);
  }
}

// Todoリストストア
function createTodosStore() {
  const { subscribe, set, update } = writable<Todo[]>(loadTodos());

  // 変更時に自動保存
  subscribe((todos) => {
    saveTodos(todos);
  });

  return {
    subscribe,

    // 新しいTodoを追加
    add: (title: string): boolean => {
      const trimmedTitle = title.trim();
      if (!trimmedTitle) return false;

      const newTodo: Todo = {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        completed: false,
        createdAt: Date.now(),
      };

      update((todos) => [...todos, newTodo]);
      return true;
    },

    // Todoを削除
    delete: (id: string) => {
      update((todos) => todos.filter((todo) => todo.id !== id));
    },

    // 完了状態をトグル
    toggle: (id: string) => {
      update((todos) =>
        todos.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    },

    // Todoのタイトルを更新
    update: (id: string, title: string): boolean => {
      const trimmedTitle = title.trim();
      if (!trimmedTitle) return false;

      update((todos) =>
        todos.map((todo) =>
          todo.id === id ? { ...todo, title: trimmedTitle } : todo
        )
      );
      return true;
    },

    // 完了済みをすべて削除
    clearCompleted: () => {
      update((todos) => todos.filter((todo) => !todo.completed));
    },

    // 初期化（SSR後のhydration用）
    init: () => {
      set(loadTodos());
    },
  };
}

// フィルターストア
export const filter = writable<FilterType>('all');

// Todosストア
export const todos = createTodosStore();

// フィルタリングされたTodos
export const filteredTodos = derived(
  [todos, filter],
  ([$todos, $filter]) => {
    switch ($filter) {
      case 'active':
        return $todos.filter((todo) => !todo.completed);
      case 'completed':
        return $todos.filter((todo) => todo.completed);
      default:
        return $todos;
    }
  }
);

// 統計情報
export const stats = derived(todos, ($todos) => ({
  total: $todos.length,
  active: $todos.filter((t) => !t.completed).length,
  completed: $todos.filter((t) => t.completed).length,
}));
