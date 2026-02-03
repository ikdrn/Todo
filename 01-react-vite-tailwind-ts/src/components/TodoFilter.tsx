import type { FilterType } from '../types/todo';

interface TodoFilterProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  stats: {
    total: number;
    active: number;
    completed: number;
  };
  onClearCompleted: () => void;
}

/**
 * フィルタリングコンポーネント
 */
export function TodoFilter({ filter, onFilterChange, stats, onClearCompleted }: TodoFilterProps) {
  const filters: { value: FilterType; label: string; count: number }[] = [
    { value: 'all', label: 'すべて', count: stats.total },
    { value: 'active', label: '未完了', count: stats.active },
    { value: 'completed', label: '完了済み', count: stats.completed },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-gray-100 rounded-lg">
      {/* フィルタボタン */}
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

      {/* 完了済みをクリア */}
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
