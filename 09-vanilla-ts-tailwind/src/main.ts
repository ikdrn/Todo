/**
 * Todo App - Vanilla TypeScript + Tailwind CSS
 * データはlocalStorageに保存
 */

// --- 型定義 ---
interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = 'all' | 'active' | 'completed';

// --- 定数 ---
const STORAGE_KEY = 'vanilla-ts-todos';

// --- 状態管理 ---
let todos: Todo[] = loadTodos();
let currentFilter: FilterType = 'all';

// --- DOM要素 ---
const form = document.getElementById('todo-form') as HTMLFormElement;
const input = document.getElementById('todo-input') as HTMLInputElement;
const errorMessage = document.getElementById('error-message') as HTMLElement;
const todoList = document.getElementById('todo-list') as HTMLUListElement;
const emptyMessage = document.getElementById('empty-message') as HTMLElement;
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed') as HTMLButtonElement;
const countAll = document.getElementById('count-all') as HTMLSpanElement;
const countActive = document.getElementById('count-active') as HTMLSpanElement;
const countCompleted = document.getElementById('count-completed') as HTMLSpanElement;

// --- ユーティリティ関数 ---

/** localStorageからTodoを読み込み */
function loadTodos(): Todo[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('localStorage読み込みエラー:', error);
    return [];
  }
}

/** localStorageにTodoを保存 */
function saveTodos(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('localStorage保存エラー:', error);
  }
}

/** UUIDを生成 */
function generateId(): string {
  return crypto.randomUUID();
}

/** フィルタリングされたTodoを取得 */
function getFilteredTodos(): Todo[] {
  switch (currentFilter) {
    case 'active':
      return todos.filter((t) => !t.completed);
    case 'completed':
      return todos.filter((t) => t.completed);
    default:
      return todos;
  }
}

/** 統計情報を計算 */
function getStats() {
  return {
    total: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };
}

// --- Todo操作 ---

/** Todoを追加 */
function addTodo(title: string): boolean {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return false;

  const newTodo: Todo = {
    id: generateId(),
    title: trimmedTitle,
    completed: false,
    createdAt: Date.now(),
  };

  todos.push(newTodo);
  saveTodos();
  return true;
}

/** Todoを削除 */
function deleteTodo(id: string): void {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
}

/** 完了状態をトグル */
function toggleTodo(id: string): void {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
  }
}

/** Todoを更新 */
function updateTodo(id: string, title: string): boolean {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return false;

  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.title = trimmedTitle;
    saveTodos();
  }
  return true;
}

/** 完了済みを全て削除 */
function clearCompleted(): void {
  todos = todos.filter((t) => !t.completed);
  saveTodos();
}

// --- レンダリング ---

/** Todoアイテムを作成 */
function createTodoElement(todo: Todo): HTMLLIElement {
  const li = document.createElement('li');
  li.id = `todo-${todo.id}`;
  li.className = `group flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border
                  transition-all hover:shadow-md ${todo.completed ? 'bg-gray-50' : ''}`;

  li.innerHTML = `
    <input
      type="checkbox"
      ${todo.completed ? 'checked' : ''}
      class="todo-checkbox w-5 h-5 text-purple-500 rounded border-gray-300 focus:ring-purple-500 cursor-pointer"
    />
    <span
      class="todo-title flex-1 cursor-pointer select-none ${todo.completed ? 'line-through text-gray-400' : 'text-gray-700'}"
    >
      ${escapeHtml(todo.title)}
    </span>
    <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <button class="edit-btn px-3 py-1 text-sm text-purple-500 hover:bg-purple-50 rounded transition-colors">
        編集
      </button>
      <button class="delete-btn px-3 py-1 text-sm text-red-500 hover:bg-red-50 rounded transition-colors">
        削除
      </button>
    </div>
  `;

  // イベントリスナー設定
  const checkbox = li.querySelector('.todo-checkbox') as HTMLInputElement;
  const titleSpan = li.querySelector('.todo-title') as HTMLSpanElement;
  const editBtn = li.querySelector('.edit-btn') as HTMLButtonElement;
  const deleteBtn = li.querySelector('.delete-btn') as HTMLButtonElement;

  checkbox.addEventListener('change', () => {
    toggleTodo(todo.id);
    render();
  });

  titleSpan.addEventListener('dblclick', () => startEdit(li, todo));
  editBtn.addEventListener('click', () => startEdit(li, todo));
  deleteBtn.addEventListener('click', () => {
    deleteTodo(todo.id);
    render();
  });

  return li;
}

