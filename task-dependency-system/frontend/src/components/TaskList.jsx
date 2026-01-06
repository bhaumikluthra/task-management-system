import { useState } from 'react';

const STATUS_CONFIG = {
  pending: {
    dot: 'bg-slate-400',
    bg: 'bg-slate-50',
    label: 'Pending'
  },
  in_progress: {
    dot: 'bg-blue-500',
    bg: 'bg-blue-50',
    label: 'In Progress'
  },
  completed: {
    dot: 'bg-emerald-500',
    bg: 'bg-emerald-50',
    label: 'Completed'
  },
  blocked: {
    dot: 'bg-red-500',
    bg: 'bg-red-50',
    label: 'Blocked'
  },
};

export function TaskList({
  tasks,
  dependencies,
  onUpdateStatus,
  onDelete,
  onAddDependency,
  loading,
  selectedTaskId,
  onSelectTask
}) {
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [depForm, setDepForm] = useState({ taskId: null, dependsOn: '' });

  const getTaskDependencies = (taskId) => {
    return dependencies
      .filter(d => d.task === taskId)
      .map(d => tasks.find(t => t.id === d.depends_on))
      .filter(Boolean);
  };

  const getBlockedBy = (taskId) => {
    return dependencies
      .filter(d => d.depends_on === taskId)
      .map(d => tasks.find(t => t.id === d.task))
      .filter(Boolean);
  };

  const handleAddDependency = async (taskId) => {
    if (!depForm.dependsOn) return;
    await onAddDependency({ task: taskId, depends_on: parseInt(depForm.dependsOn) });
    setDepForm({ taskId: null, dependsOn: '' });
  };

  const getAvailableDeps = (taskId) => {
    const existingDeps = dependencies.filter(d => d.task === taskId).map(d => d.depends_on);
    return tasks.filter(t => t.id !== taskId && !existingDeps.includes(t.id));
  };

  if (tasks.length === 0) {
    return (
      <div className="card p-8 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
          <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-slate-500 text-sm">No tasks yet</p>
        <p className="text-slate-400 text-xs mt-1">Create your first task above</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {tasks.map(task => {
        const taskDeps = getTaskDependencies(task.id);
        const blockedBy = getBlockedBy(task.id);
        const isSelected = selectedTaskId === task.id;
        const config = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;

        return (
          <div
            key={task.id}
            onClick={() => onSelectTask(isSelected ? null : task.id)}
            className={`card p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${
              isSelected ? 'ring-2 ring-slate-900 ring-offset-2' : ''
            }`}
          >
            {/* Header */}
            <div className="flex items-start gap-3">
              <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${config.dot}`} />

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-slate-900 truncate">{task.name}</h3>

                  <select
                    value={task.status}
                    onChange={(e) => { e.stopPropagation(); onUpdateStatus(task.id, e.target.value); }}
                    onClick={(e) => e.stopPropagation()}
                    className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer ${config.bg} focus:ring-2 focus:ring-slate-200`}
                  >
                    {Object.entries(STATUS_CONFIG).map(([value, cfg]) => (
                      <option key={value} value={value}>{cfg.label}</option>
                    ))}
                  </select>
                </div>

                {task.description && (
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{task.description}</p>
                )}

                {/* Dependencies */}
                {(taskDeps.length > 0 || blockedBy.length > 0) && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {taskDeps.map(d => (
                      <span key={d.id} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                        </svg>
                        {d.name}
                      </span>
                    ))}
                    {blockedBy.map(d => (
                      <span key={d.id} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                        {d.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 mt-3 ml-5" onClick={(e) => e.stopPropagation()}>
              {depForm.taskId === task.id ? (
                <div className="flex gap-2 flex-1">
                  <select
                    value={depForm.dependsOn}
                    onChange={(e) => setDepForm({ ...depForm, dependsOn: e.target.value })}
                    className="input flex-1 text-sm py-1.5"
                  >
                    <option value="">Select dependency...</option>
                    {getAvailableDeps(task.id).map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAddDependency(task.id)}
                    disabled={!depForm.dependsOn || loading}
                    className="btn btn-primary btn-sm"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setDepForm({ taskId: null, dependsOn: '' })}
                    className="btn btn-secondary btn-sm"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setDepForm({ taskId: task.id, dependsOn: '' })}
                    className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    Link
                  </button>

                  <span className="text-slate-200">|</span>

                  {deleteConfirm === task.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-red-500">Delete?</span>
                      <button
                        onClick={() => { onDelete(task.id); setDeleteConfirm(null); }}
                        className="text-xs text-red-600 hover:text-red-700 font-medium"
                      >
                        Yes
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="text-xs text-slate-500 hover:text-slate-700"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(task.id)}
                      className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

