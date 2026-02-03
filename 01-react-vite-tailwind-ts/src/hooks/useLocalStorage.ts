import { useState, useEffect } from 'react';

/**
 * localStorageと同期するカスタムフック
 * @param key - localStorage のキー
 * @param initialValue - 初期値
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  // localStorageから初期値を取得、なければinitialValueを使用
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('localStorage読み込みエラー:', error);
      return initialValue;
    }
  });

  // 値が変更されたらlocalStorageに保存
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error('localStorage保存エラー:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
