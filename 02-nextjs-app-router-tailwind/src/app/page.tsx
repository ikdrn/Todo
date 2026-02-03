import { TodoApp } from '@/components/TodoApp';

/**
 * ホームページ（サーバーコンポーネント）
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            📝 Todo App
          </h1>
          <p className="text-gray-600">Next.js App Router + Tailwind CSS</p>
        </header>

        {/* メインコンテンツ */}
        <main className="bg-white rounded-xl shadow-lg p-6">
          <TodoApp />
        </main>

        {/* フッター */}
        <footer className="text-center mt-6 text-sm text-gray-500">
          <p>ダブルクリックで編集 | データはlocalStorageに保存されます</p>
        </footer>
      </div>
    </div>
  );
}
