import Link from 'next/link';
import { Plus } from 'lucide-react';
import JournalCard from '@/components/JournalCard';
import type { JournalEntry } from '@/lib/types';

// Mock data for initial development
const mockEntries: JournalEntry[] = [
  {
    id: '1',
    date: '2026-01-21',
    state: 'PUBLISHED',
    weather: {
      date: '2026-01-21',
      temperature: 15.5,
      feels_like: 13.2,
      humidity: 65,
      condition: 'cloudy',
      description: '구름 많음',
      precipitation: 20,
      wind_speed: 5.2,
      icon: 'cloudy',
    },
    content:
      '오늘은 날씨가 흐렸지만 기분은 좋았다. 친구들과 카페에서 이야기를 나누며 즐거운 시간을 보냈다. 맛있는 커피와 함께 여유로운 오후를 즐겼다.',
    mood: 'happy',
    tags: ['친구', '카페', '여유'],
    created_at: '2026-01-21T10:00:00Z',
    updated_at: '2026-01-21T10:00:00Z',
  },
  {
    id: '2',
    date: '2026-01-20',
    state: 'PUBLISHED',
    weather: {
      date: '2026-01-20',
      temperature: 18.0,
      feels_like: 17.5,
      humidity: 55,
      condition: 'sunny',
      description: '맑음',
      precipitation: 0,
      wind_speed: 3.2,
      icon: 'sunny',
    },
    content:
      '화창한 날씨에 공원에서 산책을 했다. 따뜻한 햇살 아래 걷는 것이 정말 좋았다. 오랜만에 여유로운 시간을 가졌다.',
    mood: 'calm',
    tags: ['산책', '공원'],
    created_at: '2026-01-20T14:00:00Z',
    updated_at: '2026-01-20T14:00:00Z',
  },
  {
    id: '3',
    date: '2026-01-19',
    state: 'PUBLISHED',
    weather: {
      date: '2026-01-19',
      temperature: 8.0,
      feels_like: 5.2,
      humidity: 80,
      condition: 'rainy',
      description: '비',
      precipitation: 90,
      wind_speed: 7.5,
      icon: 'rainy',
    },
    content: '비가 많이 와서 집에서 책을 읽었다. 창밖의 빗소리를 들으며 독서하는 것도 나름 운치 있었다.',
    mood: 'calm',
    tags: ['독서', '비오는날'],
    created_at: '2026-01-19T16:00:00Z',
    updated_at: '2026-01-19T16:00:00Z',
  },
];

export default async function JournalPage() {
  // TODO: Replace with actual API call when backend is ready
  // const { entries } = await api.getJournalEntries();
  const entries = mockEntries;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">다이어리</h1>
        <Link
          href="/journal/new"
          className="flex items-center gap-2 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          새 글 작성
        </Link>
      </div>

      {entries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries.map((entry) => (
            <JournalCard key={entry.id} entry={entry} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">아직 작성된 일기가 없습니다.</p>
          <Link
            href="/journal/new"
            className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            첫 일기 작성하기
          </Link>
        </div>
      )}
    </main>
  );
}
