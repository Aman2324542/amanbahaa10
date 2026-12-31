import type {
  User, Subject, Task, ScheduleSlot, Resource,
  Quiz, QuizAttempt, FocusSession, Achievement,
} from './types';
import { uid, simpleHash } from './utils';

const PREFIX = 'ab10_';

function get<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

function set<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

type Owned = { id: string; userId: string };

function crud<T extends Owned>(collection: string) {
  return {
    list(userId: string): T[] {
      return get<T[]>(`${collection}_${userId}`, []);
    },
    save(userId: string, list: T[]): void {
      set(`${collection}_${userId}`, list);
    },
    add(userId: string, data: Omit<T, 'id' | 'userId'>): T {
      const list = this.list(userId);
      const item = { ...data, id: uid(), userId } as T;
      list.push(item);
      this.save(userId, list);
      return item;
    },
    update(userId: string, id: string, patch: Partial<T>): void {
      const list = this.list(userId);
      const idx = list.findIndex((x) => x.id === id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...patch };
        this.save(userId, list);
      }
    },
    remove(userId: string, id: string): void {
      this.save(userId, this.list(userId).filter((x) => x.id !== id));
    },
  };
}

export const store = {
  // ---------- Users ----------
  getUsers(): User[] { return get<User[]>('users', []); },
  saveUsers(u: User[]) { set('users', u); },
  getUser(id: string): User | null {
    return this.getUsers().find((u) => u.id === id) || null;
  },
  getUserByEmail(email: string): User | null {
    const lower = email.toLowerCase();
    return this.getUsers().find((u) => u.email.toLowerCase() === lower) || null;
  },
  createUser(data: { name: string; email: string; password: string; role?: 'student' | 'admin' }): User {
    const users = this.getUsers();
    const user: User = {
      id: uid(),
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash: simpleHash(data.password),
      role: data.role || 'student',
      points: 0,
      streak: 0,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    this.saveUsers(users);
    return user;
  },
  authenticate(email: string, password: string): User | null {
    const u = this.getUserByEmail(email);
    if (!u) return null;
    if (u.passwordHash !== simpleHash(password)) return null;
    return u;
  },
  updateUser(id: string, patch: Partial<User>): User | null {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...patch };
    this.saveUsers(users);
    return users[idx];
  },
  deleteUser(id: string): void {
    this.saveUsers(this.getUsers().filter((u) => u.id !== id));
  },
  addPoints(userId: string, amount: number): void {
    const u = this.getUser(userId);
    if (u) this.updateUser(userId, { points: (u.points || 0) + amount });
  },

  // ---------- Session ----------
  getSession(): string | null { return get<string | null>('session', null); },
  setSession(userId: string) { set('session', userId); },
  clearSession() { set('session', null); },

  // ---------- Collections ----------
  subjects: crud<Subject>('subjects'),
  tasks: crud<Task>('tasks'),
  scheduleSlots: crud<ScheduleSlot>('schedule_slots'),
  resources: crud<Resource>('resources'),
  quizzes: crud<Quiz>('quizzes'),
  quizAttempts: crud<QuizAttempt>('quiz_attempts'),
  focusSessions: crud<FocusSession>('focus_sessions'),
  achievements: crud<Achievement>('achievements'),

  // ---------- Helpers ----------
  resetAll(): void {
    if (typeof window === 'undefined') return;
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  },
};
