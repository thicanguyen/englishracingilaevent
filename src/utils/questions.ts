import { ActiveQuestion, Difficulty, QuestionCount, QuestionRecord } from '../types/game';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomizeQuestionOptions(q: QuestionRecord): ActiveQuestion {
  const optionsMap = [
    { letter: 'A', text: q.option_a },
    { letter: 'B', text: q.option_b },
    { letter: 'C', text: q.option_c },
    { letter: 'D', text: q.option_d },
  ];
  const correctObj =
    optionsMap.find((o) => o.letter === q.correct_option) || optionsMap[0];

  const shuffled = shuffleArray(optionsMap);
  const shuffledOptions = shuffled.map((o) => o.text) as [string, string, string, string];
  const correctIndex = shuffled.findIndex((o) => o.letter === correctObj.letter);

  return {
    id: q.id,
    question_text: q.question_text,
    difficulty: q.difficulty,
    category: q.category,
    explanation: q.explanation,
    image_url: q.image_url,
    shuffledOptions,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    correctText: correctObj.text,
  };
}

export function prepareQuestionDeckFromBank(
  bank: QuestionRecord[],
  difficulty: Difficulty,
  count: QuestionCount
): ActiveQuestion[] {
  const activeMatching = bank.filter(
    (q) => q.is_active && q.difficulty === difficulty
  );
  const pool =
    activeMatching.length >= count
      ? activeMatching
      : bank.filter((q) => q.difficulty === difficulty);

  return shuffleArray(pool)
    .slice(0, count)
    .map(randomizeQuestionOptions);
}

export function getSuddenDeathQuestionFromBank(
  bank: QuestionRecord[],
  difficulty: Difficulty,
  usedIds: Set<string>
): ActiveQuestion {
  const activeUnused = bank.filter(
    (q) => q.is_active && q.difficulty === difficulty && !usedIds.has(q.id)
  );
  const anyUnused = bank.filter((q) => q.is_active && !usedIds.has(q.id));
  const candidates =
    activeUnused.length > 0
      ? activeUnused
      : anyUnused.length > 0
      ? anyUnused
      : bank;

  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  return randomizeQuestionOptions(picked);
}

export function getTrackLength(questionCount: QuestionCount): number {
  switch (questionCount) {
    case 10:
      return 12;
    case 15:
      return 18;
    case 20:
      return 24;
  }
}

const POSITIVE_MESSAGES = ['Great job!', 'Amazing!', 'Fantastic!'];
const ENCOURAGING_MESSAGES = ['Nice try!', 'Keep going!'];

export function getPositiveFeedback(): string {
  return POSITIVE_MESSAGES[Math.floor(Math.random() * POSITIVE_MESSAGES.length)];
}

export function getEncouragingFeedback(): string {
  return ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
}
