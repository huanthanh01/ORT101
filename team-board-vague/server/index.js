const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_FILE = path.join(__dirname, 'data', 'tasks.json');

app.use(cors());
app.use(express.json());

function readTasks() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      fs.writeFileSync(DATA_FILE, '[]', 'utf8');
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read tasks:', err);
    return [];
  }
}

function writeTasks(tasks) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

const VALID_STATUSES = ['todo', 'doing', 'done'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/tasks', (_req, res) => {
  res.json(readTasks());
});

app.post('/api/tasks', (req, res) => {
  const { title, description = '', assignee = '', priority = 'medium', status = 'todo' } = req.body;

  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: 'Task title is required.' });
  }

  const tasks = readTasks();
  const newTask = {
    id: `task-${crypto.randomUUID().slice(0, 8)}`,
    title: String(title).trim(),
    description: String(description).trim(),
    assignee: String(assignee).trim(),
    priority: VALID_PRIORITIES.includes(priority) ? priority : 'medium',
    status: VALID_STATUSES.includes(status) ? status : 'todo',
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  writeTasks(tasks);
  res.status(201).json(newTask);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const tasks = readTasks();
  const idx = tasks.findIndex((t) => t.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  const updates = req.body;
  const current = tasks[idx];

  tasks[idx] = {
    ...current,
    title: updates.title !== undefined ? String(updates.title).trim() || current.title : current.title,
    description: updates.description !== undefined ? String(updates.description).trim() : current.description,
    assignee: updates.assignee !== undefined ? String(updates.assignee).trim() : current.assignee,
    priority: VALID_PRIORITIES.includes(updates.priority) ? updates.priority : current.priority,
    status: VALID_STATUSES.includes(updates.status) ? updates.status : current.status,
  };

  writeTasks(tasks);
  res.json(tasks[idx]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const tasks = readTasks();
  const filtered = tasks.filter((t) => t.id !== id);

  if (filtered.length === tasks.length) {
    return res.status(404).json({ error: 'Task not found.' });
  }

  writeTasks(filtered);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Backend API running at http://localhost:${PORT}`);
});
