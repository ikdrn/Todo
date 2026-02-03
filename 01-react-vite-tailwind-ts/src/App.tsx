import { TodoInput } from './components/TodoInput';
import { TodoFilter } from './components/TodoFilter';
import { TodoList } from './components/TodoList';
import { useTodos } from './hooks/useTodos';

/**
 * メインアプリケーションコンポーネント
 */
function App() {
  const {
    todos,
    filter,
    setFilter,
    addTodo,
    deleteTodo,
    toggleTodo,
    updateTodo,
    clearCompleted,
    stats,
  } = useTodos();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            📝 Todo App
          </h1>
          <p className="text-gray-600">React + Vite + Tailwind + TypeScript</p>
        </header>

        {/* メインコンテンツ */}
        <main className="bg-white rounded-xl shadow-lg p-6">
          <TodoInput onAdd={addTodo} />
          <TodoFilter
            filter={filter}
            onFilterChange={setFilter}
            stats={stats}
            onClearCompleted={clearCompleted}
          />
          <TodoList
            todos={todos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onUpdate={updateTodo}
          />
        </main>

        {/* フッター */}
        <footer className="text-center mt-6 text-sm text-gray-500">
          <p>ダブルクリックで編集 | データはlocalStorageに保存されます</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
