
import React, { useState, useEffect, useCallback } from 'react';
import { Todo, Priority, AISuggestion } from './types';
import TodoItem from './components/TodoItem';
import TodoStats from './components/TodoStats';
import { getSmartSuggestions } from './services/geminiService';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('zen_todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestion | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  useEffect(() => {
    localStorage.setItem('zen_todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      priority,
      createdAt: Date.now(),
    };

    setTodos(prev => [newTodo, ...prev]);
    setInputValue('');
  };

  const toggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleSmartSuggestions = async () => {
    setIsAiLoading(true);
    const result = await getSmartSuggestions(todos);
    setAiSuggestion(result);
    setIsAiLoading(false);
  };

  const filteredTodos = todos.filter(t => {
    if (filter === 'ACTIVE') return !t.completed;
    if (filter === 'COMPLETED') return t.completed;
    return true;
  });

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-3xl">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">ZenDone</h1>
            <p className="text-gray-500 font-medium">Simplify your workflow with AI-powered tasks.</p>
          </div>
          <button
            onClick={handleSmartSuggestions}
            disabled={isAiLoading}
            className={`flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-full font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all ${isAiLoading ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-1'}`}
          >
            {isAiLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            )}
            AI Smart Insights
          </button>
        </header>

        {aiSuggestion && (
          <div className="mb-8 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="p-1.5 bg-indigo-100 rounded-lg">
                <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </span>
              <h2 className="font-bold text-indigo-900">AI Personal Assistant</h2>
            </div>
            <p className="text-indigo-800 leading-relaxed italic mb-4">"{aiSuggestion.analysis}"</p>
            <div className="flex flex-wrap gap-2">
              {aiSuggestion.suggestedTasks.map((task, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputValue(task);
                    setPriority(Priority.MEDIUM);
                  }}
                  className="text-xs font-semibold px-3 py-1.5 bg-white border border-indigo-200 text-indigo-700 rounded-full hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                >
                  + Add: {task}
                </button>
              ))}
            </div>
          </div>
        )}

        <TodoStats todos={todos} />

        <div className="bg-white p-6 rounded-2xl border shadow-sm mb-8">
          <form onSubmit={addTodo} className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="What needs to be done?"
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-lg"
              />
              <div className="flex gap-2">
                {(Object.keys(Priority) as Array<keyof typeof Priority>).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(Priority[p])}
                    className={`px-4 py-3 rounded-xl font-bold transition-all border ${
                      priority === Priority[p]
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-gray-400 border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {p[0]}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all"
              >
                Add
              </button>
            </div>
          </form>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">Your Tasks</h3>
          <div className="flex bg-gray-100 p-1 rounded-lg">
            {(['ALL', 'ACTIVE', 'COMPLETED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  filter === f ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          {filteredTodos.length > 0 ? (
            filteredTodos.map(todo => (
              <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
            ))
          ) : (
            <div className="py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-2xl">
              <p className="text-lg font-medium">No tasks found in this category.</p>
              <p className="text-sm">Start your day by adding something productive!</p>
            </div>
          )}
        </div>
      </div>
      <footer className="mt-12 text-gray-400 text-sm pb-8 font-medium">
        ZenDone &copy; {new Date().getFullYear()} • Productivity Reimagined
      </footer>
    </div>
  );
};

export default App;
