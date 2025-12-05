import { HabitType } from './types';

export const CLASSES = ['1', '2', '3', '4', '5', '6'];

export const HABIT_LABELS: Record<HabitType, string> = {
  [HabitType.BANGUN_PAGI]: 'Bangun Pagi',
  [HabitType.BERIBADAH]: 'Beribadah',
  [HabitType.BEROLAHRAGA]: 'Berolahraga',
  [HabitType.MAKAN_SEHAT]: 'Makan Sehat & Bergizi',
  [HabitType.GEMAR_BELAJAR]: 'Gemar Belajar',
  [HabitType.BERMASYARAKAT]: 'Bermasyarakat',
  [HabitType.TIDUR_CEPAT]: 'Tidur Cepat',
};

export const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const INITIAL_WORSHIP = {
  subuh: { done: false, time: '' },
  zuhur: { done: false, time: '' },
  ashar: { done: false, time: '' },
  magrib: { done: false, time: '' },
  isya: { done: false, time: '' },
  others: []
};
