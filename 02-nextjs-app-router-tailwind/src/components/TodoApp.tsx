'use client';

import { useState, FormEvent } from 'react';
import { useTodos } from '@/hooks/useTodos';
import type { Todo, FilterType } from '@/types/todo';

/**
 * Todoアプリ メインコンポーネント（クライアントコンポーネント）
 */
export function TodoApp() {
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
    isLoaded,
  } = useTodos();

  const [newTitle, setNewTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setError('タスク名を入力してください');
      return;
    }
    if (addTodo(newTitle)) {
      setNewTitle('');
      setError('');
    }
  };

  // ローディング中の表示
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 入力フォーム */}
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-blue-500 text-white font-medium rounded-lg
                       hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                       transition-colors"
          >
            追加
          </button>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </form>

      {/* フィルター */}
      <FilterBar
        filter={filter}
        onFilterChange={setFilter}
        stats={stats}
        onClearCompleted={clearCompleted}
      />

      {/* Todoリスト */}
      <TodoList
        todos={todos}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
        onUpdate={updateTodo}
      />
    </div>
  );
}

/**
 * フィルターバーコンポーネント
 */
function FilterBar({
  filter,
  onFilterChange,
  stats,
  onClearCompleted,
}: {
  filter: FilterType;
  onFilterChange: (f: FilterType) => void;
  stats: { total: number; active: number; completed: number };
  onClearCompleted: () => void;
}) {
  const filters: { value: FilterType; label: string; count: number }[] = [
    { value: 'all', label: 'すべて', count: stats.total },
    { value: 'active', label: '未完了', count: stats.active },
    { value: 'completed', label: '完了済み', count: stats.completed },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gray-100 rounded-lg">
      <div className="flex gap-2">
        {filters.map(({ value, label, count }) => (
          <button
            key={value}
            onClick={() => onFilterChange(value)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors
                       ${filter === value
                         ? 'bg-blue-500 text-white'
                         : 'bg-white text-gray-600 hover:bg-gray-200'}`}
          >
            {label}
            <span className="ml-2 text-sm opacity-75">({count})</span>
          </button>
        ))}
      </div>
      {stats.completed > 0 && (
        <button
          onClick={onClearCompleted}
          className="px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          完了済みを削除
        </button>
      )}
    </div>
  );
}

/**
 * Todoリストコンポーネント
 */
function TodoList({
  todos,
  onToggle,
  onDelete,
  onUpdate,
}: {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string) => boolean;
}) {
  if (todos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">タスクがありません</p>
        <p className="text-sm mt-2">新しいタスクを追加してください</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </ul>
  );
}

/**
 * Todoアイテムコンポーネント
 */
function TodoItem({
  todo,
  onToggle,
  onDelete,
  onUpdate,
}: {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string) => boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);

  const handleSave = () => {
    if (onUpdate(todo.id, editTitle)) {
      setIsEditing(false);
    }
  };

  return (
    <li className={`group flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border
                    transition-all hover:shadow-md ${todo.completed ? 'bg-gray-50' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        className="w-5 h-5 text-blue-500 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
      />

      {isEditing ? (
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') {
              setIsEditing(false);
              setEditTitle(todo.title);
            }
          }}
          onBlur={handleSave}
          autoFocus
          className="flex-1 px-2 py-1 border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ) : (
        <span
          onDoubleClick={() => setIsEditing(true)}
          className={`flex-1 cursor-pointer select-none
                      ${todo.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}
        >
          {todo.title}
        </span>
      )}

      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-sm text-blue-500 hover:bg-blue-50 rounded transition-colors"
          >
            編集
          </button>
        )}
        <button
          onClick={() => onDelete(todo.id)}
          className="px-3 py-1 text-sm text-red-500 hover:bg-red-50 rounded transition-colors"
        >
          削除
        </button>
      </div>
    </li>
  );
}
