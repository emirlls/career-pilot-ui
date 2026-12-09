import { describe, expect, it } from 'vitest';
import { AiTaskStatus } from '@/shared/domain/enums';
import { isAiTaskQueued } from './queries';

describe('isAiTaskQueued', () => {
  it('is true only while the task waits for its turn', () => {
    expect(isAiTaskQueued(AiTaskStatus.Pending)).toBe(true);
    expect(isAiTaskQueued(AiTaskStatus.Processing)).toBe(false);
  });
});
