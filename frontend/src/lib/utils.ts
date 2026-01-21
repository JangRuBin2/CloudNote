import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { WeatherCondition, Mood } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getWeatherIcon(condition: WeatherCondition | string): string {
  const icons: Record<string, string> = {
    sunny: '☀️',
    cloudy: '☁️',
    rainy: '🌧️',
    snowy: '❄️',
  };
  return icons[condition] || '🌤️';
}

export function getMoodIcon(mood: Mood | string): string {
  const icons: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    calm: '😌',
    excited: '🤩',
    angry: '😠',
    tired: '😴',
  };
  return icons[mood] || '😐';
}

export function getWeatherGradient(condition: WeatherCondition | string): string {
  const gradients: Record<string, string> = {
    sunny: 'from-yellow-400 to-orange-500',
    cloudy: 'from-gray-400 to-gray-600',
    rainy: 'from-blue-400 to-blue-600',
    snowy: 'from-blue-100 to-blue-300',
  };
  return gradients[condition] || 'from-gray-400 to-gray-600';
}

export function formatDate(date: string | Date, format: 'short' | 'long' | 'full' = 'short'): string {
  const d = typeof date === 'string' ? new Date(date) : date;

  const options: Record<string, Intl.DateTimeFormatOptions> = {
    short: { month: 'numeric', day: 'numeric' },
    long: { year: 'numeric', month: 'long', day: 'numeric' },
    full: { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' },
  };

  return d.toLocaleDateString('ko-KR', options[format]);
}

export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    low: 'text-green-600 bg-green-100',
    medium: 'text-yellow-600 bg-yellow-100',
    high: 'text-red-600 bg-red-100',
  };
  return colors[priority] || 'text-gray-600 bg-gray-100';
}
