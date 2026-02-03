import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import type { Todo } from '../types/todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string) => boolean;
}

/**
 * 個別のTodoアイテムコンポーネント
 */
export function TodoItem({ todo, onToggle, onDelete, onUpdate }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  // 編集モード開始時にフォーカス
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditTitle(todo.title);
  };

  const handleSave = () => {
    if (onUpdate(todo.id, editTitle)) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditTitle(todo.title);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  return (
    <li className={`group flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border
                    transition-all hover:shadow-md ${todo.completed ? 'bg-gray-50' : ''}`}>
      {/* チェックボックス */}
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        className="w-5 h-5 text-blue-500 rounded border-gray-300
                   focus:ring-blue-500 cursor-pointer"
      />

      {/* タイトル（編集モード / 表示モード） */}
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          className="flex-1 px-2 py-1 border border-blue-300 rounded
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ) : (
        <span
          onDoubleClick={handleEdit}
          className={`flex-1 cursor-pointer select-none
                      ${todo.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}
        >
          {todo.title}
        </span>
      )}

      {/* アクションボタン */}
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isEditing && (
          <button
            onClick={handleEdit}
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
