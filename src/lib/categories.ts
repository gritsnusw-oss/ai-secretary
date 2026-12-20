import { Category } from './types';

export const BUILTIN: Category[] = [
  { id: 'job', key: 'job', icon: '💼', color: '#2563eb', order: 1 },
  { id: 'money', key: 'money', icon: '💰', color: '#16a34a', order: 2 },
  { id: 'personal', key: 'personal', icon: '🙂', color: '#db2777', order: 3 },
  { id: 'health', key: 'health', icon: '🩺', color: '#dc2626', order: 4 },
  { id: 'family', key: 'family', icon: '👪', color: '#ea580c', order: 5 },
  { id: 'ideas', key: 'ideas', icon: '💡', color: '#ca8a04', order: 6 },
  { id: 'documents', key: 'documents', icon: '📄', color: '#7c3aed', order: 7 },
];

export const CUSTOM_COLORS = ['#0891b2', '#4f46e5', '#be185d', '#65a30d', '#b45309', '#475569'];
