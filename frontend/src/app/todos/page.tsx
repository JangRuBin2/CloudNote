import TodoList from '@/components/TodoList';
import type { TodoItem } from '@/lib/types';
import { formatDateISO } from '@/lib/utils';

// Mock data for initial development
const mockTodos: TodoItem[] = [
  {
    id: '1',
    title: '우산 챙기기',
    date: '2026-01-21',
    state: 'ACTIVE',
    weather_condition: 'rainy',
    priority: 'high',
    completed: false,
    created_at: '2026-01-21T08:00:00Z',
  },
  {
    id: '2',
    title: '운동하기',
    date: '2026-01-21',
    state: 'COMPLETED',
    priority: 'medium',
    completed: true,
    created_at: '2026-01-21T08:00:00Z',
  },
  {
    id: '3',
    title: '책 읽기',
    date: '2026-01-21',
    state: 'ACTIVE',
    priority: 'low',
    completed: false,
    created_at: '2026-01-21T08:00:00Z',
  },
  {
    id: '4',
    title: '장보기',
    date: '2026-01-21',
    state: 'ACTIVE',
    weather_condition: 'sunny',
    priority: 'medium',
    completed: false,
    created_at: '2026-01-21T08:00:00Z',
  },
  {
    id: '5',
    title: '프로젝트 회의',
    date: '2026-01-21',
    state: 'ACTIVE',
    priority: 'high',
    completed: false,
    created_at: '2026-01-21T08:00:00Z',
  },
];

export default async function TodosPage() {
  // TODO: Replace with actual API call when backend is ready
  // const { todos } = await api.getTodos();
  const todos = mockTodos;
  const today = formatDateISO(new Date());

  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-800">할 일 관리</h1>
          <p className="text-gray-500 mt-1">
            {completedCount}/{totalCount} 완료됨
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main todo list */}
        <div className="lg:col-span-2">
          <TodoList todos={todos} date={today} />
        </div>

        {/* Summary sidebar */}
        <div className="space-y-6">
          {/* Priority breakdown */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">우선순위별 현황</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                  높음
                </span>
                <span className="font-semibold">
                  {todos.filter((t) => t.priority === 'high' && !t.completed).length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                  중간
                </span>
                <span className="font-semibold">
                  {todos.filter((t) => t.priority === 'medium' && !t.completed).length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  낮음
                </span>
                <span className="font-semibold">
                  {todos.filter((t) => t.priority === 'low' && !t.completed).length}
                </span>
              </div>
            </div>
          </div>

          {/* Weather-based todos */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">날씨 조건 할 일</h3>
            <div className="space-y-2">
              {todos
                .filter((t) => t.weather_condition && !t.completed)
                .map((todo) => (
                  <div
                    key={todo.id}
                    className="flex items-center gap-2 text-sm text-gray-600"
                  >
                    <span>
                      {todo.weather_condition === 'rainy'
                        ? '🌧️'
                        : todo.weather_condition === 'sunny'
                          ? '☀️'
                          : todo.weather_condition === 'cloudy'
                            ? '☁️'
                            : '❄️'}
                    </span>
                    <span>{todo.title}</span>
                  </div>
                ))}
              {todos.filter((t) => t.weather_condition && !t.completed).length === 0 && (
                <p className="text-sm text-gray-500">날씨 조건 할 일이 없습니다.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
