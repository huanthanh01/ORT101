import { useState, type SyntheticEvent } from 'react';
import {
  EVENT_CATEGORIES,
  type CampusEvent,
  type EventCategory,
  type EventPayload,
} from '../types/event';

interface EventFormProps {
  initialEvent: CampusEvent | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancel: () => void;
}

function toDatetimeLocalValue(isoString?: string): string {
  const date = isoString ? new Date(isoString) : new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function EventForm({
  initialEvent,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [title, setTitle] = useState(initialEvent?.title ?? '');
  const [description, setDescription] = useState(initialEvent?.description ?? '');
  const [location, setLocation] = useState(initialEvent?.location ?? '');
  const [startTime, setStartTime] = useState(toDatetimeLocalValue(initialEvent?.startTime));
  const [category, setCategory] = useState<EventCategory>(initialEvent?.category ?? 'Workshop');
  const [capacity, setCapacity] = useState(String(initialEvent?.capacity ?? 30));
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const trimmedTitle = title.trim();
    const trimmedLocation = location.trim();
    const parsedCapacity = Number(capacity);

    if (!trimmedTitle) {
      setValidationError('Title is required');
      return;
    }
    if (!trimmedLocation) {
      setValidationError('Location is required');
      return;
    }
    if (!startTime || Number.isNaN(Date.parse(startTime))) {
      setValidationError('Start time is required');
      return;
    }
    if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      setValidationError('Capacity must be at least 1');
      return;
    }

    await onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      location: trimmedLocation,
      startTime: new Date(startTime).toISOString(),
      category,
      capacity: parsedCapacity,
    });
  }

  const displayedError = validationError ?? serverError;

  return (
    <form className="event-form" onSubmit={handleSubmit} noValidate>
      <div className="event-form-header">
        <h2>{initialEvent ? 'Edit Event' : 'Create New Event'}</h2>
      </div>

      {displayedError && (
        <div className="alert-error" role="alert">
          {displayedError}
        </div>
      )}

      <div className="form-grid">
        <label className="form-field form-field-full">
          <span>Title *</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Intro to AI Agents Workshop"
            maxLength={120}
            required
          />
        </label>

        <label className="form-field">
          <span>Location *</span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Room B204"
            maxLength={120}
            required
          />
        </label>

        <label className="form-field">
          <span>Start Date &amp; Time *</span>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </label>

        <label className="form-field">
          <span>Category *</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Capacity *</span>
          <input
            type="number"
            min={1}
            max={5000}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            required
          />
        </label>

        <label className="form-field form-field-full">
          <span>Description</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of what students should expect or bring..."
            maxLength={1000}
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : initialEvent ? 'Save Changes' : 'Create Event'}
        </button>
      </div>
    </form>
  );
}
