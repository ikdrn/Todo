/**
 * Todo アイテムの型定義
 */
export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
}

/**
 * フィルタの種類
 */
export type FilterType = 'all' | 'active' | 'completed';
