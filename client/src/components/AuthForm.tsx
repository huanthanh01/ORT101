import { useState, type FormEvent } from 'react';
import type { LoginPayload, RegisterPayload, UserRole } from '../types/auth';

export type AuthMode = 'login' | 'register';

interface AuthFormProps {
  mode: AuthMode;
  submitting: boolean;
  serverError: string | null;
  onSwitchMode: (mode: AuthMode) => void;
  onLogin: (payload: LoginPayload) => Promise<void>;
  onRegister: (payload: RegisterPayload) => Promise<void>;
  onCancel: () => void;
}

export function AuthForm({
  mode,
  submitting,
  serverError,
  onSwitchMode,
  onLogin,
  onRegister,
  onCancel,
}: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [clientError, setClientError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setClientError(null);

    if (!email.trim()) {
      setClientError('Email is required');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setClientError('Name is required');
        return;
      }
      if (password.length < 8) {
        setClientError('Password must be at least 8 characters');
        return;
      }
      await onRegister({
        email: email.trim(),
        name: name.trim(),
        password,
        role,
      });
      return;
    }

    if (!password) {
      setClientError('Password is required');
      return;
    }
    await onLogin({ email: email.trim(), password });
  }

  const displayError = clientError ?? serverError;

  return (
    <form className="event-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
      <div className="auth-form-header">
        <h2>{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setClientError(null);
            onSwitchMode(mode === 'login' ? 'register' : 'login');
          }}
        >
          {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
        </button>
      </div>

      {displayError && (
        <div className="alert-error" role="alert">
          {displayError}
        </div>
      )}

      <div className="form-grid">
        {mode === 'register' && (
          <label className="form-field">
            <span>Full name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alice Nguyen"
              autoComplete="name"
              required
            />
          </label>
        )}

        <label className="form-field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@campus.edu"
            autoComplete="email"
            required
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
          />
        </label>

        {mode === 'register' && (
          <label className="form-field">
            <span>Role</span>
            <select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
              <option value="student">Student</option>
              <option value="organizer">Organizer</option>
            </select>
          </label>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? mode === 'login'
              ? 'Signing in...'
              : 'Creating account...'
            : mode === 'login'
              ? 'Sign In'
              : 'Register'}
        </button>
      </div>
    </form>
  );
}
