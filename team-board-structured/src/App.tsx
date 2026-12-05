import { FormEvent, useEffect, useState } from 'react';
import {
  loadTasks,
  MAX_TITLE_LENGTH,
  saveTasks,
  Task,
  TaskStatus,
} from './storage';

const COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'To do' },
  { key: 'doing', label: 'Doing' },
  { key: 'done', label: 'Done' },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const trimmedTitle = title.trim();
  const isOverLimit = trimmedTitle.length > MAX_TITLE_LENGTH;

  function handleAddTask(e: FormEvent) {
    e.preventDefault();

    if (trimmedTitle.length === 0) {
      setError('Task title is required (cannot be empty or whitespace only).');
      return;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(
        `Task title must be at most ${MAX_TITLE_LENGTH} characters (currently ${trimmedTitle.length}).`
      );
      return;
    }

    const trimmedAssignee = assignee.trim();
    const newTask: Task = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmedTitle,
      ...(trimmedAssignee ? { assignee: trimmedAssignee } : {}),
      status: 'todo',
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [...prev, newTask]);
    setTitle('');
    setAssignee('');
    setError('');
  }

  function moveTask(id: string, direction: -1 | 1) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const idx = COLUMNS.findIndex((c) => c.key === task.status);
        const nextColumn = COLUMNS[idx + direction];
        return nextColumn ? { ...task, status: nextColumn.key } : task;
      })
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Team Board</h1>
        <p>Track your student team&apos;s tasks across To do, Doing, and Done.</p>
      </header>

      <form className="task-form" onSubmit={handleAddTask} noValidate>
        <div className="field title-field">
          <div className="label-row">
            <label htmlFor="task-title">Task title *</label>
            <span className={`char-count ${isOverLimit ? 'over-limit' : ''}`}>
              {trimmedTitle.length}/{MAX_TITLE_LENGTH}
            </span>
          </div>
          <input
            id="task-title"
            type="text"
            placeholder="e.g. Write PRD draft"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error) || isOverLimit}
          />
        </div>

        <div className="field assignee-field">
          <div className="label-row">
            <label htmlFor="task-assignee">Assignee (optional)</label>
          </div>
          <input
            id="task-assignee"
            type="text"
            placeholder="e.g. Lan"
            maxLength={40}
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
          />
        </div>

        <button type="submit" className="add-btn">
          Add Task
        </button>
      </form>

      {error && (
        <p className="error-msg" role="alert">
          {error}
        </p>
      )}

      <main className="board">
        {COLUMNS.map((col, colIndex) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <section key={col.key} className="column">
              <div className="column-header">
                <h2>{col.label}</h2>
                <span className="badge">{colTasks.length}</span>
              </div>

              <div className="task-list">
                {colTasks.length === 0 ? (
                  <p className="empty">No tasks</p>
                ) : (
                  colTasks.map((task) => (
                    <article key={task.id} className="card">
                      <div className="card-top">
                        <h3 className="card-title">{task.title}</h3>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => deleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                        >
                          ×
                        </button>
                      </div>

                      <div className="card-meta">
                        <span>
                          {task.assignee ? `Assignee: ${task.assignee}` : 'Unassigned'}
                        </span>
                        <time dateTime={task.createdAt}>
                          {new Date(task.createdAt).toLocaleDateString()}
                        </time>
                      </div>

                      <div className="card-actions">
                        <button
                          type="button"
                          disabled={colIndex === 0}
                          onClick={() => moveTask(task.id, -1)}
                        >
                          ← Move back
                        </button>
                        <button
                          type="button"
                          disabled={colIndex === COLUMNS.length - 1}
                          onClick={() => moveTask(task.id, 1)}
                        >
                          Move forward →
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
