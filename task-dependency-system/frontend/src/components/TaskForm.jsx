import { useState } from 'react';

export function TaskForm({ onSubmit, loading }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const success = await onSubmit({ name: name.trim(), description });
    if (success) {
      setName('');
      setDescription('');
      setIsExpanded(false);
    }
  };

  return (
    <div className="card overflow-hidden">
      <form onSubmit={handleSubmit}>
        <div className="p-4">
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={() => setIsExpanded(true)}
              className="input flex-1"
              placeholder="Add a new task..."
              required
            />
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="btn btn-primary shrink-0"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Expandable description */}
        <div className={`overflow-hidden transition-all duration-200 ${isExpanded ? 'max-h-40' : 'max-h-0'}`}>
          <div className="px-4 pb-4">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input resize-none"
              placeholder="Add description (optional)"
              rows={2}
            />
          </div>
        </div>
      </form>
    </div>
  );
}

