import { store } from './store';

let seeded = false;

export function seedDemoData(): void {
  if (typeof window === 'undefined' || seeded) return;
  seeded = true;
  if (store.getUserByEmail('student@amanbahaa10.com')) return;

  // Admin
  const admin = store.createUser({
    name: 'AmanBahaa Admin',
    email: 'admin@amanbahaa10.com',
    password: 'admin123',
    role: 'admin',
  });
  store.addPoints(admin.id, 500);

  // Student
  const student = store.createUser({
    name: 'طالب تجريبي',
    email: 'student@amanbahaa10.com',
    password: 'student123',
  });

  // Subjects
  const math = store.subjects.add(student.id, {
    name: 'الرياضيات', color: '#3b82f6',
    teacher: 'أ. أحمد', description: 'الجبر والتفاضل', createdAt: new Date().toISOString(),
  });
  const physics = store.subjects.add(student.id, {
    name: 'الفيزياء', color: '#8b5cf6',
    teacher: 'أ. سارة', description: 'الميكانيكا', createdAt: new Date().toISOString(),
  });
  const english = store.subjects.add(student.id, {
    name: 'اللغة الإنجليزية', color: '#10b981',
    teacher: 'أ. محمد', description: 'Grammar & Vocabulary', createdAt: new Date().toISOString(),
  });

  // Tasks
  const now = Date.now();
  const day = 86400000;
  store.tasks.add(student.id, {
    title: 'حل تمارين الفصل الثالث', subjectId: math.id,
    description: 'تمارين 1-15', type: 'homework', priority: 'high',
    status: 'pending', dueDate: new Date(now + day).toISOString(),
    createdAt: new Date().toISOString(),
  });
  store.tasks.add(student.id, {
    title: 'مراجعة قوانين نيوتن', subjectId: physics.id,
    description: '', type: 'study', priority: 'medium',
    status: 'in_progress', dueDate: new Date(now + 2 * day).toISOString(),
    createdAt: new Date().toISOString(),
  });
  store.tasks.add(student.id, {
    title: 'اختبار اللغة الإنجليزية', subjectId: english.id,
    description: 'Unit 5', type: 'exam', priority: 'high',
    status: 'pending', dueDate: new Date(now + 5 * day).toISOString(),
    createdAt: new Date().toISOString(),
  });
  store.tasks.add(student.id, {
    title: 'قراءة فصل 4', subjectId: physics.id,
    description: '', type: 'study', priority: 'low',
    status: 'completed', dueDate: new Date(now - day).toISOString(),
    createdAt: new Date(now - 2 * day).toISOString(),
    completedAt: new Date(now - day).toISOString(),
  });

  // Schedule
  store.scheduleSlots.add(student.id, {
    subjectId: math.id, dayOfWeek: 0, startTime: '16:00', endTime: '17:30',
    note: 'الرياضيات', createdAt: new Date().toISOString(),
  });
  store.scheduleSlots.add(student.id, {
    subjectId: physics.id, dayOfWeek: 2, startTime: '17:00', endTime: '18:30',
    note: 'الفيزياء', createdAt: new Date().toISOString(),
  });
  store.scheduleSlots.add(student.id, {
    subjectId: english.id, dayOfWeek: 4, startTime: '15:00', endTime: '16:00',
    note: 'الإنجليزية', createdAt: new Date().toISOString(),
  });

  // Library
  store.resources.add(student.id, {
    subjectId: math.id, title: 'ملخص الرياضيات', type: 'file',
    url: 'https://example.com/math-summary.pdf',
    description: 'ملخص شامل للفصل الأول', stage: 'الثانوية العامة',
    favorite: true, createdAt: new Date().toISOString(),
  });
  store.resources.add(student.id, {
    subjectId: physics.id, title: 'فيديو قوانين نيوتن', type: 'video',
    url: 'https://youtube.com/watch?v=example',
    description: 'شرح مبسط', stage: 'الثانوية العامة',
    favorite: false, createdAt: new Date().toISOString(),
  });

  // Quizzes
  const quiz1 = store.quizzes.add(student.id, {
    subjectId: math.id, title: 'اختبار الرياضيات',
    description: 'اختبار سريع', createdAt: new Date().toISOString(),
    questions: [
      { id: 'q1', text: '2 + 2 = ؟', options: ['3', '4', '5', '6'], correctIndex: 1 },
      { id: 'q2', text: 'مشتقة x² هي؟', options: ['x', '2x', 'x²', '2'], correctIndex: 1 },
      { id: 'q3', text: 'جذر 16 = ؟', options: ['2', '4', '8', '16'], correctIndex: 1 },
    ],
  });
  store.quizzes.add(student.id, {
    subjectId: physics.id, title: 'اختبار الفيزياء',
    description: 'اختبار على قوانين نيوتن', createdAt: new Date().toISOString(),
    questions: [
      { id: 'q1', text: 'وحدة القوة هي؟', options: ['جول', 'نيوتن', 'واط', 'أمبير'], correctIndex: 1 },
      { id: 'q2', text: 'F = m × ؟', options: ['v', 'a', 'd', 't'], correctIndex: 1 },
    ],
  });

  // Past attempt
  store.quizAttempts.add(student.id, {
    quizId: quiz1.id, score: 2, total: 3,
    answers: [1, 1, 0], completedAt: new Date(now - day).toISOString(),
  });

  // Focus sessions
  for (let i = 1; i <= 5; i++) {
    store.focusSessions.add(student.id, {
      subjectId: math.id, durationMinutes: 25,
      startedAt: new Date(now - i * day).toISOString(),
      completedAt: new Date(now - i * day + 25 * 60000).toISOString(),
    });
  }

  // Achievements
  store.achievements.add(student.id, {
    key: 'first_session', title: 'أول جلسة تركيز',
    icon: '🎯', earnedAt: new Date(now - 5 * day).toISOString(),
  });
  store.achievements.add(student.id, {
    key: 'quiz_master', title: 'أول اختبار',
    icon: '🏆', earnedAt: new Date(now - day).toISOString(),
  });

  store.addPoints(student.id, 150);
  store.updateUser(student.id, {
    streak: 3,
    lastStudyDate: new Date().toISOString().slice(0, 10),
  });
}
