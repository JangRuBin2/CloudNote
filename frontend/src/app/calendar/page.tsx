'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn, getWeatherIcon } from '@/lib/utils';
import type { CalendarDay } from '@/lib/types';

// Mock calendar data
const mockCalendarDays: CalendarDay[] = [
  {
    date: '2026-01-15',
    weather: { condition: 'sunny', icon: 'sunny' },
    has_entry: true,
    todos_count: 3,
    todos_completed: 3,
  },
  {
    date: '2026-01-16',
    weather: { condition: 'cloudy', icon: 'cloudy' },
    has_entry: true,
    todos_count: 5,
    todos_completed: 4,
  },
  {
    date: '2026-01-17',
    weather: { condition: 'rainy', icon: 'rainy' },
    has_entry: false,
    todos_count: 2,
    todos_completed: 1,
  },
  {
    date: '2026-01-18',
    weather: { condition: 'cloudy', icon: 'cloudy' },
    has_entry: true,
    todos_count: 4,
    todos_completed: 4,
  },
  {
    date: '2026-01-19',
    weather: { condition: 'rainy', icon: 'rainy' },
    has_entry: true,
    todos_count: 3,
    todos_completed: 2,
  },
  {
    date: '2026-01-20',
    weather: { condition: 'sunny', icon: 'sunny' },
    has_entry: true,
    todos_count: 4,
    todos_completed: 3,
  },
  {
    date: '2026-01-21',
    weather: { condition: 'cloudy', icon: 'cloudy' },
    has_entry: true,
    todos_count: 3,
    todos_completed: 2,
  },
];

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1)); // January 2026

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startDay = firstDayOfMonth.getDay();
  const daysInMonth = lastDayOfMonth.getDate();

  const calendarDays: (CalendarDay | null)[] = [];

  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startDay; i++) {
    calendarDays.push(null);
  }

  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayData = mockCalendarDays.find((d) => d.date === dateStr);
    calendarDays.push(
      dayData || {
        date: dateStr,
        weather: { condition: 'sunny', icon: 'sunny' },
        has_entry: false,
        todos_count: 0,
        todos_completed: 0,
      }
    );
  }

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthNames = [
    '1월',
    '2월',
    '3월',
    '4월',
    '5월',
    '6월',
    '7월',
    '8월',
    '9월',
    '10월',
    '11월',
    '12월',
  ];

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">캘린더</h1>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        {/* Calendar header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={goToPrevMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            {year}년 {monthNames[month]}
          </h2>
          <button
            onClick={goToNextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map((day, index) => (
            <div
              key={day}
              className={cn(
                'text-center py-2 text-sm font-semibold',
                index === 0 ? 'text-red-500' : index === 6 ? 'text-blue-500' : 'text-gray-600'
              )}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="aspect-square" />;
            }

            const dayNumber = parseInt(day.date.split('-')[2]);
            const dayOfWeek = (startDay + dayNumber - 1) % 7;
            const isToday = day.date === todayStr;

            return (
              <div
                key={day.date}
                className={cn(
                  'aspect-square p-2 rounded-lg cursor-pointer transition-all hover:bg-gray-50',
                  isToday && 'ring-2 ring-blue-500 bg-blue-50'
                )}
              >
                <div className="h-full flex flex-col">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'text-sm font-medium',
                        dayOfWeek === 0
                          ? 'text-red-500'
                          : dayOfWeek === 6
                            ? 'text-blue-500'
                            : 'text-gray-800'
                      )}
                    >
                      {dayNumber}
                    </span>
                    <span className="text-sm">{getWeatherIcon(day.weather.condition)}</span>
                  </div>

                  <div className="flex-1 flex flex-col justify-end">
                    {day.has_entry && (
                      <div className="w-2 h-2 bg-green-500 rounded-full mb-1"></div>
                    )}
                    {day.todos_count > 0 && (
                      <div className="text-xs text-gray-500">
                        {day.todos_completed}/{day.todos_count}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 pt-4 border-t flex items-center gap-6 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>일기 작성됨</span>
          </div>
          <div className="flex items-center gap-2">
            <span>완료/전체</span>
            <span className="text-gray-400">- 할 일 현황</span>
          </div>
        </div>
      </div>
    </main>
  );
}
