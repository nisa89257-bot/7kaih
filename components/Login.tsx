import React, { useState } from 'react';
import { storageService } from '../services/storageService';
import { User, UserRole } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'admin' | 'student'>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nisn, setNisn] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Initialize seed data if first run
      await storageService.seedData();

      const user = await storageService.getUserByUsername(username);
      
      if (user && user.password === password) {
        onLogin(user);
      } else {
        setError('Username atau Password salah.');
      }
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan koneksi database.');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await storageService.seedData(); // Ensure DB is ready

      const student = await storageService.getStudentByNISN(nisn);
      
      if (student) {
        // Create a temporary user session for the student/parent
        const user: User = {
          id: student.id,
          username: student.nisn,
          role: UserRole.STUDENT,
          fullName: student.name,
          relatedId: student.id,
          className: student.className
        };
        onLogin(user);
      } else {
        setError('NISN tidak ditemukan.');
      }
    } catch (err) {
        console.error(err);
        setError('Terjadi kesalahan saat mencari siswa.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-blue-50 p-6 text-center border-b border-blue-100">
          <h1 className="text-2xl font-bold text-gray-800">Jurnal Kebiasaan</h1>
          <p className="text-sm text-gray-600 mt-1">SD Negeri 5 Bilato</p>
        </div>

        <div className="flex border-b">
          <button
            className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'admin' ? 'text-primary border-b-2 border-primary bg-white' : 'text-gray-500 bg-gray-50 hover:bg-gray-100'}`}
            onClick={() => { setActiveTab('admin'); setError(''); }}
          >
            Admin / Guru
          </button>
          <button
            className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'student' ? 'text-primary border-b-2 border-primary bg-white' : 'text-gray-500 bg-gray-50 hover:bg-gray-100'}`}
            onClick={() => { setActiveTab('student'); setError(''); }}
          >
            Orang Tua / Siswa
          </button>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 text-sm rounded-lg flex items-center">
              <span className="mr-2">⚠️</span> {error}
            </div>
          )}

          {activeTab === 'admin' ? (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  placeholder="Masukkan username"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  placeholder="Masukkan password"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-2.5 rounded-lg font-medium hover:bg-blue-600 transition-colors shadow-sm disabled:bg-gray-400"
              >
                {loading ? 'Memuat...' : 'Masuk'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 mb-4">
                <p className="text-sm text-yellow-800">
                  Masukkan NISN siswa untuk mengakses jurnal harian.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">NISN Siswa</label>
                <input
                  type="text"
                  value={nisn}
                  onChange={(e) => setNisn(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  placeholder="Contoh: 1234567890"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-500 text-white py-2.5 rounded-lg font-medium hover:bg-green-600 transition-colors shadow-sm disabled:bg-gray-400"
              >
                 {loading ? 'Memuat...' : 'Masuk dengan NISN'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};