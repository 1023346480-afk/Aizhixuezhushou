
export enum QuestionType {
  CHOICE = '选择题',
  FILL_BLANK = '填空题',
  TRUE_FALSE = '判断题',
  ESSAY = '解答题'
}

export enum Difficulty {
  EASY = '简单',
  MEDIUM = '中等',
  HARD = '困难'
}

export interface Question {
  id: string;
  type: QuestionType;
  difficulty: Difficulty;
  content: string;
  options?: string[]; // For choice
  answer: string;
  analysis: string;
  imageUrl?: string;
}

export interface GradingResult {
  score: number;
  totalQuestions: number;
  correctCount: number;
  feedback: string;
  details: {
    questionIndex: number;
    studentAnswer: string;
    isCorrect: boolean;
    correctAnswer: string;
    correctionHint: string;
  }[];
}

export type ViewState = 'generator' | 'derivative' | 'grader';
