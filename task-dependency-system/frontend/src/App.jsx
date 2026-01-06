import { useState } from 'react';
import { useTaskManager } from './hooks/useTaskManager';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { DependencyGraph } from './components/DependencyGraph';

function App() {
  const {
    tasks,
    dependencies,
    loading,
    error,
    success,
    createTask,
    updateTask,
    deleteTask,
    createDependency,
    clearError,
    clearSuccess,
  } = useTaskManager();

  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [activeTab, setActiveTab] = useState('list');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
              Tasks
            </h1>
            <p className="text-sm text-slate-500 hidden sm:block">Manage dependencies visually</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="hidden sm:inline">{tasks.length} tasks</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
        </div>
      </header>

      {/* Toast Notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl shadow-lg animate-in slide-in-from-right flex items-center gap-3">
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="flex-1 text-sm">{error}</span>
            <button onClick={clearError} className="text-red-400 hover:text-red-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        {success && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 px-4 py-3 rounded-xl shadow-lg animate-in slide-in-from-right flex items-center gap-3">
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="flex-1 text-sm">{success}</span>
            <button onClick={clearSuccess} className="text-emerald-400 hover:text-emerald-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="fixed inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin"></div>
            <span className="text-sm text-slate-500">Loading...</span>
          </div>
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden sticky top-[73px] z-30 bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex">
            <button
              onClick={() => setActiveTab('list')}
              className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'list'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setActiveTab('graph')}
              className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'graph'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Graph View
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel */}
          <div className={`lg:col-span-2 space-y-6 ${activeTab === 'list' ? '' : 'hidden lg:block'}`}>
            <TaskForm onSubmit={createTask} loading={loading} />
            <TaskList
              tasks={tasks}
              dependencies={dependencies}
              onUpdateStatus={(id, status) => updateTask(id, { status })}
              onDelete={deleteTask}
              onAddDependency={createDependency}
              loading={loading}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
            />
          </div>

          {/* Right Panel - Graph */}
          <div className={`lg:col-span-3 ${activeTab === 'graph' ? '' : 'hidden lg:block'}`}>
            <div className="card p-4 sm:p-6 sticky top-[140px]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-medium text-slate-900">Dependency Graph</h2>
                <span className="text-xs text-slate-400">{dependencies.length} connections</span>
              </div>
              <div className="h-[calc(100vh-280px)] min-h-[400px] max-h-[600px]">
                <DependencyGraph
                  tasks={tasks}
                  dependencies={dependencies}
                  selectedTaskId={selectedTaskId}
                  onSelectTask={setSelectedTaskId}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

