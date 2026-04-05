import React, { useState } from 'react';

import { authService } from '@/services/auth';
import { isEmail, isStrongPassword } from '@/utils/validators';

interface LoginFormProps {
  onSuccess?: (redirectUrl?: string) => void;
  onError?: (error: Error) => void;
  redirectUrl?: string;
}

interface FormState {
  email: string;
  password: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  form?: string;
}

export function LoginForm({ onSuccess, onError, redirectUrl }: LoginFormProps): React.ReactElement {
  const [values, setValues] = useState<FormState>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  function validate(fields: FormState): FormErrors {
    const errs: FormErrors = {};
    if (!fields.email) {
      errs.email = 'Email is required.';
    } else if (!isEmail(fields.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!fields.password) {
      errs.password = 'Password is required.';
    } else if (!isStrongPassword(fields.password)) {
      errs.password = 'Password must be at least 8 characters and include a number and symbol.';
    }
    return errs;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>): void {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear field-level error on change
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      await authService.login(values.email, values.password);
      onSuccess?.(redirectUrl);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Login failed. Please try again.');
      setErrors({ form: error.message });
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Login form">
      <div>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          disabled={isLoading}
          aria-describedby={errors.email ? 'email-error' : undefined}
          aria-invalid={!!errors.email}
        />
        {errors.email && (
          <span id="email-error" role="alert">
            {errors.email}
          </span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          disabled={isLoading}
          aria-describedby={errors.password ? 'password-error' : undefined}
          aria-invalid={!!errors.password}
        />
        {errors.password && (
          <span id="password-error" role="alert">
            {errors.password}
          </span>
        )}
      </div>

      {errors.form && (
        <div role="alert" aria-live="polite">
          {errors.form}
        </div>
      )}

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
