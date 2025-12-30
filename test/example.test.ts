import { describe, it, expect } from 'vitest';
import { greet } from '../src/index';

describe('greet', () => {
  it('returns a hello message', () => {
    expect(greet('Alice')).toBe('Hello, Alice!');
  });
});
