import { isEmail, isStrongPassword, isUUID, sanitizeInput } from '@/utils/validators';

describe('isEmail', () => {
  it('should return true for a valid email', () => {
    expect(isEmail('user@example.com')).toBe(true);
  });

  it('should return true for a subdomain email', () => {
    expect(isEmail('user@mail.example.co.uk')).toBe(true);
  });

  it('should return false for an empty string', () => {
    expect(isEmail('')).toBe(false);
  });

  it('should return false when @ is missing', () => {
    expect(isEmail('userexample.com')).toBe(false);
  });

  it('should return false when domain is missing', () => {
    expect(isEmail('user@')).toBe(false);
  });

  it('should return false for an email with spaces', () => {
    expect(isEmail('user @example.com')).toBe(false);
  });

  it('should trim leading/trailing whitespace before validating', () => {
    expect(isEmail('  user@example.com  ')).toBe(true);
  });
});

describe('isStrongPassword', () => {
  it('should return true for a password with >= 8 chars, a digit, and a symbol', () => {
    expect(isStrongPassword('Passw0rd!')).toBe(true);
  });

  it('should return false for a password shorter than 8 characters', () => {
    expect(isStrongPassword('P0!')).toBe(false);
  });

  it('should return false for a password without a digit', () => {
    expect(isStrongPassword('Password!')).toBe(false);
  });

  it('should return false for a password without a special character', () => {
    expect(isStrongPassword('Password1')).toBe(false);
  });

  it('should return false for an empty string', () => {
    expect(isStrongPassword('')).toBe(false);
  });
});

describe('isUUID', () => {
  it('should return true for a valid v4 UUID', () => {
    expect(isUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
  });

  it('should return true for a UUID with uppercase letters', () => {
    expect(isUUID('550E8400-E29B-41D4-A716-446655440000')).toBe(true);
  });

  it('should return false for an empty string', () => {
    expect(isUUID('')).toBe(false);
  });

  it('should return false for a non-UUID string', () => {
    expect(isUUID('not-a-uuid')).toBe(false);
  });

  it('should return false for a UUID with incorrect segment lengths', () => {
    expect(isUUID('550e8400-e29b-41d4-a716')).toBe(false);
  });
});

describe('sanitizeInput', () => {
  it('should strip HTML tags', () => {
    expect(sanitizeInput('<script>alert("xss")</script>hello')).toBe('hello');
  });

  it('should escape &, <, >, ", and single quotes', () => {
    const result = sanitizeInput('a & b < c > d " e \'');
    expect(result).toContain('&amp;');
    expect(result).toContain('&lt;');
    expect(result).toContain('&gt;');
    expect(result).toContain('&quot;');
    expect(result).toContain('&#x27;');
  });

  it('should trim whitespace', () => {
    expect(sanitizeInput('  hello  ')).toBe('hello');
  });

  it('should return an empty string for empty input', () => {
    expect(sanitizeInput('')).toBe('');
  });

  it('should not modify plain safe text', () => {
    expect(sanitizeInput('Hello World')).toBe('Hello World');
  });
});
