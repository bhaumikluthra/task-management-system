import { useRef, useEffect, useState, useCallback } from 'react';

const STATUS_COLORS = {
  pending: '#94A3B8',
  in_progress: '#3B82F6',
  completed: '#10B981',
  blocked: '#EF4444',
};

const NODE_RADIUS = 28;
const LEVEL_HEIGHT = 100;
const NODE_SPACING = 90;

export function DependencyGraph({ tasks, dependencies, selectedTaskId, onSelectTask }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [nodePositions, setNodePositions] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const calculatePositions = useCallback(() => {
    if (tasks.length === 0) return {};

    const levels = {};
    const visited = new Set();
    const positions = {};

    const getLevel = (taskId, currentLevel = 0) => {
      if (visited.has(taskId)) return levels[taskId] || 0;
      visited.add(taskId);
      
      const deps = dependencies.filter(d => d.task === taskId);
      if (deps.length === 0) {
        levels[taskId] = currentLevel;
        return currentLevel;
      }

      let maxDepLevel = currentLevel;
      deps.forEach(dep => {
        const depLevel = getLevel(dep.depends_on, currentLevel);
        maxDepLevel = Math.max(maxDepLevel, depLevel + 1);
      });
      
      levels[taskId] = maxDepLevel;
      return maxDepLevel;
    };

    tasks.forEach(t => getLevel(t.id));

    const levelGroups = {};
    tasks.forEach(task => {
      const level = levels[task.id] || 0;
      if (!levelGroups[level]) levelGroups[level] = [];
      levelGroups[level].push(task);
    });

    Object.entries(levelGroups).forEach(([level, tasksInLevel]) => {
      const levelNum = parseInt(level);
      const totalWidth = (tasksInLevel.length - 1) * NODE_SPACING;
      const startX = -totalWidth / 2;
      
      tasksInLevel.forEach((task, index) => {
        positions[task.id] = {
          x: startX + index * NODE_SPACING,
          y: levelNum * LEVEL_HEIGHT,
          task,
        };
      });
    });

    return positions;
  }, [tasks, dependencies]);

  useEffect(() => {
    setNodePositions(calculatePositions());
  }, [calculatePositions]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    
    ctx.translate(width / 2 + offset.x, 60 + offset.y);
    ctx.scale(zoom, zoom);

    const highlightedDeps = new Set();
    if (selectedTaskId) {
      dependencies.forEach(d => {
        if (d.task === selectedTaskId) highlightedDeps.add(d.depends_on);
        if (d.depends_on === selectedTaskId) highlightedDeps.add(d.task);
      });
    }

    dependencies.forEach(dep => {
      const from = nodePositions[dep.depends_on];
      const to = nodePositions[dep.task];
      if (!from || !to) return;

      const isHighlighted = selectedTaskId &&
        (dep.task === selectedTaskId || dep.depends_on === selectedTaskId);

      const startY = from.y + NODE_RADIUS;
      const endY = to.y - NODE_RADIUS;
      const midY = (startY + endY) / 2;

      // Draw curved line
      ctx.beginPath();
      ctx.moveTo(from.x, startY);
      ctx.bezierCurveTo(from.x, midY, to.x, midY, to.x, endY);
      ctx.strokeStyle = isHighlighted ? '#0F172A' : '#E2E8F0';
      ctx.lineWidth = isHighlighted ? 2 : 1.5;
      ctx.stroke();

      // Arrow head
      const angle = Math.atan2(endY - midY, to.x - to.x) || Math.PI / 2;
      const arrowSize = 6;

      ctx.beginPath();
      ctx.moveTo(to.x, endY);
      ctx.lineTo(to.x - arrowSize, endY - arrowSize * 1.5);
      ctx.lineTo(to.x + arrowSize, endY - arrowSize * 1.5);
      ctx.closePath();
      ctx.fillStyle = isHighlighted ? '#0F172A' : '#E2E8F0';
      ctx.fill();
    });

    Object.values(nodePositions).forEach(({ x, y, task }) => {
      const isSelected = selectedTaskId === task.id;
      const isRelated = highlightedDeps.has(task.id);
      const baseColor = STATUS_COLORS[task.status] || '#94A3B8';

      // Shadow for depth
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.1)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;

      ctx.beginPath();
      ctx.arc(x, y, NODE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = baseColor;
      ctx.fill();
      ctx.restore();

      // Selection ring
      if (isSelected || isRelated) {
        ctx.beginPath();
        ctx.arc(x, y, NODE_RADIUS + 4, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? '#0F172A' : '#94A3B8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Text
      ctx.fillStyle = '#fff';
      ctx.font = '600 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const displayName = task.name.length > 7 ? task.name.slice(0, 6) + '…' : task.name;
      ctx.fillText(displayName, x, y);
    });

    ctx.restore();
  }, [nodePositions, dependencies, selectedTaskId, zoom, offset]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const resizeObserver = new ResizeObserver(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        draw();
      }
    });
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [draw]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left - canvas.width / 2 - offset.x) / zoom;
    const clickY = (e.clientY - rect.top - 60 - offset.y) / zoom;

    for (const [id, pos] of Object.entries(nodePositions)) {
      const dist = Math.sqrt((clickX - pos.x) ** 2 + (clickY - pos.y) ** 2);
      if (dist <= NODE_RADIUS) {
        onSelectTask(parseInt(id) === selectedTaskId ? null : parseInt(id));
        return;
      }
    }
  };

  const handleZoom = (delta) => {
    setZoom(z => Math.max(0.3, Math.min(2, z + delta)));
  };

  return (
    <div ref={containerRef} className="relative h-full w-full bg-slate-50 rounded-xl overflow-hidden">
      {/* Zoom Controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-slate-100 p-1">
        <button
          onClick={() => handleZoom(0.1)}
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
          title="Zoom in"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <span className="text-xs text-slate-400 w-12 text-center">{Math.round(zoom * 100)}%</span>
        <button
          onClick={() => handleZoom(-0.1)}
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
          title="Zoom out"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        <div className="w-px h-5 bg-slate-200 mx-1"></div>
        <button
          onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }}
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
          title="Reset view"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-wrap gap-x-4 gap-y-1 text-xs bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm border border-slate-100">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-400"></div>
          <span className="text-slate-500">Pending</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
          <span className="text-slate-500">In Progress</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
          <span className="text-slate-500">Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
          <span className="text-slate-500">Blocked</span>
        </div>
      </div>

      {/* Hint */}
      <div className="absolute top-3 left-3 z-10 text-xs text-slate-400">
        Click to select • Drag to pan
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-slate-400">
          <svg className="w-12 h-12 mb-2 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
          </svg>
          <p className="text-sm">No graph to display</p>
          <p className="text-xs mt-1">Add tasks and dependencies to visualize</p>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          onClick={handleClick}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="cursor-grab active:cursor-grabbing"
        />
      )}
    </div>
  );
}

