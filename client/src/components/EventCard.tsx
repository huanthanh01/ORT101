import type { CampusEvent } from '../types/event';

interface EventCardProps {
  event: CampusEvent;
  canManage: boolean;
  onEdit: (event: CampusEvent) => void;
  onDelete: (event: CampusEvent) => void;
}

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function EventCard({ event, canManage, onEdit, onDelete }: EventCardProps) {
  return (
    <article className="event-card">
      <div className="event-card-top">
        <span className="badge">{event.category}</span>
        <span className="capacity">{event.capacity} seats</span>
      </div>

      <h3 className="event-title">{event.title}</h3>

      {event.description && <p className="event-description">{event.description}</p>}

      <dl className="event-meta">
        <div>
          <dt>When</dt>
          <dd>{formatDateTime(event.startTime)}</dd>
        </div>
        <div>
          <dt>Where</dt>
          <dd>{event.location}</dd>
        </div>
      </dl>

      {canManage && (
        <div className="event-card-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(event)}>
            Edit
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(event)}>
            Delete
          </button>
        </div>
      )}
    </article>
  );
}
