export type Role = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  points: number;
  streak: number;
  lastStudyDate?: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  userId: string;
  name: string;
  color: string;
  teacher?: string;
  description?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  subjectId?: string;
  title: string;
  description?: string;
  type: 'homework' | 'study' | 'exam' | 'project';
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
}

export interface ScheduleSlot {
  id: string;
  userId: string;
  subjectId?: string;
  dayOfWeek: number; // 0 = Sunday, 6 = Saturday
  startTime: string; // HH:MM
  endTime: string;
  note?: string;
  createdAt: string;
}

export interface Resource {
  id: string;
  userId: string;
  subjectId?: string;
  title: string;
  type: 'file' | 'link' | 'video';
  url: string;
  description?: string;
  stage?: string;
  favorite: boolean;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
}

export interface Quiz {
  id: string;
  userId: string;
  subjectId?: string;
  title: string;
  description?: string;
  questions: QuizQuestion[];
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  total: number;
  answers: number[];
  completedAt: string;
}

export interface FocusSession {
  id: string;
  userId: string;
  subjectId?: string;
  durationMinutes: number;
  startedAt: string;
  completedAt: string;
  note?: string;
}

export interface Achievement {
  id: string;
  userId: string;
  key: string;
  title: string;
  icon: string;
  earnedAt: string;
}
