import React, { useState, useEffect, ChangeEvent, KeyboardEvent } from 'react';
import './App.css';

// Интерфейс задачи
interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

const App: React.FC = () => {

  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoText, setNewTodoText] = useState<string>('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState<string>('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');


  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
      document.body.className = savedTheme;
    } else {
      document.body.className = 'light';
    }
  }, []);


  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);


  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.body.className = theme;
  }, [theme]);


  const addTodo = () => {
    const trimmedText = newTodoText.trim();
    if (trimmedText === '') return;
    const newTodo: Todo = {
      id: Date.now(),
      text: trimmedText,
      completed: false,
    };
    setTodos([...todos, newTodo]);
    setNewTodoText('');
  };


  const deleteTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));

    if (editingId === id) {
      setEditingId(null);
      setEditText('');
    }
  };


  const toggleComplete = (id: number) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };


  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };


  const saveEdit = () => {
    const trimmedText = editText.trim();
    if (trimmedText === '' || editingId === null) return;
    setTodos(
      todos.map((todo) =>
        todo.id === editingId ? { ...todo, text: trimmedText } : todo
      )
    );
    setEditingId(null);
    setEditText('');
  };


  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };


  const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };


  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📝 To-Do List</h1>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? '🌙 Тёмная тема' : '☀️ Светлая тема'}
        </button>
      </header>

      <div className="add-todo-form">
        <input
          type="text"
          placeholder="Что нужно сделать?"
          value={newTodoText}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setNewTodoText(e.target.value)
          }
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') addTodo();
          }}
        />
        <button onClick={addTodo}>➕ Добавить</button>
      </div>

      {todos.length === 0 ? (
        <p className="empty-message">🎉 Поздравляю! Все дела сделаны.</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleComplete(todo.id)}
              />
              {editingId === todo.id ? (
                <div className="edit-mode">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setEditText(e.target.value)
                    }
                    onKeyDown={handleEditKeyDown}
                    autoFocus
                  />
                  <button onClick={saveEdit}>💾 Сохранить</button>
                  <button onClick={cancelEdit}>❌ Отмена</button>
                </div>
              ) : (
                <>
                  <span className="todo-text" onDoubleClick={() => startEditing(todo)}>
                    {todo.text}
                  </span>
                  <div className="todo-actions">
                    <button onClick={() => startEditing(todo)}>✏️</button>
                    <button onClick={() => deleteTodo(todo.id)}>🗑️</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default App;
