import React, { useState, useEffect } from 'react';
import { Teacher, UserRole, User } from '../types';
import { storageService } from '../services/storageService';
import { CLASSES } from '../constants';
import { Trash2, Edit2, Plus, Users } from 'lucide-react';

export const TeacherList: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Teacher>>({
    nip: '', name: '', className: '1'
  });

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    setLoading(true);
    const data = await storageService.getTeachers();
    setTeachers(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const teacherId = editingId || crypto.randomUUID();
    const teacher: Teacher = {
      id: teacherId,
      nip: formData.nip!,
      name: formData.name!,
      className: formData.className!
    };
    await storageService.saveTeacher(teacher);

    // If new, create a User for them automatically
    if (!editingId) {
        const newUser: User = {
            id: crypto.randomUUID(),
            username: formData.nip!, // Default username is NIP
            password: '123', // Default password
            role: UserRole.TEACHER,
            fullName: formData.name!,
            relatedId: teacherId,
            className: formData.className!
        }
        await storageService.addUser(newUser);
        alert(`Akun dibuat: User=${formData.nip}, Pass=123`);
    }

    setIsModalOpen(false);
    await loadTeachers();
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Yakin ingin menghapus Wali Kelas ini? User terkait juga akan dihapus.')) {
      await storageService.deleteTeacher(id);
      loadTeachers();
    }
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingId(teacher.id);
    setFormData(teacher);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ nip: '', name: '', className: '1' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Data Wali Kelas</h2>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-secondary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-600 transition-colors"
        >
          <Plus size={18} /> Tambah Wali Kelas
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
             <div className="p-8 text-center text-gray-500">Memuat Data Wali Kelas...</div>
        ) : (
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 uppercase font-semibold text-gray-500 text-xs">
            <tr>
              <th className="px-6 py-3">NIP</th>
              <th className="px-6 py-3">Nama Lengkap</th>
              <th className="px-6 py-3">Wali Kelas</th>
              <th className="px-6 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {teachers.map(t => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="px-6 py-3 font-mono">{t.nip}</td>
                <td className="px-6 py-3 font-medium text-gray-800">{t.name}</td>
                <td className="px-6 py-3">Kelas {t.className}</td>
                <td className="px-6 py-3 text-right space-x-2">
                  <button onClick={() => handleEdit(t)} className="text-indigo-500 hover:text-indigo-700"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
      </div>

      <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3 text-sm text-blue-700">
        <Users size={20} className="mt-0.5 flex-shrink-0" />
        <div>
            <p className="font-semibold">Catatan:</p>
            <p>Menambah Wali Kelas akan otomatis membuat User Login dengan Username = NIP dan Password = 123.</p>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Wali Kelas' : 'Tambah Wali Kelas'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">NIP</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.nip} onChange={e => setFormData({...formData, nip: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wali Kelas</label>
                <select className="w-full p-2 border rounded-lg" value={formData.className} onChange={e => setFormData({...formData, className: e.target.value})}>
                    {CLASSES.map(c => <option key={c} value={c}>Kelas {c}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Batal</button>
                <button type="submit" disabled={loading} className="flex-1 py-2 text-white bg-secondary rounded-lg hover:bg-emerald-600 disabled:bg-gray-400">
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