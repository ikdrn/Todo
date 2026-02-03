package main

import (
	"html/template"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// Todo はタスクを表す構造体
type Todo struct {
	ID        string `json:"id"`
	Title     string `json:"title"`
	Completed bool   `json:"completed"`
	CreatedAt int64  `json:"createdAt"`
}

// TodoStore はインメモリでTodoを保存するストア
type TodoStore struct {
	sync.RWMutex
	todos map[string]*Todo
	order []string // 順序を保持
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
	// orderから削除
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
	r := gin.Default()

	// テンプレート関数
	r.SetFuncMap(template.FuncMap{
		"eq": func(a, b string) bool { return a == b },
	})

	// テンプレート読み込み
	r.LoadHTMLGlob("templates/*")

	// 静的ファイル
	r.Static("/static", "./static")

	// メインページ
	r.GET("/", func(c *gin.Context) {
		filter := c.DefaultQuery("filter", "all")
		todos := filterTodos(store.GetAll(), filter)
		total, active, completed := store.Stats()

		c.HTML(http.StatusOK, "index.html", gin.H{
			"todos":     todos,
			"filter":    filter,
			"total":     total,
			"active":    active,
			"completed": completed,
		})
	})

	// Todo追加
	r.POST("/todos", func(c *gin.Context) {
		title := c.PostForm("title")
		if title == "" {
			c.String(http.StatusBadRequest, "タスク名を入力してください")
			return
		}

		todo := store.Add(title)
		c.HTML(http.StatusOK, "todo-item.html", todo)
	})

	// Todo削除
	r.DELETE("/todos/:id", func(c *gin.Context) {
		id := c.Param("id")
		store.Delete(id)
		c.Status(http.StatusOK)
	})

	// Todo完了トグル
	r.PATCH("/todos/:id/toggle", func(c *gin.Context) {
		id := c.Param("id")
		todo := store.Toggle(id)
		if todo == nil {
			c.Status(http.StatusNotFound)
			return
		}
		c.HTML(http.StatusOK, "todo-item.html", todo)
	})

	// Todo更新
	r.PATCH("/todos/:id", func(c *gin.Context) {
		id := c.Param("id")
		title := c.PostForm("title")
		if title == "" {
			c.String(http.StatusBadRequest, "タスク名を入力してください")
			return
		}

		todo := store.Update(id, title)
		if todo == nil {
			c.Status(http.StatusNotFound)
			return
		}
		c.HTML(http.StatusOK, "todo-item.html", todo)
	})

	// 完了済み削除
	r.DELETE("/todos/completed", func(c *gin.Context) {
		store.ClearCompleted()
		c.Status(http.StatusOK)
	})

	// Todoリスト取得（フィルタ変更時）
	r.GET("/todos", func(c *gin.Context) {
		filter := c.DefaultQuery("filter", "all")
		todos := filterTodos(store.GetAll(), filter)
		c.HTML(http.StatusOK, "todo-list.html", gin.H{
			"todos": todos,
		})
	})

	// 統計情報取得
	r.GET("/stats", func(c *gin.Context) {
		total, active, completed := store.Stats()
		c.HTML(http.StatusOK, "stats.html", gin.H{
			"total":     total,
			"active":    active,
			"completed": completed,
		})
	})

	r.Run(":8080")
}
