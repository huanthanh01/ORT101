import { useCallback, useEffect, useState } from 'react';
import {
  clearStoredToken,
  fetchCurrentUser,
  getStoredToken,
  loginApi,
  registerApi,
  setStoredToken,
} from '../api/auth';
import {
  createEventApi,
  deleteEventApi,
  fetchEvents,
  updateEventApi,
} from '../api/events';
import { AuthForm, type AuthMode } from '../components/AuthForm';
import { EventCard } from '../components/EventCard';
import { EventForm } from '../components/EventForm';
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/auth';
import { EVENT_CATEGORIES, type CampusEvent, type EventPayload } from '../types/event';

export function EventsPage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CampusEvent | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }
    void fetchCurrentUser(token)
      .then((user) => setCurrentUser(user))
      .catch(() => {
        clearStoredToken();
        setCurrentUser(null);
      });
  }, []);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setPageError(null);
    try {
      const data = await fetchEvents({
        category: categoryFilter || undefined,
        q: searchQuery || undefined,
      });
      setEvents(data);
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, searchQuery]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  function openCreateForm() {
    setEditingEvent(null);
    setFormError(null);
    setShowForm(true);
  }

  function openEditForm(event: CampusEvent) {
    setEditingEvent(event);
    setFormError(null);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingEvent(null);
    setFormError(null);
  }

  async function handleSave(payload: EventPayload) {
    setSubmitting(true);
    setFormError(null);
    try {
      if (editingEvent) {
        await updateEventApi(editingEvent.id, payload);
      } else {
        await createEventApi(payload);
      }
      closeForm();
      await loadEvents();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(event: CampusEvent) {
    const confirmed = window.confirm(`Delete "${event.title}"? This cannot be undone.`);
    if (!confirmed) {
      return;
    }

    setPageError(null);
    try {
      await deleteEventApi(event.id);
      if (editingEvent?.id === event.id) {
        closeForm();
      }
      await loadEvents();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Failed to delete event');
    }
  }

  async function handleLogin(payload: LoginPayload) {
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const result = await loginApi(payload);
      setStoredToken(result.token);
      setCurrentUser(result.user);
      setAuthMode(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to sign in');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleRegister(payload: RegisterPayload) {
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const result = await registerApi(payload);
      setStoredToken(result.token);
      setCurrentUser(result.user);
      setAuthMode(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to register');
    } finally {
      setAuthSubmitting(false);
    }
  }

  function handleLogout() {
    clearStoredToken();
    setCurrentUser(null);
    closeForm();
  }

  const hasActiveFilter = Boolean(categoryFilter || searchQuery.trim());

  return (
    <div className="container">
      <header className="page-header">
        <div>
          <h1>Campus Event Hub</h1>
          <p className="subtitle">Discover and manage upcoming student events</p>
        </div>
        <div className="header-actions">
          {currentUser ? (
            <div className="user-pill">
              <span className="user-name">
                {currentUser.name} ({currentUser.role})
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Sign Out
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setAuthError(null);
                  setAuthMode(authMode === 'login' ? null : 'login');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setAuthError(null);
                  setAuthMode(authMode === 'register' ? null : 'register');
                }}
              >
                Register
              </button>
            </div>
          )}
          {currentUser && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={showForm && !editingEvent ? closeForm : openCreateForm}
            >
              {showForm && !editingEvent ? 'Close Form' : '+ New Event'}
            </button>
          )}
        </div>
      </header>

      {authMode && !currentUser && (
        <section className="panel" aria-label="Authentication form">
          <AuthForm
            key={authMode}
            mode={authMode}
            submitting={authSubmitting}
            serverError={authError}
            onSwitchMode={(nextMode) => {
              setAuthError(null);
              setAuthMode(nextMode);
            }}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onCancel={() => {
              setAuthMode(null);
              setAuthError(null);
            }}
          />
        </section>
      )}

      {showForm && (
        <section className="panel" aria-label="Event form">
          <EventForm
            key={editingEvent ? `edit-${editingEvent.id}` : 'create'}
            initialEvent={editingEvent}
            submitting={submitting}
            serverError={formError}
            onSubmit={handleSave}
            onCancel={closeForm}
          />
        </section>
      )}

      <section className="filters" aria-label="Filter events">
        <input
          type="search"
          className="filter-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title, location, or description..."
          aria-label="Search events"
        />
        <select
          className="filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </section>

      {pageError && (
        <div className="alert-error" role="alert">
          {pageError}
        </div>
      )}

      {loading ? (
        <p className="state-message">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <p>
            {hasActiveFilter
              ? 'No events match your filter.'
              : 'No campus events yet. Create the first one!'}
          </p>
        </div>
      ) : (
        <section className="event-grid" aria-label="Event list">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              canManage={currentUser !== null && event.createdById === currentUser.id}
              onEdit={openEditForm}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}
    </div>
  );
}
