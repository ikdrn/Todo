"""
Todo App - Flask + htmx + Jinja2 + Tailwind CSS
データはインメモリで保存（サーバー再起動で消去）
"""

from flask import Flask, render_template, request, abort
from uuid import uuid4
from datetime import datetime
from dataclasses import dataclass, field
from typing import Optional

app = Flask(__name__)


# --- モデル定義 ---
@dataclass
class Todo:
    id: str
    title: str
    completed: bool = False
    created_at: int = field(default_factory=lambda: int(datetime.now().timestamp() * 1000))


# --- インメモリストア ---
class TodoStore:
    def __init__(self):
        self.todos: dict[str, Todo] = {}
        self.order: list[str] = []

    def get_all(self) -> list[Todo]:
        """全てのTodoを取得"""
        return [self.todos[id] for id in self.order if id in self.todos]

    def get(self, id: str) -> Optional[Todo]:
        """指定IDのTodoを取得"""
        return self.todos.get(id)

    def add(self, title: str) -> Todo:
        """新しいTodoを追加"""
        todo = Todo(
            id=str(uuid4()),
            title=title.strip()
        )
        self.todos[todo.id] = todo
        self.order.append(todo.id)
        return todo

    def update(self, id: str, title: str) -> Optional[Todo]:
        """Todoのタイトルを更新"""
        if id in self.todos:
            self.todos[id].title = title.strip()
            return self.todos[id]
        return None

    def toggle(self, id: str) -> Optional[Todo]:
        """完了状態をトグル"""
        if id in self.todos:
            self.todos[id].completed = not self.todos[id].completed
            return self.todos[id]
        return None

    def delete(self, id: str) -> bool:
        """Todoを削除"""
        if id in self.todos:
            del self.todos[id]
            self.order = [oid for oid in self.order if oid != id]
            return True
        return False

    def clear_completed(self) -> None:
        """完了済みを全て削除"""
        completed_ids = [id for id, todo in self.todos.items() if todo.completed]
        for id in completed_ids:
            del self.todos[id]
        self.order = [oid for oid in self.order if oid in self.todos]

    def stats(self) -> dict:
        """統計情報を取得"""
        total = len(self.todos)
        completed = sum(1 for todo in self.todos.values() if todo.completed)
        return {
            "total": total,
            "active": total - completed,
            "completed": completed
        }


# グローバルストア
store = TodoStore()


def filter_todos(todos: list[Todo], filter_type: str) -> list[Todo]:
    """Todoをフィルタリング"""
    if filter_type == "active":
        return [t for t in todos if not t.completed]
    elif filter_type == "completed":
        return [t for t in todos if t.completed]
    return todos


# --- ルート定義 ---
@app.route("/")
def index():
    """メインページ"""
    filter_type = request.args.get("filter", "all")
    todos = filter_todos(store.get_all(), filter_type)
    stats = store.stats()
    return render_template("index.html",
                           todos=todos,
                           filter=filter_type,
                           **stats)


@app.route("/todos", methods=["POST"])
def add_todo():
    """Todoを追加"""
    title = request.form.get("title", "").strip()
    if not title:
        return "タスク名を入力してください", 400

    todo = store.add(title)
    return render_template("partials/todo_item.html", todo=todo)


@app.route("/todos/<todo_id>", methods=["DELETE"])
def delete_todo(todo_id):
    """Todoを削除"""
    if not store.delete(todo_id):
        abort(404)
    return ""


@app.route("/todos/<todo_id>/toggle", methods=["PATCH"])
def toggle_todo(todo_id):
    """完了状態をトグル"""
    todo = store.toggle(todo_id)
    if not todo:
        abort(404)
    return render_template("partials/todo_item.html", todo=todo)


@app.route("/todos/<todo_id>", methods=["PATCH"])
def update_todo(todo_id):
    """Todoを更新"""
    title = request.form.get("title", "").strip()
    if not title:
        return "タスク名を入力してください", 400

    todo = store.update(todo_id, title)
    if not todo:
        abort(404)
    return render_template("partials/todo_item.html", todo=todo)


@app.route("/todos/completed", methods=["DELETE"])
def clear_completed():
    """完了済みを全て削除"""
    store.clear_completed()
    return ""


@app.route("/todos")
def get_todos():
    """Todoリストを取得（フィルタ変更時）"""
    filter_type = request.args.get("filter", "all")
    todos = filter_todos(store.get_all(), filter_type)
    return render_template("partials/todo_list.html", todos=todos)


@app.route("/stats")
def get_stats():
    """統計情報を取得"""
    stats = store.stats()
    return render_template("partials/stats.html", **stats)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
