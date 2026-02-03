package main

import (
	"log"
	"sync"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/template/html/v2"
	"github.com/google/uuid"
)

// Todo はタスクを表す構造体
type Todo struct {
	ID        string
	Title     string
	Completed bool
	CreatedAt int64
}

// TodoStore はインメモリでTodoを保存するストア
type TodoStore struct {
	sync.RWMutex
	todos map[string]*Todo
	order []string
}

// グローバルストア
var store = &TodoStore{
	todos: make(map[string]*Todo),
	order: make([]string, 0),
}

// GetAll は全てのTodoを取得
func (s *TodoStore) GetAll() []*Todo {
	s.RLock()
	defer s.RUnlock()

	result := make([]*Todo, 0, len(s.order))
	for _, id := range s.order {
		if todo, exists := s.todos[id]; exists {
			result = append(result, todo)
		}
	}
	return result
}

// Add は新しいTodoを追加
func (s *TodoStore) Add(title string) *Todo {
	s.Lock()
	defer s.Unlock()

	todo := &Todo{
		ID:        uuid.New().String(),
		Title:     title,
		Completed: false,
		CreatedAt: time.Now().UnixMilli(),
	}
	s.todos[todo.ID] = todo
	s.order = append(s.order, todo.ID)
	return todo
}

// Get は指定IDのTodoを取得
func (s *TodoStore) Get(id string) *Todo {
	s.RLock()
	defer s.RUnlock()
	return s.todos[id]
}

// Update はTodoを更新
func (s *TodoStore) Update(id, title string) *Todo {
	s.Lock()
	defer s.Unlock()

	if todo, exists := s.todos[id]; exists {
		todo.Title = title
		return todo
	}
	return nil
}

// Toggle は完了状態を切り替え
func (s *TodoStore) Toggle(id string) *Todo {
	s.Lock()
	defer s.Unlock()

	if todo, exists := s.todos[id]; exists {
		todo.Completed = !todo.Completed
		return todo
	}
	return nil
}

// Delete はTodoを削除
func (s *TodoStore) Delete(id string) {
	s.Lock()
	defer s.Unlock()

	delete(s.todos, id)
	for i, oid := range s.order {
		if oid == id {
			s.order = append(s.order[:i], s.order[i+1:]...)
			break
		}
	}
}

// ClearCompleted は完了済みを全て削除
func (s *TodoStore) ClearCompleted() {
	s.Lock()
	defer s.Unlock()

	newOrder := make([]string, 0)
	for _, id := range s.order {
		if todo, exists := s.todos[id]; exists && !todo.Completed {
			newOrder = append(newOrder, id)
		} else {
			delete(s.todos, id)
		}
	}
	s.order = newOrder
}

// Stats は統計情報を計算
func (s *TodoStore) Stats() (total, active, completed int) {
	s.RLock()
	defer s.RUnlock()

	for _, todo := range s.todos {
		total++
		if todo.Completed {
			completed++
		} else {
			active++
		}
	}
	return
}

// フィルタリング
func filterTodos(todos []*Todo, filter string) []*Todo {
	if filter == "all" || filter == "" {
		return todos
	}
	result := make([]*Todo, 0)
	for _, todo := range todos {
		if filter == "active" && !todo.Completed {
			result = append(result, todo)
		} else if filter == "completed" && todo.Completed {
			result = append(result, todo)
		}
	}
	return result
}

func main() {
	// テンプレートエンジンの設定
	engine := html.New("./views", ".html")

	// Fiberアプリの作成
	app := fiber.New(fiber.Config{
		Views: engine,
	})

	// メインページ
	app.Get("/", func(c *fiber.Ctx) error {
		filter := c.Query("filter", "all")
		todos := filterTodos(store.GetAll(), filter)
		total, active, completed := store.Stats()

		return c.Render("index", fiber.Map{
			"Todos":     todos,
			"Filter":    filter,
			"Total":     total,
			"Active":    active,
			"Completed": completed,
		})
	})

	// Todo追加
	app.Post("/todos", func(c *fiber.Ctx) error {
		title := c.FormValue("title")
		if title == "" {
			return c.Status(400).SendString("タスク名を入力してください")
		}

		todo := store.Add(title)
		return c.Render("partials/todo_item", fiber.Map{
			"Todo": todo,
		}, "")
	})

	// Todo削除
	app.Delete("/todos/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		store.Delete(id)
		return c.SendStatus(200)
	})

	// Todo完了トグル
	app.Patch("/todos/:id/toggle", func(c *fiber.Ctx) error {
		id := c.Params("id")
		todo := store.Toggle(id)
		if todo == nil {
			return c.SendStatus(404)
		}
		return c.Render("partials/todo_item", fiber.Map{
			"Todo": todo,
		}, "")
	})

	// Todo更新
	app.Patch("/todos/:id", func(c *fiber.Ctx) error {
		id := c.Params("id")
		title := c.FormValue("title")
		if title == "" {
			return c.Status(400).SendString("タスク名を入力してください")
		}

		todo := store.Update(id, title)
		if todo == nil {
			return c.SendStatus(404)
		}
		return c.Render("partials/todo_item", fiber.Map{
			"Todo": todo,
		}, "")
	})

	// 完了済み削除
	app.Delete("/todos/completed", func(c *fiber.Ctx) error {
		store.ClearCompleted()
		return c.SendStatus(200)
	})

	// Todoリスト取得
	app.Get("/todos", func(c *fiber.Ctx) error {
		filter := c.Query("filter", "all")
		todos := filterTodos(store.GetAll(), filter)
		return c.Render("partials/todo_list", fiber.Map{
			"Todos": todos,
		}, "")
	})

	// 統計情報取得
	app.Get("/stats", func(c *fiber.Ctx) error {
		total, active, completed := store.Stats()
		return c.Render("partials/stats", fiber.Map{
			"Total":     total,
			"Active":    active,
			"Completed": completed,
		}, "")
	})

	log.Fatal(app.Listen(":3000"))
}
