import React, { useState, useEffect } from 'react';
import { Student, Gender, UserRole, User } from '../types';
import { storageService } from '../services/storageService';
import { CLASSES } from '../constants';
import { Trash2, Edit2, Plus, Search } from 'lucide-react';

interface StudentListProps {
  currentUser: User;
}

export const StudentList: React.FC<StudentListProps> = ({ currentUser }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Student>>({
    nisn: '', name: '', gender: Gender.L, className: '1'
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    let all = await storageService.getStudents();
    // Filter by class if teacher
    if (currentUser.role === UserRole.TEACHER && currentUser.className) {
      all = all.filter(s => s.className === currentUser.className);
    }
    setStudents(all);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const student: Student = {
      id: editingId || crypto.randomUUID(),
      nisn: formData.nisn!,
      name: formData.name!,
      gender: formData.gender!,
      className: formData.className!
    };
    await storageService.saveStudent(student);
    setIsModalOpen(false);
    await loadStudents();
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Yakin ingin menghapus siswa ini?')) {
      await storageService.deleteStudent(id);
      loadStudents();
    }
  };

  const handleEdit = (student: Student) => {
    setEditingId(student.id);
    setFormData(student);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ nisn: '', name: '', gender: Gender.L, className: '1' });
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.nisn.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Daftar Siswa</h2>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600 transition-colors"
        >
          <Plus size={18} /> Tambah Siswa
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <Search size={20} className="text-gray-400" />
            <input 
                type="text" 
                placeholder="Cari Nama atau NISN..." 
                className="w-full outline-none text-sm text-gray-600"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
        </div>
        <div className="overflow-x-auto">
          {loading ? (
             <div className="p-8 text-center text-gray-500">Memuat Data Siswa...</div>
          ) : (
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 uppercase font-semibold text-gray-500 text-xs">
              <tr>
                <th className="px-6 py-3">NISN</th>
                <th className="px-6 py-3">Nama Lengkap</th>
                <th className="px-6 py-3">L/P</th>
                <th className="px-6 py-3">Kelas</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.length > 0 ? filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3">{student.nisn}</td>
                  <td className="px-6 py-3 font-medium text-gray-800">{student.name}</td>
                  <td className="px-6 py-3">{student.gender}</td>
                  <td className="px-6 py-3">{student.className}</td>
                  <td className="px-6 py-3 text-right space-x-2">
                    <button onClick={() => handleEdit(student)} className="text-indigo-500 hover:text-indigo-700"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(student.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Tidak ada data siswa</td></tr>
              )}
            </tbody>
          </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Siswa' : 'Tambah Siswa'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">NISN</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.nisn} onChange={e => setFormData({...formData, nisn: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Siswa</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin</label>
                    <select className="w-full p-2 border rounded-lg" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as Gender})}>
                        <option value={Gender.L}>Laki-Laki</option>
                        <option value={Gender.P}>Perempuan</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
                    {/* If teacher, lock class select */}
                    <select 
                        disabled={currentUser.role === UserRole.TEACHER}
                        className="w-full p-2 border rounded-lg disabled:bg-gray-100" 
                        value={currentUser.role === UserRole.TEACHER ? currentUser.className : formData.className} 
                        onChange={e => setFormData({...formData, className: e.target.value})}
                    >
                        {CLASSES.map(c => <option key={c} value={c}>Kelas {c}</option>)}
                    </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Batal</button>
                <button type="submit" disabled={loading} className="flex-1 py-2 text-white bg-primary rounded-lg hover:bg-blue-600 disabled:bg-gray-400">
                    {loading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};