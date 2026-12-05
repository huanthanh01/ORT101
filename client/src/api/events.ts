import type { CampusEvent, EventPayload } from '../types/event';
import { getStoredToken } from './auth';

function authHeaders(includeJsonContentType = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getStoredToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

interface ApiErrorBody {
  error?: string;
}

async function parseError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (body.error) {
      return body.error;
    }
  } catch {
    // Fallback to HTTP status text when response is not JSON
  }
  return `Request failed (${response.status})`;
}

export async function fetchEvents(filters?: {
  category?: string;
  q?: string;
}): Promise<CampusEvent[]> {
  const params = new URLSearchParams();
  if (filters?.category) {
    params.set('category', filters.category);
  }
  if (filters?.q?.trim()) {
    params.set('q', filters.q.trim());
  }

  const queryString = params.toString();
  const url = queryString ? `/api/events?${queryString}` : '/api/events';

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as CampusEvent[];
}

export async function createEventApi(payload: EventPayload): Promise<CampusEvent> {
  const response = await fetch('/api/events', {
    method: 'POST',
    headers: authHeaders(true),
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as CampusEvent;
}

export async function updateEventApi(id: number, payload: EventPayload): Promise<CampusEvent> {
  const response = await fetch(`/api/events/${id}`, {
    method: 'PUT',
    headers: authHeaders(true),
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return (await response.json()) as CampusEvent;
}

export async function deleteEventApi(id: number): Promise<void> {
  const response = await fetch(`/api/events/${id}`, {
    method: 'DELETE',
    headers: authHeaders(false),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
}
