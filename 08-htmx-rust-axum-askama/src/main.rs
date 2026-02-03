//! Todo App - Rust (Axum) + htmx + askama + Tailwind CSS
//! データはインメモリで保存（サーバー再起動で消去）

use askama::Template;
use axum::{
    extract::{Form, Path, Query},
    http::StatusCode,
    response::{Html, IntoResponse},
    routing::{delete, get, patch, post},
    Router,
};
use once_cell::sync::Lazy;
use parking_lot::RwLock;
use serde::Deserialize;
use std::collections::HashMap;
use uuid::Uuid;

// --- モデル定義 ---

#[derive(Clone)]
struct Todo {
    id: String,
    title: String,
    completed: bool,
    created_at: i64,
}

// --- インメモリストア ---

struct TodoStore {
    todos: HashMap<String, Todo>,
    order: Vec<String>,
}

impl TodoStore {
    fn new() -> Self {
        Self {
            todos: HashMap::new(),
            order: Vec::new(),
        }
    }

    fn get_all(&self) -> Vec<Todo> {
        self.order
            .iter()
            .filter_map(|id| self.todos.get(id).cloned())
            .collect()
    }

    fn add(&mut self, title: String) -> Todo {
        let todo = Todo {
            id: Uuid::new_v4().to_string(),
            title,
            completed: false,
            created_at: chrono::Utc::now().timestamp_millis(),
        };
        self.todos.insert(todo.id.clone(), todo.clone());
        self.order.push(todo.id.clone());
        todo
    }

    fn get(&self, id: &str) -> Option<Todo> {
        self.todos.get(id).cloned()
    }

    fn update(&mut self, id: &str, title: String) -> Option<Todo> {
        if let Some(todo) = self.todos.get_mut(id) {
            todo.title = title;
            return Some(todo.clone());
        }
        None
    }

    fn toggle(&mut self, id: &str) -> Option<Todo> {
        if let Some(todo) = self.todos.get_mut(id) {
            todo.completed = !todo.completed;
            return Some(todo.clone());
        }
        None
    }

    fn delete(&mut self, id: &str) {
        self.todos.remove(id);
        self.order.retain(|oid| oid != id);
    }

    fn clear_completed(&mut self) {
        let completed_ids: Vec<_> = self
            .todos
            .iter()
            .filter(|(_, t)| t.completed)
            .map(|(id, _)| id.clone())
            .collect();
        for id in completed_ids {
            self.todos.remove(&id);
        }
        self.order.retain(|id| self.todos.contains_key(id));
    }

    fn stats(&self) -> (usize, usize, usize) {
        let total = self.todos.len();
        let completed = self.todos.values().filter(|t| t.completed).count();
        (total, total - completed, completed)
    }
}

// グローバルストア
static STORE: Lazy<RwLock<TodoStore>> = Lazy::new(|| RwLock::new(TodoStore::new()));

// --- フィルタリング ---

fn filter_todos(todos: Vec<Todo>, filter: &str) -> Vec<Todo> {
    match filter {
        "active" => todos.into_iter().filter(|t| !t.completed).collect(),
        "completed" => todos.into_iter().filter(|t| t.completed).collect(),
        _ => todos,
    }
}

// --- テンプレート定義 ---

#[derive(Template)]
#[template(path = "index.html")]
struct IndexTemplate {
    todos: Vec<Todo>,
    filter: String,
    total: usize,
    active: usize,
    completed: usize,
}

#[derive(Template)]
#[template(path = "todo_item.html")]
struct TodoItemTemplate {
    todo: Todo,
}

#[derive(Template)]
#[template(path = "todo_list.html")]
struct TodoListTemplate {
    todos: Vec<Todo>,
}

#[derive(Template)]
#[template(path = "stats.html")]
struct StatsTemplate {
    total: usize,
    active: usize,
    completed: usize,
}

// --- ハンドラ ---

#[derive(Deserialize)]
struct FilterQuery {
    filter: Option<String>,
}

#[derive(Deserialize)]
struct TodoForm {
    title: String,
}

async fn index(Query(query): Query<FilterQuery>) -> impl IntoResponse {
    let filter = query.filter.unwrap_or_else(|| "all".to_string());
    let store = STORE.read();
    let todos = filter_todos(store.get_all(), &filter);
    let (total, active, completed) = store.stats();

    IndexTemplate {
        todos,
        filter,
        total,
        active,
        completed,
    }
}

async fn add_todo(Form(form): Form<TodoForm>) -> impl IntoResponse {
    let title = form.title.trim().to_string();
    if title.is_empty() {
        return (StatusCode::BAD_REQUEST, Html("タスク名を入力してください".to_string())).into_response();
    }

    let todo = STORE.write().add(title);
    TodoItemTemplate { todo }.into_response()
}

async fn delete_todo(Path(id): Path<String>) -> impl IntoResponse {
    STORE.write().delete(&id);
    StatusCode::OK
}

async fn toggle_todo(Path(id): Path<String>) -> impl IntoResponse {
    let todo = STORE.write().toggle(&id);
    match todo {
        Some(todo) => TodoItemTemplate { todo }.into_response(),
        None => StatusCode::NOT_FOUND.into_response(),
    }
}

async fn update_todo(Path(id): Path<String>, Form(form): Form<TodoForm>) -> impl IntoResponse {
    let title = form.title.trim().to_string();
    if title.is_empty() {
        return (StatusCode::BAD_REQUEST, Html("タスク名を入力してください".to_string())).into_response();
    }

    let todo = STORE.write().update(&id, title);
    match todo {
        Some(todo) => TodoItemTemplate { todo }.into_response(),
        None => StatusCode::NOT_FOUND.into_response(),
    }
}

async fn clear_completed() -> impl IntoResponse {
    STORE.write().clear_completed();
    StatusCode::OK
}

async fn get_todos(Query(query): Query<FilterQuery>) -> impl IntoResponse {
    let filter = query.filter.unwrap_or_else(|| "all".to_string());
    let store = STORE.read();
    let todos = filter_todos(store.get_all(), &filter);
    TodoListTemplate { todos }
}

async fn get_stats() -> impl IntoResponse {
    let store = STORE.read();
    let (total, active, completed) = store.stats();
    StatsTemplate {
        total,
        active,
        completed,
    }
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/", get(index))
        .route("/todos", get(get_todos).post(add_todo))
        .route("/todos/completed", delete(clear_completed))
        .route("/todos/:id", patch(update_todo).delete(delete_todo))
        .route("/todos/:id/toggle", patch(toggle_todo))
        .route("/stats", get(get_stats));

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("🚀 Server running at http://localhost:3000");
    axum::serve(listener, app).await.unwrap();
}
