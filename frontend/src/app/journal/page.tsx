import Link from 'next/link';
import { Plus } from 'lucide-react';
import JournalCard from '@/components/JournalCard';
import { api } from '@/lib/api';
import type { JournalEntry } from '@/lib/types';

export default async function JournalPage() {
  let entries: JournalEntry[] = [];

  try {
    const response = await api.getJournalEntries();
    entries = response.entries;
  } catch (error) {
    console.error('Failed to fetch journal entries:', error);
  }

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
