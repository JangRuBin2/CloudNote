'use client';

import { useState } from 'react';
import { Check, Circle, Plus, Trash2 } from 'lucide-react';
import type { TodoItem } from '@/lib/types';
import { api } from '@/lib/api';
import { cn, getWeatherIcon, getPriorityColor } from '@/lib/utils';

interface TodoListProps {
  todos: TodoItem[];
  date: string;
}

export default function TodoList({ todos: initialTodos, date }: TodoListProps) {
  const [todos, setTodos] = useState(initialTodos);
  const [newTodo, setNewTodo] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const todo = await api.createTodo({
        title: newTodo,
        date,
        priority: 'medium',
        completed: false,
      });
      setTodos([...todos, todo]);
      setNewTodo('');
    } catch (error) {
      console.error('Failed to create todo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleTodo = async (id: string) => {
    try {
      await api.completeTodo(id);
      setTodos(
        todos.map((todo) =>
          todo.id === id ? { ...todo, completed: true, state: 'COMPLETED' } : todo
        )
      );
    } catch (error) {
      console.error('Failed to complete todo:', error);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await api.deleteTodo(id);
      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (error) {
      console.error('Failed to delete todo:', error);
    }
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const progress = todos.length > 0 ? (completedCount / todos.length) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-800">오늘의 할 일</h2>
        <span className="text-sm text-gray-500">
          {completedCount}/{todos.length} 완료
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <form onSubmit={handleAddTodo} className="mb-4 flex gap-2">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="새 할 일 추가..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !newTodo.trim()}
          className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </form>

      <ul className="space-y-2">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className={cn(
              'flex items-center gap-3 p-3 rounded-lg transition-all',
              todo.completed ? 'bg-gray-50' : 'hover:bg-gray-50'
            )}
          >
            <button
              onClick={() => !todo.completed && handleToggleTodo(todo.id)}
              className={cn(
                'flex-shrink-0',
                todo.completed
                  ? 'text-green-500'
                  : 'text-gray-400 hover:text-blue-500'
              )}
              disabled={todo.completed}
            >
              {todo.completed ? (
                <Check className="w-5 h-5" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
            </button>

            <span
              className={cn(
                'flex-1',
                todo.completed && 'line-through text-gray-400'
              )}
            >
              {todo.title}
            </span>

            {todo.weather_condition && (
              <span className="text-lg" title={`날씨 조건: ${todo.weather_condition}`}>
                {getWeatherIcon(todo.weather_condition)}
              </span>
            )}

            {todo.priority && (
              <span
                className={cn(
                  'text-xs px-2 py-1 rounded-full',
                  getPriorityColor(todo.priority)
                )}
              >
                {todo.priority === 'high' ? '높음' : todo.priority === 'medium' ? '중간' : '낮음'}
              </span>
            )}

            <button
              onClick={() => handleDeleteTodo(todo.id)}
              className="text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </li>
        ))}

        {todos.length === 0 && (
          <li className="text-center text-gray-500 py-8">
            아직 할 일이 없습니다. 위에서 추가해보세요!
          </li>
        )}
      </ul>
    </div>
  );
}
