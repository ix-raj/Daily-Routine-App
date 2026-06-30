export interface Task {
  id: number;
  title: string;
  subtitle: string;
  duration: number;
  iconName: string;
  tag: string;
  color: string;
  bg: string;
  startMins?: number;
  endMins?: number;
  isCompleted?: boolean;
}