'use client';

import { useState } from 'react';
import { Send, Smile } from 'lucide-react';
import type { Weather, Mood } from '@/lib/types';
import { api } from '@/lib/api';
import { cn, getMoodIcon, getWeatherIcon } from '@/lib/utils';

interface QuickJournalProps {
  weather: Weather;
}

const MOODS: { value: Mood; label: string }[] = [
  { value: 'happy', label: '행복' },
  { value: 'calm', label: '평온' },
  { value: 'excited', label: '신남' },
  { value: 'sad', label: '우울' },
  { value: 'angry', label: '화남' },
  { value: 'tired', label: '피곤' },
];

export default function QuickJournal({ weather }: QuickJournalProps) {
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<Mood | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isLoading) return;

    setIsLoading(true);
    try {
      await api.createJournalEntry({
        date: weather.date,
        content,
        mood: mood || undefined,
      });
      setContent('');
      setMood(null);
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to create journal entry:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-2xl font-bold text-gray-800">오늘의 일기</h2>
        <span className="text-2xl">{getWeatherIcon(weather.condition)}</span>
      </div>

      {isSuccess && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">
          일기가 저장되었습니다!
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="오늘 하루는 어땠나요? 날씨와 함께 기록해보세요..."
          className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isLoading}
        />

        {/* Mood selector */}
        <div className="mt-4">
          <div className="flex items-center gap-2 mb-2">
            <Smile className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">오늘의 기분</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {MOODS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setMood(mood === value ? null : value)}
                className={cn(
                  'px-3 py-2 rounded-full text-sm transition-all',
                  mood === value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                <span className="mr-1">{getMoodIcon(value)}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={!content.trim() || isLoading}
            className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
            {isLoading ? '저장 중...' : '저장하기'}
          </button>
        </div>
      </form>
    </div>
  );
}
