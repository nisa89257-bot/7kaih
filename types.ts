export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT' // Used for parents/students accessing via NISN
}

export enum Gender {
  L = 'L',
  P = 'P'
}

export enum HabitType {
  BANGUN_PAGI = 'Bangun Pagi',
  BERIBADAH = 'Beribadah',
  BEROLAHRAGA = 'Berolahraga',
  MAKAN_SEHAT = 'Makan Sehat',
  GEMAR_BELAJAR = 'Gemar Belajar',
  BERMASYARAKAT = 'Bermasyarakat',
  TIDUR_CEPAT = 'Tidur Cepat'
}

export interface User {
  id: string;
  username: string;
  password?: string; // Optional for students logging in via NISN
  role: UserRole;
  fullName: string;
  relatedId?: string; // Link to Teacher ID or Student ID
  className?: string; // For teachers/students
}

export interface Student {
  id: string;
  nisn: string;
  name: string;
  gender: Gender;
  className: string; // "1", "2", ... "6"
}

export interface Teacher {
  id: string;
  nip: string;
  name: string;
  className: string; // Class they manage
}

// Journal Data Structures

export interface PrayerEntry {
  done: boolean;
  time: string;
}

export interface WorshipData {
  subuh: PrayerEntry;
  zuhur: PrayerEntry;
  ashar: PrayerEntry;
  magrib: PrayerEntry;
  isya: PrayerEntry;
  others: Array<{ name: string; time: string }>;
}

export interface ActivityEntry {
  name: string;
  time: string;
}

export interface MealData {
  breakfast: string;
  lunch: string;
  dinner: string;
}

export interface JournalEntry {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  
  // 1. Bangun Pagi
  wakeUpTime: string;

  // 2. Beribadah
  worship: WorshipData;

  // 3. Berolahraga
  exercise: ActivityEntry[];

  // 4. Makan Sehat
  meals: MealData;

  // 5. Gemar Belajar
  study: ActivityEntry[];

  // 6. Bermasyarakat
  social: ActivityEntry[];

  // 7. Tidur Cepat
  sleepTime: string;
}
