import React, { useEffect, useState } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask } from './api';
import TaskCard from './components/TaskCard';
import NewTaskForm from './components/NewTaskForm';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'doing', label: 'Doing' },
  { key: 'done', label: 'Done' },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      setLoading(true);
      const data = await fetchTasks();
      setTasks(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(payload) {
    try {
      const created = await createTask(payload);
      setTasks((prev) => [...prev, created]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMove(id, newStatus) {
    try {
      const updated = await updateTask(id, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDragStart(e, taskId) {
    e.dataTransfer.setData('text/plain', taskId);
  }

  function handleDrop(e, columnStatus) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      handleMove(taskId, columnStatus);
    }
  }

  const filteredTasks = tasks.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      (t.assignee && t.assignee.toLowerCase().includes(q))
    );
  });

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>Team Task Board</h1>
          <p className="subtitle">Collaborate and track your team&apos;s progress</p>
        </div>
        <input
          className="search-input"
          type="search"
          placeholder="Filter by title or assignee..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </header>

      <NewTaskForm onCreate={handleCreate} />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="loading">Loading board...</p>
      ) : (
        <main className="board-grid">
          {COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.key);
            return (
              <section
                key={col.key}
                className={`board-column col-${col.key}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, col.key)}
              >
                <div className="column-header">
                  <h2>{col.label}</h2>
                  <span className="count-badge">{colTasks.length}</span>
                </div>

                <div className="column-body">
                  {colTasks.length === 0 ? (
                    <p className="empty-state">Drop or add tasks here</p>
                  ) : (
                    colTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onMove={handleMove}
                        onDelete={handleDelete}
                        onDragStart={handleDragStart}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </main>
      )}
    </div>
  );
}
