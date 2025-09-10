import React, { useEffect, useRef, useState } from 'react';
import './App.css';

const STORAGE_KEY = 'todo_tasks_v1';

/**
 * Safely load tasks from localStorage
 * @returns {Array<{id: string, text: string}>}
 */
function loadTasksFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((t) => t && typeof t.text === 'string')
        .map((t) => ({
          id: typeof t.id === 'string' ? t.id : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          text: t.text,
        }));
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('Failed to load tasks from storage. Starting with empty list.', e);
  }
  return [];
}

/**
 * Create a unique id for tasks (works in browsers and tests)
 */
function createId() {
  // randomUUID not always available in older environments
  // eslint-disable-next-line no-undef
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    // eslint-disable-next-line no-undef
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// PUBLIC_INTERFACE
function App() {
  /** Main application component for the simple to-do list app. */
  const [theme, setTheme] = useState('light');
  const [tasks, setTasks] = useState(() => loadTasksFromStorage());
  const [newTask, setNewTask] = useState('');
  const inputRef = useRef(null);

  // Apply theme to the document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Persist tasks to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Failed to persist tasks.', e);
    }
  }, [tasks]);

  /** Toggle between light and dark theme for the app. */
  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  /** Add a new task from the input field value. */
  const handleAddTask = (e) => {
    e.preventDefault();
    const text = newTask.trim();
    if (!text) return;

    setTasks((prev) => [...prev, { id: createId(), text }]);
    setNewTask('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  /** Delete a task by id. */
  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const taskCount = tasks.length;

  return (
    <div className="App">
      <header className="App-header">
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </button>

        <main className="todo-container" aria-label="To-do application">
          <h1 className="title">Simple To‑Do List</h1>
          <p className="subtitle">Add tasks, view them, and remove when done.</p>

          <form className="todo-input-group" onSubmit={handleAddTask} aria-label="Add a task">
            <label htmlFor="task-input" className="sr-only">
              Task name
            </label>
            <input
              id="task-input"
              ref={inputRef}
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="e.g., Buy groceries"
              aria-label="Task name"
              autoComplete="off"
              className="todo-input"
            />
            <button
              type="submit"
              className="btn"
              aria-label="Add task"
              disabled={!newTask.trim()}
            >
              Add
            </button>
          </form>

          {taskCount === 0 ? (
            <p className="empty-state" role="status" aria-live="polite">
              You have no tasks yet. Add your first one above.
            </p>
          ) : (
            <>
              <ul className="todo-list" role="list" aria-label="Tasks">
                {tasks.map((task) => (
                  <li key={task.id} className="todo-item" role="listitem">
                    <span className="todo-text">{task.text}</span>
                    <button
                      type="button"
                      className="btn btn-danger btn-small"
                      onClick={() => handleDeleteTask(task.id)}
                      aria-label={`Delete task: ${task.text}`}
                      title="Delete task"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>

              <div className="todo-footer" aria-live="polite">
                {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
              </div>
            </>
          )}
        </main>
      </header>
    </div>
  );
}

export default App;
