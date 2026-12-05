import React from 'react';

const COLUMNS = ['todo', 'doing', 'done'];

export default function TaskCard({ task, onMove, onDelete, onDragStart }) {
  const currentIdx = COLUMNS.indexOf(task.status);
  const canMoveLeft = currentIdx > 0;
  const canMoveRight = currentIdx < COLUMNS.length - 1;

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
    >
      <div className="task-card-header">
        <span className={`priority-badge priority-${task.priority}`}>
          {task.priority}
        </span>
        <button
          className="delete-btn"
          onClick={() => onDelete(task.id)}
          title="Delete task"
          aria-label="Delete task"
        >
          ×
        </button>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <span className="assignee">
          {task.assignee ? `👤 ${task.assignee}` : 'Unassigned'}
        </span>
        <span className="date">
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div className="task-actions">
        <button
          disabled={!canMoveLeft}
          onClick={() => onMove(task.id, COLUMNS[currentIdx - 1])}
        >
          ← Back
        </button>
        <button
          disabled={!canMoveRight}
          onClick={() => onMove(task.id, COLUMNS[currentIdx + 1])}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
