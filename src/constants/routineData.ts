import {
  Sun, Moon, FileText, Droplet, BookOpen, Target, Apple, Code, Coffee,
  Monitor, Utensils, Gamepad2, Zap, Flame, Trophy, Briefcase, Dumbbell, Heart, Music,
  type LucideIcon
} from 'lucide-react';
import type { Task } from '../types';

export const ICON_MAP: Record<string, LucideIcon> = {
  Sun, Moon, FileText, Droplet, BookOpen, Target, Apple, Code, Coffee,
  Monitor, Utensils, Gamepad2, Zap, Flame, Trophy, Briefcase, Dumbbell, Heart, Music
};

export type IconColorKey =
  | 'amber'
  | 'sky'
  | 'violet'
  | 'emerald'
  | 'rose'
  | 'cyan'
  | 'orange'
  | 'blue'
  | 'pink'
  | 'indigo'
  | 'slate';

export type IconColorOption = {
  key: IconColorKey;
  label: string;
  hex: string;
};

export const ICON_COLOR_PALETTE: IconColorOption[] = [
  { key: 'amber', label: 'Amber', hex: '#f59e0b' },
  { key: 'sky', label: 'Sky', hex: '#0ea5e9' },
  { key: 'violet', label: 'Violet', hex: '#8b5cf6' },
  { key: 'emerald', label: 'Emerald', hex: '#10b981' },
  { key: 'rose', label: 'Rose', hex: '#f43f5e' },
  { key: 'cyan', label: 'Cyan', hex: '#06b6d4' },
  { key: 'orange', label: 'Orange', hex: '#f97316' },
  { key: 'blue', label: 'Blue', hex: '#3b82f6' },
  { key: 'pink', label: 'Pink', hex: '#ec4899' },
  { key: 'indigo', label: 'Indigo', hex: '#6366f1' },
  { key: 'slate', label: 'Slate', hex: '#94a3b8' },
];

export const DEFAULT_ICON_COLOR: IconColorKey = 'violet';

export const LEGACY_TASK_COLOR_TO_ICON_COLOR: Record<string, IconColorKey> = {
  'text-yellow-500': 'amber',
  'text-purple-500': 'violet',
  'text-blue-500': 'blue',
  'text-emerald-500': 'emerald',
  'text-red-500': 'rose',
  'text-green-500': 'emerald',
  'text-cyan-500': 'cyan',
  'text-orange-500': 'orange',
  'text-pink-500': 'pink',
  'text-indigo-500': 'indigo',
};

const TASK_ID_DEFAULT_COLOR: Record<number, IconColorKey> = {
  1: 'amber',
  2: 'violet',
  3: 'blue',
  4: 'emerald',
  5: 'rose',
  6: 'emerald',
  7: 'cyan',
  8: 'orange',
  9: 'blue',
  10: 'orange',
  11: 'pink',
  12: 'indigo',
};

export const getDefaultIconColorForTask = (task: Pick<Task, 'id' | 'color'>): IconColorKey => {
  return LEGACY_TASK_COLOR_TO_ICON_COLOR[task.color] ?? TASK_ID_DEFAULT_COLOR[task.id] ?? DEFAULT_ICON_COLOR;
};

const hexToRgb = (hex: string) => {
  const normalized = hex.replace('#', '');
  const bigint = Number.parseInt(normalized, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
};

export const getIconColorHex = (key?: string) => {
  return ICON_COLOR_PALETTE.find((option) => option.key === key)?.hex ?? ICON_COLOR_PALETTE.find((option) => option.key === DEFAULT_ICON_COLOR)!.hex;
};

export const getIconColorStyles = (key?: string) => {
  const hex = getIconColorHex(key);
  const { r, g, b } = hexToRgb(hex);
  return {
    color: hex,
    backgroundColor: `rgba(${r}, ${g}, ${b}, 0.12)`,
    borderColor: `rgba(${r}, ${g}, ${b}, 0.25)`,
  };
};

export const normalizeTask = (task: Task): Task => ({
  ...task,
  iconColor: task.iconColor ?? getDefaultIconColorForTask(task),
});

export const INITIAL_TASKS: Task[] = [
  { id: 1, title: "Wake Up", subtitle: "Start your day with a fresh mind", duration: 0, iconName: "Sun", iconColor: 'amber', tag: "Health", color: "text-yellow-500", bg: "bg-yellow-500/10" },
  { id: 2, title: "Revise DSA Question Sheet", subtitle: "Quick revision to activate your brain", duration: 30, iconName: "FileText", iconColor: 'violet', tag: "Study", color: "text-purple-500", bg: "bg-purple-500/10" },
  { id: 3, title: "Freshen Up + Light Breakfast", subtitle: "Get fresh and have a light, healthy breakfast", duration: 45, iconName: "Droplet", iconColor: 'blue', tag: "Health", color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: 4, title: "Revise & Learn CS Fundamentals", subtitle: "Strengthen your core computer science concepts", duration: 90, iconName: "BookOpen", iconColor: 'emerald', tag: "Study", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { id: 5, title: "Revise & Solve Aptitude Questions", subtitle: "Improve your speed and problem solving skills", duration: 45, iconName: "Target", iconColor: 'rose', tag: "Study", color: "text-red-500", bg: "bg-red-500/10" },
  { id: 6, title: "Fruits / Snack Time", subtitle: "Quick energy boost", duration: 20, iconName: "Apple", iconColor: 'emerald', tag: "Health", color: "text-green-500", bg: "bg-green-500/10" },
  { id: 7, title: "Solve 5 DSA Problems + Revise Concepts", subtitle: "Deep practice + concept clarity", duration: 150, iconName: "Code", iconColor: 'cyan', tag: "Deep Work", color: "text-cyan-500", bg: "bg-cyan-500/10" },
  { id: 8, title: "Lunch + Relax", subtitle: "Eat well and take a proper break", duration: 60, iconName: "Coffee", iconColor: 'orange', tag: "Break", color: "text-orange-500", bg: "bg-orange-500/10" },
  { id: 9, title: "Development", subtitle: "Projects / Full Stack / Internship / Learning", duration: 330, iconName: "Monitor", iconColor: 'blue', tag: "Deep Work", color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: 10, title: "Dinner + Break", subtitle: "Have your dinner and unwind", duration: 60, iconName: "Utensils", iconColor: 'orange', tag: "Break", color: "text-orange-500", bg: "bg-orange-500/10" },
  { id: 11, title: "Entertainment / Games / Movies", subtitle: "Your time for fun and relaxation", duration: 190, iconName: "Gamepad2", iconColor: 'pink', tag: "Entertainment", color: "text-pink-500", bg: "bg-pink-500/10" },
  { id: 12, title: "Sleep (7 Hours)", subtitle: "Good sleep = Better Tomorrow", duration: 0, iconName: "Moon", iconColor: 'indigo', tag: "Health", color: "text-indigo-500", bg: "bg-indigo-500/10" },
];