/** 編集モードを開始 */
function startEdit(li: HTMLLIElement, todo: Todo): void {
  li.innerHTML = `
    <form class="edit-form flex-1 flex gap-2">
      <input
        type="text"
        value="${escapeHtml(todo.title)}"
        class="edit-input flex-1 px-2 py-1 border border-purple-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
      <button type="submit" class="px-3 py-1 text-sm text-white bg-purple-500 rounded hover:bg-purple-600">保存</button>
      <button type="button" class="cancel-btn px-3 py-1 text-sm text-gray-500 hover:bg-gray-100 rounded">キャンセル</button>
    </form>
  `;

  const editForm = li.querySelector('.edit-form') as HTMLFormElement;
  const editInput = li.querySelector('.edit-input') as HTMLInputElement;
  const cancelBtn = li.querySelector('.cancel-btn') as HTMLButtonElement;

  editInput.focus();
  editInput.select();

  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (updateTodo(todo.id, editInput.value)) {
      render();
    }
  });

  cancelBtn.addEventListener('click', () => render());

  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      render();
    }
  });
}

/** HTMLエスケープ */
function escapeHtml(str: string): string {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/** 画面を再描画 */
function render(): void {
  const filteredTodos = getFilteredTodos();
  const stats = getStats();

  // Todoリストをクリアして再描画
  todoList.innerHTML = '';
  filteredTodos.forEach((todo) => {
    todoList.appendChild(createTodoElement(todo));
  });

  // 空メッセージの表示/非表示
  emptyMessage.classList.toggle('hidden', filteredTodos.length > 0);

  // 統計情報を更新
  countAll.textContent = `(${stats.total})`;
  countActive.textContent = `(${stats.active})`;
  countCompleted.textContent = `(${stats.completed})`;

  // 完了済みを削除ボタンの表示/非表示
  clearCompletedBtn.classList.toggle('hidden', stats.completed === 0);

  // フィルターボタンのアクティブ状態を更新
  filterButtons.forEach((btn) => {
    const filter = btn.getAttribute('data-filter') as FilterType;
    if (filter === currentFilter) {
      btn.className = 'filter-btn px-4 py-2 rounded-lg font-medium transition-colors bg-purple-500 text-white';
    } else {
      btn.className = 'filter-btn px-4 py-2 rounded-lg font-medium transition-colors bg-white text-gray-600 hover:bg-gray-200';
    }
  });
}

// --- イベントリスナー設定 ---

// フォーム送信
form.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!input.value.trim()) {
    errorMessage.textContent = 'タスク名を入力してください';
    errorMessage.classList.remove('hidden');
    return;
  }

  if (addTodo(input.value)) {
    input.value = '';
    errorMessage.classList.add('hidden');
    render();
  }
});

// 入力時にエラーメッセージを消す
input.addEventListener('input', () => {
  if (!errorMessage.classList.contains('hidden')) {
    errorMessage.classList.add('hidden');
  }
});

// フィルターボタン
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.getAttribute('data-filter') as FilterType;
    render();
  });
});

// 完了済みを削除
clearCompletedBtn.addEventListener('click', () => {
  if (confirm('完了済みのタスクを全て削除しますか？')) {
    clearCompleted();
    render();
  }
});

// --- 初期化 ---
render();
