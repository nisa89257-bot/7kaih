import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { storageService } from '../services/storageService';
import { Gender, HabitType, Student } from '../types';
import { HABIT_LABELS } from '../constants';

export const Dashboard: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        const data = await storageService.getStudents();
        setStudents(data);
        setLoading(false);
    };
    fetchData();
  }, []);
  
  const genderData = [
    { name: 'Laki-Laki', value: students.filter(s => s.gender === Gender.L).length },
    { name: 'Perempuan', value: students.filter(s => s.gender === Gender.P).length },
  ];

  const COLORS = ['#0ea5e9', '#ec4899'];

  const habits = Object.values(HabitType);

  if (loading) return <div className="p-8 text-center text-gray-500">Memuat Dashboard...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Monitoring</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Gender Stats */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">Komposisi Siswa</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center mt-2 text-gray-500 text-sm">
            Total Siswa: {students.length}
          </div>
        </div>

        {/* 7 Habits List */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 md:col-span-2">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">7 Kebiasaan Anak Indonesia Hebat</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {habits.map((habit, idx) => (
              <div key={idx} className="flex items-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold mr-4">
                  {idx + 1}
                </div>
                <span className="font-medium text-gray-700">{HABIT_LABELS[habit]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};