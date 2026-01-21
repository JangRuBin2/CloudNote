'use client';

import Link from 'next/link';
import type { JournalEntry } from '@/lib/types';
import { formatDate, getWeatherIcon, getMoodIcon } from '@/lib/utils';

interface JournalCardProps {
  entry: JournalEntry;
}

export default function JournalCard({ entry }: JournalCardProps) {
  return (
    <Link
      href={`/journal/${entry.date}`}
      className="block bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6"
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-lg font-semibold text-gray-800">
            {formatDate(entry.date, 'full')}
          </p>
          <p className="text-sm text-gray-500">{entry.date}</p>
        </div>
        <span className="text-3xl">{getWeatherIcon(entry.weather.condition)}</span>
      </div>

      <p className="text-gray-700 line-clamp-3 mb-3">{entry.content}</p>

      <div className="flex items-center justify-between">
        {entry.mood && (
          <div className="flex items-center gap-1">
            <span className="text-2xl">{getMoodIcon(entry.mood)}</span>
            <span className="text-sm text-gray-500 capitalize">{entry.mood}</span>
          </div>
        )}

        {entry.tags && entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {entry.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full"
              >
                #{tag}
              </span>
            ))}
            {entry.tags.length > 3 && (
              <span className="text-xs text-gray-400">+{entry.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
        <span>{entry.weather.temperature}°C</span>
        <span>{entry.weather.description}</span>
      </div>
    </Link>
  );
}
