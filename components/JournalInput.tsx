import React, { useState, useEffect } from 'react';
import { User, JournalEntry, Student, UserRole, HabitType } from '../types';
import { storageService } from '../services/storageService';
import { INITIAL_WORSHIP, HABIT_LABELS } from '../constants';
import { Save, Clock, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface SectionProps {
  type: HabitType;
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: (type: HabitType) => void;
  onSave: (type: HabitType) => void;
  saving?: boolean;
}

const Section: React.FC<SectionProps> = ({ type, title, children, isOpen, onToggle, onSave, saving }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-4">
    <button 
      onClick={() => onToggle(type)}
      className={`w-full flex items-center justify-between p-4 font-semibold text-left transition-colors ${isOpen ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-50 text-gray-700'}`}
    >
      <span>{title}</span>
      {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
    </button>
    {isOpen && (
      <div className="p-4 border-t border-gray-100 bg-white animate-in fade-in slide-in-from-top-2 duration-200">
        {children}
        <div className="mt-4 flex justify-end">
          <button 
            onClick={() => onSave(type)} 
            disabled={saving}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium disabled:bg-indigo-400"
          >
            <Save size={16} /> {saving ? 'Menyimpan...' : `Simpan ${title}`}
          </button>
        </div>
      </div>
    )}
  </div>
);

interface JournalInputProps {
  currentUser: User;
}

export const JournalInput: React.FC<JournalInputProps> = ({ currentUser }) => {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [openSection, setOpenSection] = useState<HabitType | null>(HabitType.BANGUN_PAGI);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load students depending on role
    const loadStudents = async () => {
        setLoading(true);
        const allStudents = await storageService.getStudents();
        if (currentUser.role === UserRole.STUDENT) {
            const myStudent = allStudents.find(s => s.id === currentUser.relatedId);
            if (myStudent) {
                setStudents([myStudent]);
                setSelectedStudentId(myStudent.id);
            }
        } else if (currentUser.role === UserRole.TEACHER) {
            setStudents(allStudents.filter(s => s.className === currentUser.className));
        } else {
            // Admin
            setStudents(allStudents.sort((a,b) => a.className.localeCompare(b.className)));
        }
        setLoading(false);
    };
    loadStudents();
  }, [currentUser]);

  useEffect(() => {
    const loadEntry = async () => {
        if (selectedStudentId && selectedDate) {
            setLoading(true);
            const loaded = await storageService.getJournalByStudentAndDate(selectedStudentId, selectedDate);
            setEntry(loaded);
            setLoading(false);
        } else {
            setEntry(null);
        }
    }
    loadEntry();
  }, [selectedStudentId, selectedDate]);

  const handleSave = async (section: HabitType) => {
    if (entry) {
      setSaving(true);
      await storageService.saveJournal(entry);
      setSaving(false);
      alert(`Data ${HABIT_LABELS[section]} tersimpan!`);
    }
  };

  const toggleSection = (type: HabitType) => {
    setOpenSection(openSection === type ? null : type);
  };

  if (loading && !entry) return <div className="p-8 text-center text-gray-500">Memuat Jurnal...</div>;

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
        <h2 className="text-xl font-bold mb-4">Input Jurnal Harian</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Tanggal</label>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={e => setSelectedDate(e.target.value)} 
              className="w-full p-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Nama Siswa</label>
            <select 
              value={selectedStudentId} 
              onChange={e => setSelectedStudentId(e.target.value)}
              disabled={currentUser.role === UserRole.STUDENT}
              className="w-full p-2 border rounded-lg disabled:bg-gray-100"
            >
              <option value="">Pilih Siswa</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} (Kelas {s.className})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading && <div className="text-center py-4 text-gray-500">Mengambil data jurnal...</div>}

      {selectedStudentId && entry && !loading && (
        <div className="space-y-4">
          
          {/* 1. Bangun Pagi */}
          <Section 
            type={HabitType.BANGUN_PAGI} 
            title="1. Bangun Pagi"
            isOpen={openSection === HabitType.BANGUN_PAGI}
            onToggle={toggleSection}
            onSave={handleSave}
            saving={saving}
          >
            <div className="flex items-center gap-4">
              <label>Jam Bangun:</label>
              <input 
                type="time" 
                value={entry.wakeUpTime} 
                onChange={e => setEntry({...entry, wakeUpTime: e.target.value})}
                className="p-2 border rounded-lg"
              />
            </div>
          </Section>

          {/* 2. Beribadah */}
          <Section 
            type={HabitType.BERIBADAH} 
            title="2. Beribadah"
            isOpen={openSection === HabitType.BERIBADAH}
            onToggle={toggleSection}
            onSave={handleSave}
            saving={saving}
          >
            <div className="space-y-4">
              {['subuh', 'zuhur', 'ashar', 'magrib', 'isya'].map((prayer) => (
                <div key={prayer} className="flex flex-wrap items-center gap-4 p-2 rounded-lg hover:bg-gray-50 border-b border-gray-50">
                  <span className="w-20 capitalize font-medium">{prayer}</span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      // @ts-ignore
                      checked={entry.worship[prayer].done}
                      // @ts-ignore
                      onChange={e => setEntry({...entry, worship: { ...entry.worship, [prayer]: { ...entry.worship[prayer], done: e.target.checked } }})}
                      className="w-5 h-5 text-indigo-600 rounded"
                    />
                    <span>Ya</span>
                  </label>
                  <input 
                    type="time" 
                    // @ts-ignore
                    value={entry.worship[prayer].time}
                    // @ts-ignore
                    onChange={e => setEntry({...entry, worship: { ...entry.worship, [prayer]: { ...entry.worship[prayer], time: e.target.value } }})}
                    className="p-1 border rounded ml-auto"
                  />
                </div>
              ))}
              
              <div className="mt-4">
                <p className="font-medium mb-2">Ibadah Lainnya (Ngaji, Dhuha, dll)</p>
                {entry.worship.others.map((other, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input 
                      placeholder="Nama Ibadah" 
                      value={other.name} 
                      onChange={e => {
                        const newOthers = [...entry.worship.others];
                        newOthers[idx].name = e.target.value;
                        setEntry({...entry, worship: {...entry.worship, others: newOthers}});
                      }}
                      className="flex-1 p-2 border rounded"
                    />
                    <input 
                      type="time" 
                      value={other.time} 
                      onChange={e => {
                        const newOthers = [...entry.worship.others];
                        newOthers[idx].time = e.target.value;
                        setEntry({...entry, worship: {...entry.worship, others: newOthers}});
                      }}
                      className="p-2 border rounded"
                    />
                    <button onClick={() => {
                        const newOthers = entry.worship.others.filter((_, i) => i !== idx);
                        setEntry({...entry, worship: {...entry.worship, others: newOthers}});
                    }} className="text-red-500"><Trash2 size={18}/></button>
                  </div>
                ))}
                <button 
                  onClick={() => setEntry({...entry, worship: {...entry.worship, others: [...entry.worship.others, {name: '', time: ''}]}})}
                  className="text-sm text-primary flex items-center gap-1 mt-2"
                >
                  <Plus size={16} /> Tambah Ibadah Lain
                </button>
              </div>
            </div>
          </Section>

          {/* 3. Berolahraga */}
          <Section 
            type={HabitType.BEROLAHRAGA} 
            title="3. Berolahraga"
            isOpen={openSection === HabitType.BEROLAHRAGA}
            onToggle={toggleSection}
            onSave={handleSave}
            saving={saving}
          >
             {entry.exercise.map((ex, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input 
                      placeholder="Jenis Olahraga" 
                      value={ex.name} 
                      onChange={e => {
                        const newEx = [...entry.exercise];
                        newEx[idx].name = e.target.value;
                        setEntry({...entry, exercise: newEx});
                      }}
                      className="flex-1 p-2 border rounded"
                    />
                    <input 
                      type="time" 
                      value={ex.time} 
                      onChange={e => {
                        const newEx = [...entry.exercise];
                        newEx[idx].time = e.target.value;
                        setEntry({...entry, exercise: newEx});
                      }}
                      className="p-2 border rounded"
                    />
                    <button onClick={() => {
                        const newEx = entry.exercise.filter((_, i) => i !== idx);
                        setEntry({...entry, exercise: newEx});
                    }} className="text-red-500"><Trash2 size={18}/></button>
                  </div>
                ))}
                <button 
                  onClick={() => setEntry({...entry, exercise: [...entry.exercise, {name: '', time: ''}]})}
                  className="text-sm text-primary flex items-center gap-1 mt-2"
                >
                  <Plus size={16} /> Tambah Olahraga
                </button>
          </Section>

          {/* 4. Makan Sehat */}
          <Section 
            type={HabitType.MAKAN_SEHAT} 
            title="4. Makan Sehat dan Bergizi"
            isOpen={openSection === HabitType.MAKAN_SEHAT}
            onToggle={toggleSection}
            onSave={handleSave}
            saving={saving}
          >
             <div className="space-y-3">
                <div>
                    <label className="text-sm text-gray-600 block mb-1">Pagi (Sarapan)</label>
                    <input className="w-full p-2 border rounded" placeholder="Keterangan menu..." value={entry.meals.breakfast} onChange={e => setEntry({...entry, meals: {...entry.meals, breakfast: e.target.value}})} />
                </div>
                <div>
                    <label className="text-sm text-gray-600 block mb-1">Siang</label>
                    <input className="w-full p-2 border rounded" placeholder="Keterangan menu..." value={entry.meals.lunch} onChange={e => setEntry({...entry, meals: {...entry.meals, lunch: e.target.value}})} />
                </div>
                <div>
                    <label className="text-sm text-gray-600 block mb-1">Malam</label>
                    <input className="w-full p-2 border rounded" placeholder="Keterangan menu..." value={entry.meals.dinner} onChange={e => setEntry({...entry, meals: {...entry.meals, dinner: e.target.value}})} />
                </div>
             </div>
          </Section>

          {/* 5. Gemar Belajar */}
          <Section 
            type={HabitType.GEMAR_BELAJAR} 
            title="5. Gemar Belajar"
            isOpen={openSection === HabitType.GEMAR_BELAJAR}
            onToggle={toggleSection}
            onSave={handleSave}
            saving={saving}
          >
             {entry.study.map((st, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input 
                      placeholder="Materi / Kegiatan Belajar" 
                      value={st.name} 
                      onChange={e => {
                        const newSt = [...entry.study];
                        newSt[idx].name = e.target.value;
                        setEntry({...entry, study: newSt});
                      }}
                      className="flex-1 p-2 border rounded"
                    />
                    <input 
                      type="time" 
                      value={st.time} 
                      onChange={e => {
                         const newSt = [...entry.study];
                        newSt[idx].time = e.target.value;
                        setEntry({...entry, study: newSt});
                      }}
                      className="p-2 border rounded"
                    />
                    <button onClick={() => {
                        const newSt = entry.study.filter((_, i) => i !== idx);
                        setEntry({...entry, study: newSt});
                    }} className="text-red-500"><Trash2 size={18}/></button>
                  </div>
                ))}
                <button 
                  onClick={() => setEntry({...entry, study: [...entry.study, {name: '', time: ''}]})}
                  className="text-sm text-primary flex items-center gap-1 mt-2"
                >
                  <Plus size={16} /> Tambah Kegiatan Belajar
                </button>
          </Section>

          {/* 6. Bermasyarakat */}
          <Section 
            type={HabitType.BERMASYARAKAT} 
            title="6. Bermasyarakat"
            isOpen={openSection === HabitType.BERMASYARAKAT}
            onToggle={toggleSection}
            onSave={handleSave}
            saving={saving}
          >
             {entry.social.map((sc, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input 
                      placeholder="Kegiatan Sosial / Membantu Ortu" 
                      value={sc.name} 
                      onChange={e => {
                        const newSc = [...entry.social];
                        newSc[idx].name = e.target.value;
                        setEntry({...entry, social: newSc});
                      }}
                      className="flex-1 p-2 border rounded"
                    />
                    <input 
                      type="time" 
                      value={sc.time} 
                      onChange={e => {
                         const newSc = [...entry.social];
                        newSc[idx].time = e.target.value;
                        setEntry({...entry, social: newSc});
                      }}
                      className="p-2 border rounded"
                    />
                    <button onClick={() => {
                        const newSc = entry.social.filter((_, i) => i !== idx);
                        setEntry({...entry, social: newSc});
                    }} className="text-red-500"><Trash2 size={18}/></button>
                  </div>
                ))}
                <button 
                  onClick={() => setEntry({...entry, social: [...entry.social, {name: '', time: ''}]})}
                  className="text-sm text-primary flex items-center gap-1 mt-2"
                >
                  <Plus size={16} /> Tambah Kegiatan
                </button>
          </Section>

          {/* 7. Tidur Cepat */}
          <Section 
            type={HabitType.TIDUR_CEPAT} 
            title="7. Tidur Cepat"
            isOpen={openSection === HabitType.TIDUR_CEPAT}
            onToggle={toggleSection}
            onSave={handleSave}
            saving={saving}
          >
            <div className="flex items-center gap-4">
              <label>Jam Tidur:</label>
              <input 
                type="time" 
                value={entry.sleepTime} 
                onChange={e => setEntry({...entry, sleepTime: e.target.value})}
                className="p-2 border rounded-lg"
              />
            </div>
          </Section>

        </div>
      )}
    </div>
  );
};