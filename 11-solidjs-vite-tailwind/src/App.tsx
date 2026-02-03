import { createSignal, createMemo, createEffect, For, Show } from 'solid-js';

// --- 型定義 ---
interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = 'all' | 'active' | 'completed';

const STORAGE_KEY = 'solidjs-todos';

// --- localStorageユーティリティ ---
function loadTodos(): Todo[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('localStorage読み込みエラー:', error);
    return [];
  }
}

function saveTodos(todos: Todo[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('localStorage保存エラー:', error);
  }
}

/**
 * メインアプリケーション
 */
export default function App() {
  const [todos, setTodos] = createSignal<Todo[]>(loadTodos());
  const [filter, setFilter] = createSignal<FilterType>('all');
  const [newTitle, setNewTitle] = createSignal('');
  const [error, setError] = createSignal('');
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [editTitle, setEditTitle] = createSignal('');

  // todosが変更されたら保存
  createEffect(() => {
    saveTodos(todos());
  });

  // フィルタリングされたTodos
  const filteredTodos = createMemo(() => {
    const f = filter();
    const t = todos();
    switch (f) {
      case 'active':
        return t.filter((todo) => !todo.completed);
      case 'completed':
        return t.filter((todo) => todo.completed);
      default:
        return t;
    }
  });

  // 統計情報
  const stats = createMemo(() => {
    const t = todos();
    return {
      total: t.length,
      active: t.filter((todo) => !todo.completed).length,
      completed: t.filter((todo) => todo.completed).length,
    };
  });

  // Todo追加
  const addTodo = (e: Event) => {
    e.preventDefault();
    const title = newTitle().trim();
    if (!title) {
      setError('タスク名を入力してください');
      return;
    }

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: Date.now(),
    };

    setTodos([...todos(), newTodo]);
    setNewTitle('');
    setError('');
  };

  // Todo削除
  const deleteTodo = (id: string) => {
    setTodos(todos().filter((t) => t.id !== id));
  };

  // 完了トグル
  const toggleTodo = (id: string) => {
    setTodos(
      todos().map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  // 編集開始
  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  // 編集保存
  const saveEdit = (id: string) => {
    const title = editTitle().trim();
    if (!title) return;

    setTodos(
      todos().map((t) =>
        t.id === id ? { ...t, title } : t
      )
    );
    setEditingId(null);
    setEditTitle('');
  };

  // 編集キャンセル
  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
  };

  // 完了済み削除
  const clearCompleted = () => {
    if (confirm('完了済みのタスクを全て削除しますか？')) {
      setTodos(todos().filter((t) => !t.completed));
    }
  };

  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'すべて' },
    { value: 'active', label: '未完了' },
    { value: 'completed', label: '完了済み' },
  ];

  return (
    <div class="min-h-screen bg-gradient-to-br from-rose-50 to-pink-100 py-8 px-4">
      <div class="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <header class="text-center mb-8">
          <h1 class="text-4xl font-bold text-gray-800 mb-2">📝 Todo App</h1>
          <p class="text-gray-600">SolidJS + Vite + Tailwind CSS</p>
        </header>

        {/* メインコンテンツ */}
        <main class="bg-white rounded-xl shadow-lg p-6">
          {/* 入力フォーム */}
          <form onSubmit={addTodo} class="mb-6">
            <div class="flex gap-2">
              <input
                type="text"
                value={newTitle()}
                onInput={(e) => {
                  setNewTitle(e.currentTarget.value);
                  if (error()) setError('');
                }}
                placeholder="新しいタスクを入力..."
                class="flex-1 px-4 py-3 border border-gray-300 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent
                       placeholder-gray-400 transition-all"
              />
              <button
                type="submit"
                class="px-6 py-3 bg-rose-500 text-white font-medium rounded-lg
                       hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2
                       transition-colors"
              >
                追加
              </button>
            </div>
            <Show when={error()}>
              <p class="mt-2 text-sm text-red-500">{error()}</p>
            </Show>
          </form>

          {/* フィルター */}
          <div class="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-gray-100 rounded-lg">
            <div class="flex gap-2">
              <For each={filters}>
                {(f) => (
                  <button
                    onClick={() => setFilter(f.value)}
                    class={`px-4 py-2 rounded-lg font-medium transition-colors
                           ${filter() === f.value
                             ? 'bg-rose-500 text-white'
                             : 'bg-white text-gray-600 hover:bg-gray-200'}`}
                  >
                    {f.label}
                    <span class="ml-2 text-sm opacity-75">
                      ({f.value === 'all' ? stats().total : f.value === 'active' ? stats().active : stats().completed})
                    </span>
                  </button>
                )}
              </For>
            </div>

            <Show when={stats().completed > 0}>
              <button
                onClick={clearCompleted}
                class="px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                完了済みを削除
              </button>
            </Show>
          </div>

          {/* Todoリスト */}
          <ul class="space-y-3">
            <For each={filteredTodos()}>
              {(todo) => (
                <li
                  class={`group flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border
                          transition-all hover:shadow-md ${todo.completed ? 'bg-gray-50' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                    class="w-5 h-5 text-rose-500 rounded border-gray-300 focus:ring-rose-500 cursor-pointer"
                  />

                  <Show
                    when={editingId() === todo.id}
                    fallback={
                      <span
                        onDblClick={() => startEdit(todo)}
                        class={`flex-1 cursor-pointer select-none
                                ${todo.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}
                      >
                        {todo.title}
                      </span>
                    }
                  >
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        saveEdit(todo.id);
                      }}
                      class="flex-1 flex gap-2"
                    >
                      <input
                        type="text"
                        value={editTitle()}
                        onInput={(e) => setEditTitle(e.currentTarget.value)}
                        onKeyDown={(e) => e.key === 'Escape' && cancelEdit()}
                        ref={(el) => el && setTimeout(() => { el.focus(); el.select(); }, 0)}
                        class="flex-1 px-2 py-1 border border-rose-300 rounded
                               focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                      <button type="submit" class="px-3 py-1 text-sm text-white bg-rose-500 rounded hover:bg-rose-600">保存</button>
                      <button type="button" onClick={cancelEdit} class="px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 rounded">キャンセル</button>
                    </form>
                  </Show>

                  <Show when={editingId() !== todo.id}>
                    <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => startEdit(todo)}
                        class="px-3 py-1 text-sm text-rose-500 hover:bg-rose-50 rounded transition-colors"
                      >
                        編集
                      </button>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        class="px-3 py-1 text-sm text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        削除
                      </button>
                    </div>
                  </Show>
                </li>
              )}
            </For>
          </ul>

          {/* 空メッセージ */}
          <Show when={filteredTodos().length === 0}>
            <div class="text-center py-12 text-gray-400">
              <p class="text-lg">タスクがありません</p>
              <p class="text-sm mt-2">新しいタスクを追加してください</p>
            </div>
          </Show>
        </main>

        {/* フッター */}
        <footer class="text-center mt-6 text-sm text-gray-500">
          <p>ダブルクリックで編集 | データはlocalStorageに保存されます</p>
        </footer>
      </div>
    </div>
  );
}
