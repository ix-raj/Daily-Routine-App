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

export const INITIAL_TASKS: Task[] = [
  { id: 1, title: "Wake Up", subtitle: "Start your day with a fresh mind", duration: 0, iconName: "Sun", tag: "Health", color: "text-yellow-500", bg: "bg-yellow-500/10" },
  { id: 2, title: "Revise DSA Question Sheet", subtitle: "Quick revision to activate your brain", duration: 30, iconName: "FileText", tag: "Study", color: "text-purple-500", bg: "bg-purple-500/10" },
  { id: 3, title: "Freshen Up + Light Breakfast", subtitle: "Get fresh and have a light, healthy breakfast", duration: 45, iconName: "Droplet", tag: "Health", color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: 4, title: "Revise & Learn CS Fundamentals", subtitle: "Strengthen your core computer science concepts", duration: 90, iconName: "BookOpen", tag: "Study", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { id: 5, title: "Revise & Solve Aptitude Questions", subtitle: "Improve your speed and problem solving skills", duration: 45, iconName: "Target", tag: "Study", color: "text-red-500", bg: "bg-red-500/10" },
  { id: 6, title: "Fruits / Snack Time", subtitle: "Quick energy boost", duration: 20, iconName: "Apple", tag: "Health", color: "text-green-500", bg: "bg-green-500/10" },
  { id: 7, title: "Solve 5 DSA Problems + Revise Concepts", subtitle: "Deep practice + concept clarity", duration: 150, iconName: "Code", tag: "Deep Work", color: "text-cyan-500", bg: "bg-cyan-500/10" },
  { id: 8, title: "Lunch + Relax", subtitle: "Eat well and take a proper break", duration: 60, iconName: "Coffee", tag: "Break", color: "text-orange-500", bg: "bg-orange-500/10" },
  { id: 9, title: "Development", subtitle: "Projects / Full Stack / Internship / Learning", duration: 330, iconName: "Monitor", tag: "Deep Work", color: "text-blue-500", bg: "bg-blue-500/10" },
  { id: 10, title: "Dinner + Break", subtitle: "Have your dinner and unwind", duration: 60, iconName: "Utensils", tag: "Break", color: "text-orange-500", bg: "bg-orange-500/10" },
  { id: 11, title: "Entertainment / Games / Movies", subtitle: "Your time for fun and relaxation", duration: 190, iconName: "Gamepad2", tag: "Entertainment", color: "text-pink-500", bg: "bg-pink-500/10" },
  { id: 12, title: "Sleep (7 Hours)", subtitle: "Good sleep = Better Tomorrow", duration: 0, iconName: "Moon", tag: "Health", color: "text-indigo-500", bg: "bg-indigo-500/10" },
];