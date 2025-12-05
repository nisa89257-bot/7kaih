import { db } from './firebase';
import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { Student, Teacher, User, UserRole, JournalEntry, Gender } from '../types';
import { INITIAL_WORSHIP } from '../constants';

const COLLECTIONS = {
  USERS: 'users',
  STUDENTS: 'students',
  TEACHERS: 'teachers',
  JOURNALS: 'journals',
};

// --- Helper untuk mapping data Firestore ---
const mapDocs = <T>(snapshot: any): T[] => {
  return snapshot.docs.map((d: any) => ({ ...d.data(), id: d.id })) as T[];
};

export const storageService = {
  
  // --- Initialization / Seeding ---
  // Panggil ini sekali di App.tsx atau saat login jika admin
  seedData: async () => {
    const usersSnapshot = await getDocs(collection(db, COLLECTIONS.USERS));
    if (usersSnapshot.empty) {
      console.log('Seeding initial data to Firebase...');
      
      const admin: User = { id: 'u1', username: 'admin', password: 'admin', role: UserRole.ADMIN, fullName: 'Administrator' };
      const teacher: User = { id: 'u2', username: 'guru1', password: 'guru1', role: UserRole.TEACHER, fullName: 'Ibu Guru Ani', className: '1', relatedId: 't1' };
      const teacherData: Teacher = { id: 't1', nip: '198001012005012001', name: 'Ibu Guru Ani', className: '1' };
      const student: Student = { id: 's1', nisn: '12345', name: 'Budi Santoso', gender: Gender.L, className: '1' };

      await setDoc(doc(db, COLLECTIONS.USERS, admin.id), admin);
      await setDoc(doc(db, COLLECTIONS.USERS, teacher.id), teacher);
      await setDoc(doc(db, COLLECTIONS.TEACHERS, teacherData.id), teacherData);
      await setDoc(doc(db, COLLECTIONS.STUDENTS, student.id), student);
    }
  },

  // --- Users ---
  getUsers: async (): Promise<User[]> => {
    const snapshot = await getDocs(collection(db, COLLECTIONS.USERS));
    return mapDocs<User>(snapshot);
  },

  getUserByUsername: async (username: string): Promise<User | undefined> => {
    const q = query(collection(db, COLLECTIONS.USERS), where("username", "==", username));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return undefined;
    return { ...snapshot.docs[0].data(), id: snapshot.docs[0].id } as User;
  },

  addUser: async (user: User) => {
    await setDoc(doc(db, COLLECTIONS.USERS, user.id), user);
  },

  deleteUser: async (id: string) => {
    await deleteDoc(doc(db, COLLECTIONS.USERS, id));
  },
  
  deleteUserByRelatedId: async (relatedId: string) => {
    const q = query(collection(db, COLLECTIONS.USERS), where("relatedId", "==", relatedId));
    const snapshot = await getDocs(q);
    snapshot.forEach(async (d) => {
      await deleteDoc(doc(db, COLLECTIONS.USERS, d.id));
    });
  },

  updateUserByRelatedId: async (relatedId: string, updates: Partial<User>) => {
    const q = query(collection(db, COLLECTIONS.USERS), where("relatedId", "==", relatedId));
    const snapshot = await getDocs(q);
    snapshot.forEach(async (d) => {
      await setDoc(doc(db, COLLECTIONS.USERS, d.id), { ...d.data(), ...updates }, { merge: true });
    });
  },

  // --- Students ---
  getStudents: async (): Promise<Student[]> => {
    const snapshot = await getDocs(collection(db, COLLECTIONS.STUDENTS));
    return mapDocs<Student>(snapshot);
  },

  getStudentByNISN: async (nisn: string): Promise<Student | undefined> => {
    const q = query(collection(db, COLLECTIONS.STUDENTS), where("nisn", "==", nisn));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return undefined;
    return { ...snapshot.docs[0].data(), id: snapshot.docs[0].id } as Student;
  },

  saveStudent: async (student: Student) => {
    await setDoc(doc(db, COLLECTIONS.STUDENTS, student.id), student);
  },

  deleteStudent: async (id: string) => {
    await deleteDoc(doc(db, COLLECTIONS.STUDENTS, id));
  },

  // --- Teachers ---
  getTeachers: async (): Promise<Teacher[]> => {
    const snapshot = await getDocs(collection(db, COLLECTIONS.TEACHERS));
    return mapDocs<Teacher>(snapshot);
  },

  saveTeacher: async (teacher: Teacher) => {
    await setDoc(doc(db, COLLECTIONS.TEACHERS, teacher.id), teacher);
    // Sync User data
    await storageService.updateUserByRelatedId(teacher.id, {
        fullName: teacher.name,
        className: teacher.className
    });
  },

  deleteTeacher: async (id: string) => {
    await deleteDoc(doc(db, COLLECTIONS.TEACHERS, id));
    await storageService.deleteUserByRelatedId(id);
  },

  // --- Journals ---
  getJournals: async (): Promise<JournalEntry[]> => {
    const snapshot = await getDocs(collection(db, COLLECTIONS.JOURNALS));
    return mapDocs<JournalEntry>(snapshot);
  },

  saveJournal: async (entry: JournalEntry) => {
    // Generate ID based on Student + Date to ensure uniqueness or use random
    // Using random ID passed from frontend is fine, but lets ensure we can find it
    await setDoc(doc(db, COLLECTIONS.JOURNALS, entry.id), entry);
  },
  
  getJournalByStudentAndDate: async (studentId: string, date: string): Promise<JournalEntry> => {
    const q = query(
      collection(db, COLLECTIONS.JOURNALS), 
      where("studentId", "==", studentId), 
      where("date", "==", date)
    );
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      return { ...snapshot.docs[0].data(), id: snapshot.docs[0].id } as JournalEntry;
    }
    
    // Return empty template
    return {
      id: crypto.randomUUID(),
      studentId,
      date,
      wakeUpTime: '',
      worship: JSON.parse(JSON.stringify(INITIAL_WORSHIP)),
      exercise: [],
      meals: { breakfast: '', lunch: '', dinner: '' },
      study: [],
      social: [],
      sleepTime: ''
    };
  }
};