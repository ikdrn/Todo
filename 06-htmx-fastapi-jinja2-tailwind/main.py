"""
Todo App - FastAPI + htmx + Jinja2 + Tailwind CSS
データはインメモリで保存（サーバー再起動で消去）
"""

from fastapi import FastAPI, Request, Form, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from typing import Optional
from uuid import uuid4
from datetime import datetime

app = FastAPI(title="Todo App")
templates = Jinja2Templates(directory="templates")


# --- モデル定義 ---
class Todo(BaseModel):
    id: str
    title: str
    completed: bool = False
    created_at: int


# --- インメモリストア ---
class TodoStore:
    def __init__(self):
        self.todos: dict[str, Todo] = {}
        self.order: list[str] = []  # 順序を保持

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
            title=title.strip(),
            completed=False,
            created_at=int(datetime.now().timestamp() * 1000)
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
@app.get("/", response_class=HTMLResponse)
async def index(request: Request, filter: str = "all"):
    """メインページ"""
    todos = filter_todos(store.get_all(), filter)
    stats = store.stats()
    return templates.TemplateResponse("index.html", {
        "request": request,
        "todos": todos,
        "filter": filter,
        **stats
    })


@app.post("/todos", response_class=HTMLResponse)
async def add_todo(request: Request, title: str = Form(...)):
    """Todoを追加"""
    if not title.strip():
        raise HTTPException(status_code=400, detail="タスク名を入力してください")

    todo = store.add(title)
    return templates.TemplateResponse("partials/todo_item.html", {
        "request": request,
        "todo": todo
    })


@app.delete("/todos/{todo_id}", response_class=HTMLResponse)
async def delete_todo(todo_id: str):
    """Todoを削除"""
    if not store.delete(todo_id):
        raise HTTPException(status_code=404, detail="Todo not found")
    return ""


@app.patch("/todos/{todo_id}/toggle", response_class=HTMLResponse)
async def toggle_todo(request: Request, todo_id: str):
    """完了状態をトグル"""
    todo = store.toggle(todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return templates.TemplateResponse("partials/todo_item.html", {
        "request": request,
        "todo": todo
    })


@app.patch("/todos/{todo_id}", response_class=HTMLResponse)
async def update_todo(request: Request, todo_id: str, title: str = Form(...)):
    """Todoを更新"""
    if not title.strip():
        raise HTTPException(status_code=400, detail="タスク名を入力してください")

    todo = store.update(todo_id, title)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return templates.TemplateResponse("partials/todo_item.html", {
        "request": request,
        "todo": todo
    })


@app.delete("/todos/completed", response_class=HTMLResponse)
async def clear_completed():
    """完了済みを全て削除"""
    store.clear_completed()
    return ""


@app.get("/todos", response_class=HTMLResponse)
async def get_todos(request: Request, filter: str = "all"):
    """Todoリストを取得（フィルタ変更時）"""
    todos = filter_todos(store.get_all(), filter)
    return templates.TemplateResponse("partials/todo_list.html", {
        "request": request,
        "todos": todos
    })


@app.get("/stats", response_class=HTMLResponse)
async def get_stats(request: Request):
    """統計情報を取得"""
    stats = store.stats()
    return templates.TemplateResponse("partials/stats.html", {
        "request": request,
        **stats
    })


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
