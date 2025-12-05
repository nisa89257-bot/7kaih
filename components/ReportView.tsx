import React, { useState, useEffect, useRef } from 'react';
import { User, Student, JournalEntry, HabitType, UserRole } from '../types';
import { storageService } from '../services/storageService';
import { CLASSES, MONTHS, HABIT_LABELS } from '../constants';
import { Printer } from 'lucide-react';

interface ReportViewProps {
  currentUser: User;
}

export const ReportView: React.FC<ReportViewProps> = ({ currentUser }) => {
  const [selectedClass, setSelectedClass] = useState(currentUser.className || '1');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedHabit, setSelectedHabit] = useState<HabitType>(HabitType.BANGUN_PAGI);
  
  const [reportData, setReportData] = useState<{student: Student, entries: Record<number, JournalEntry>}[]>([]);
  const [daysInMonth, setDaysInMonth] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  
  const tableRef = useRef<HTMLTableElement>(null);

  // Helpers
  const getDaysArray = (year: number, month: number) => {
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(date.getDate());
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  useEffect(() => {
    const fetchData = async () => {
        setLoading(true);
        const days = getDaysArray(selectedYear, selectedMonth);
        setDaysInMonth(days);

        const allStudents = await storageService.getStudents();
        const classStudents = allStudents.filter(s => s.className === selectedClass);
        
        const allJournals = await storageService.getJournals();

        const data = classStudents.map(student => {
          const entries: Record<number, JournalEntry> = {};
          days.forEach(day => {
            // Format YYYY-MM-DD padded
            const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const entry = allJournals.find(j => j.studentId === student.id && j.date === dateStr);
            if (entry) entries[day] = entry;
          });
          return { student, entries };
        });

        setReportData(data);
        setLoading(false);
    };
    fetchData();
  }, [selectedClass, selectedMonth, selectedYear]);

  const renderCellContent = (entry: JournalEntry | undefined, habit: HabitType) => {
    if (!entry) return '-';

    switch (habit) {
      case HabitType.BANGUN_PAGI:
        return entry.wakeUpTime || '-';
      case HabitType.TIDUR_CEPAT:
        return entry.sleepTime || '-';
      case HabitType.BERIBADAH:
        // Condensed view: Check ticks for 5 prayers
        const s = entry.worship.subuh.done ? 'S' : '-';
        const z = entry.worship.zuhur.done ? 'Z' : '-';
        const a = entry.worship.ashar.done ? 'A' : '-';
        const m = entry.worship.magrib.done ? 'M' : '-';
        const i = entry.worship.isya.done ? 'I' : '-';
        return <span className="text-[10px] whitespace-nowrap">{s}{z}{a}{m}{i}</span>;
      case HabitType.BEROLAHRAGA:
        return entry.exercise.length > 0 ? entry.exercise[0].time : '-';
      case HabitType.MAKAN_SEHAT:
        // Just check if filled
        return (entry.meals.breakfast || entry.meals.lunch || entry.meals.dinner) ? '✔' : '-';
      case HabitType.GEMAR_BELAJAR:
         return entry.study.length > 0 ? '✔' : '-';
      case HabitType.BERMASYARAKAT:
         return entry.social.length > 0 ? '✔' : '-';
      default:
        return '-';
    }
  };

  const handlePrint = () => {
    if (!tableRef.current) return;

    const newWindow = window.open('', '_blank');
    if (!newWindow) {
      alert('Pop-up terblokir. Izinkan pop-up untuk mencetak laporan.');
      return;
    }

    const tableHTML = tableRef.current.outerHTML;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Laporan Jurnal - ${HABIT_LABELS[selectedHabit]}</title>
          <style>
             @media print {
                @page { size: landscape; margin: 10mm; }
             }
             body { 
               font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
               padding: 20px; 
               -webkit-print-color-adjust: exact; 
             }
             .header { text-align: center; margin-bottom: 20px; }
             .header h1 { margin: 0; font-size: 18px; text-transform: uppercase; font-weight: bold; }
             .header p { margin: 5px 0 0; font-size: 14px; color: #333; }
             
             table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 10px; }
             /* Force borders to black for printing clarity */
             th, td { border: 1px solid #000 !important; padding: 4px; text-align: center; }
             th { background-color: #f0f0f0 !important; font-weight: bold; }
             td:first-child, th:first-child { text-align: left; }
             
             .signature-section { margin-top: 40px; display: flex; justify-content: flex-end; }
             .signature-box { text-align: center; margin-right: 40px; }
             .signature-line { border-bottom: 1px solid #000; margin-top: 60px; display: inline-block; min-width: 150px; }
             
             .legend { font-size: 10px; font-style: italic; color: #555; margin-top: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Laporan Jurnal ${HABIT_LABELS[selectedHabit]}</h1>
            <p>SD Negeri 5 Bilato - Kelas ${selectedClass} - Bulan ${MONTHS[selectedMonth]} ${selectedYear}</p>
          </div>

          ${tableHTML}

          <div class="legend">
             * S=Subuh, Z=Zuhur, A=Ashar, M=Magrib, I=Isya (Indikator Pelaksanaan)
          </div>

          <div class="signature-section">
            <div class="signature-box">
              <p>Wali Kelas ${selectedClass}</p>
              <div class="signature-line"></div>
              <p style="margin-top: 5px; font-size: 11px;">NIP. ..........................</p>
            </div>
          </div>
          
          <script>
            window.onload = function() {
              // Delay slightly to ensure rendering is done
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `;

    newWindow.document.write(htmlContent);
    newWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Laporan Bulanan</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Kelas</label>
            <select 
              value={selectedClass} 
              onChange={e => setSelectedClass(e.target.value)}
              disabled={currentUser.role === UserRole.TEACHER}
              className="w-full p-2 border rounded-lg disabled:bg-gray-100"
            >
              {CLASSES.map(c => <option key={c} value={c}>Kelas {c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Bulan</label>
            <select 
              value={selectedMonth} 
              onChange={e => setSelectedMonth(parseInt(e.target.value))}
              className="w-full p-2 border rounded-lg"
            >
              {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Kebiasaan</label>
            <select 
              value={selectedHabit} 
              onChange={e => setSelectedHabit(e.target.value as HabitType)}
              className="w-full p-2 border rounded-lg"
            >
              {Object.values(HabitType).map(h => (
                <option key={h} value={h}>{HABIT_LABELS[h]}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button 
              onClick={handlePrint}
              disabled={loading}
              className="w-full bg-gray-800 text-white p-2 rounded-lg flex items-center justify-center gap-2 hover:bg-black transition-colors disabled:bg-gray-600"
            >
              <Printer size={18} /> {loading ? 'Memuat...' : 'Cetak Laporan'}
            </button>
          </div>
        </div>
      </div>

      {/* Table Area - This will be copied to the new window for printing */}
      <div className="bg-white p-4 rounded-xl shadow-sm overflow-x-auto">
        {loading ? (
             <div className="p-8 text-center text-gray-500">Memuat Data Laporan...</div>
        ) : (
        <table ref={tableRef} className="w-full border-collapse border border-gray-300 text-xs">
          <thead>
            <tr className="bg-gray-100 text-center">
              <th className="border border-gray-300 p-2 min-w-[150px] sticky left-0 bg-gray-100 z-10 text-left">Nama Siswa</th>
              {daysInMonth.map(d => (
                <th key={d} className="border border-gray-300 p-1 min-w-[25px]">{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reportData.map((row) => (
              <tr key={row.student.id} className="text-center hover:bg-gray-50">
                <td className="border border-gray-300 p-2 text-left font-medium sticky left-0 bg-white">{row.student.name}</td>
                {daysInMonth.map(d => (
                  <td key={d} className="border border-gray-300 p-1 h-8">
                    {renderCellContent(row.entries[d], selectedHabit)}
                  </td>
                ))}
              </tr>
            ))}
            {reportData.length === 0 && (
              <tr><td colSpan={daysInMonth.length + 1} className="p-4 text-center">Tidak ada data siswa untuk kelas ini.</td></tr>
            )}
          </tbody>
        </table>
        )}

        <div className="mt-4 text-xs text-gray-500 italic">
            * S=Subuh, Z=Zuhur, A=Ashar, M=Magrib, I=Isya (Hanya Indikator Sudah/Belum)
        </div>
      </div>
    </div>
  );
};