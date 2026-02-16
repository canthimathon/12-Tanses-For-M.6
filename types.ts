
export enum QuestionType {
  SINGLE_CHOICE = 'SINGLE_CHOICE',
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TRUE_FALSE = 'TRUE_FALSE'
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctAnswers: number[]; // Indices of correct options
  explanation: string;
}

export interface TenseMission {
  id: string;
  title: string;
  description: string;
  structure: string;
  usage: string;
  color: string;
  questions: Question[];
}

export interface UserProgress {
  missionId: string;
  completed: boolean;
  highScore: number;
}

export type UserRole = 'student' | 'teacher';

export interface StudentRecord {
  username: string;
  progress: UserProgress[];
}
