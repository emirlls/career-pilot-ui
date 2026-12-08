import { describe, expect, it } from 'vitest';
import { AiChatRole } from '@/shared/domain/enums';
import { buildHistory, splitCitations, type Exchange } from './conversation';

const exchange = (id: string, answer: string | null): Exchange => ({
  id,
  question: `q${id}`,
  taskId: id,
  answer,
});

describe('assistant conversation', () => {
  it('keeps only answered turns, newest six messages', () => {
    const history = buildHistory([
      exchange('1', 'a1'),
      exchange('2', null),
      exchange('3', 'a3'),
      exchange('4', 'a4'),
      exchange('5', 'a5'),
    ]);
    expect(history).toHaveLength(6);
    expect(history[0]).toEqual({ role: AiChatRole.User, content: 'q3' });
    expect(history.at(-1)).toEqual({ role: AiChatRole.Assistant, content: 'a5' });
  });

  it('splits citation markers out of the answer', () => {
    expect(splitCitations('React biliyorsun [S1][S2].')).toEqual([
      { kind: 'text', text: 'React biliyorsun ' },
      { kind: 'citation', id: 'S1' },
      { kind: 'citation', id: 'S2' },
      { kind: 'text', text: '.' },
    ]);
  });
});
