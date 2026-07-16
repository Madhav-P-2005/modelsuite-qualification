import { useState } from 'react';
import { Link } from 'react-router-dom';
import SubmitTaskModal from './SubmitTaskModal';


/* ── Calendar icon ── */
const IconCalendar = () => (
  <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="14" height="14" rx="2"/>
    <path d="M7 2v4M13 2v4M3 9h14"/>
  </svg>
);

/* ── Upload icon ── */
const IconUpload = () => (
  <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 14V4M6 8l4-4 4 4"/>
    <path d="M3 17h14"/>
  </svg>
);

const fmtDate = (raw) => {
  if (!raw) return null;
  try {
    const d = new Date(raw);
    if (isNaN(d)) return raw;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch { return raw; }
};

const MyTasksList = ({ tasks, onRefresh }) => {
  const [submitTarget, setSubmitTarget] = useState(null);

  if (!tasks || tasks.length === 0) {
    return (
      <div className="py-12 px-6 text-center rounded-xl"
        style={{
          background: 'rgba(255,255,255,0.015)',
          border: '1px dashed rgba(255,255,255,0.1)',
          color: 'rgba(255,255,255,0.3)',
          fontSize: '13px',
          fontFamily: 'Inter, sans-serif',
        }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"
          style={{ margin: '0 auto 10px', opacity: 0.3 }} strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3"/>
          <path d="M9 12l2 2 4-4"/>
        </svg>
        You haven&apos;t claimed any tasks yet. Go grab one above!
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        {tasks.map((task, i) => (
          <div key={task._id}
            className="task-card table-row-animate"
            style={{ 
              animationDelay: `${i * 0.06}s`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: '16px'
            }}>

            {/* Top row: Task info and actions */}
            <div className="flex justify-between items-start gap-4">
              {/* Task info */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate mb-0.5"
                  style={{ fontSize: '13.5px', color: '#E5E2E1', fontFamily: 'Inter, sans-serif' }}>
                  {task.title || 'Untitled Task'}
                </p>
                {fmtDate(task.dueDate) && (
                  <p className="flex items-center gap-1.5 text-[11.5px]" style={{ color: '#4B5563' }}>
                    <IconCalendar />
                    Due {fmtDate(task.dueDate)}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {task.status !== 'Open' && (
                  <Link
                    to={`/tasks/${task._id}/timeline`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer border transition-all no-underline"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      color: 'rgba(255,255,255,0.7)',
                      borderColor: 'rgba(255,255,255,0.1)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                      e.currentTarget.style.color = '#FFFFFF';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                      e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                    }}
                  >
                    History ↗
                  </Link>
                )}

                {(task.status === 'Claimed' || task.status === 'Submitted') && (
                  <button
                    onClick={() => setSubmitTarget(task)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer border transition-all"
                    style={{
                      background: 'rgba(59,130,246,0.08)',
                      color: '#60A5FA',
                      borderColor: 'rgba(59,130,246,0.25)',
                      fontFamily: 'Inter, sans-serif',
                      transition: 'background 0.15s, border-color 0.15s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(59,130,246,0.16)';
                      e.currentTarget.style.borderColor = 'rgba(59,130,246,0.4)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(59,130,246,0.08)';
                      e.currentTarget.style.borderColor = 'rgba(59,130,246,0.25)';
                    }}>
                    <IconUpload />
                    {task.status === 'Submitted' ? 'Re-submit' : 'Submit'}
                  </button>
                )}
              </div>
            </div>

            {/* Middle row: Progress Tracking visual timeline */}
            <div className="mt-2 py-3 px-4 rounded-xl bg-white/[0.015] border border-white/[0.04] flex items-center justify-between relative overflow-hidden">
              {/* Connection Line Wrapper */}
              <div className="absolute top-[27px] h-[2px] z-0" style={{ left: '16.7%', right: '16.7%' }}>
                {/* Background line */}
                <div className="w-full h-full bg-white/5" />
                {/* Filled line */}
                <div className="absolute top-0 left-0 h-full transition-all duration-500"
                     style={{
                       width: task.status === 'Claimed' ? '0%' : task.status === 'Submitted' ? '50%' : '100%',
                       background: task.status === 'Rejected' ? '#EF4444' : '#10B981',
                       opacity: 0.4
                     }} 
                />
              </div>

              {/* Step 1: Accepted */}
              <div className="flex flex-col items-center gap-1.5 z-10 flex-1">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${
                  task.status === 'Claimed'
                    ? 'bg-[#F59E0B]/20 border-2 border-[#F59E0B] text-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                    : 'bg-[#10B981]/25 border border-[#10B981]/50 text-[#10B981]'
                }`}>
                  {task.status === 'Claimed' ? '●' : '✓'}
                </div>
                <span className={`text-[10px] font-semibold tracking-wide uppercase ${
                  task.status === 'Claimed' ? 'text-[#F59E0B]' : 'text-[#10B981]/70'
                }`}>Accepted</span>
              </div>

              {/* Step 2: Under Review */}
              <div className="flex flex-col items-center gap-1.5 z-10 flex-1">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${
                  task.status === 'Claimed'
                    ? 'bg-white/5 border border-white/10 text-white/20'
                    : task.status === 'Submitted'
                    ? 'bg-[#3B82F6]/20 border-2 border-[#3B82F6] text-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.4)]'
                    : 'bg-[#10B981]/25 border border-[#10B981]/50 text-[#10B981]'
                }`}>
                  {task.status === 'Claimed' ? '2' : task.status === 'Submitted' ? '●' : '✓'}
                </div>
                <span className={`text-[10px] font-semibold tracking-wide uppercase ${
                  task.status === 'Claimed' ? 'text-white/20' : task.status === 'Submitted' ? 'text-[#3B82F6]' : 'text-[#10B981]/70'
                }`}>Under Review</span>
              </div>

              {/* Step 3: Completed */}
              <div className="flex flex-col items-center gap-1.5 z-10 flex-1">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 ${
                  task.status === 'Approved'
                    ? 'bg-[#10B981]/20 border-2 border-[#10B981] text-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                    : task.status === 'Rejected'
                    ? 'bg-[#EF4444]/20 border-2 border-[#EF4444] text-[#EF4444] shadow-[0_0_8px_rgba(239,68,68,0.4)]'
                    : 'bg-white/5 border border-white/10 text-white/20'
                }`}>
                  {task.status === 'Approved' ? '✓' : task.status === 'Rejected' ? '✗' : '3'}
                </div>
                <span className={`text-[10px] font-semibold tracking-wide uppercase ${
                  task.status === 'Approved'
                    ? 'text-[#10B981]'
                    : task.status === 'Rejected'
                    ? 'text-[#EF4444]'
                    : 'text-white/20'
                }`}>
                  {task.status === 'Rejected' ? 'Rejected' : 'Completed'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {submitTarget && (
        <SubmitTaskModal
          task={submitTarget}
          onClose={() => setSubmitTarget(null)}
          onSubmitted={() => { setSubmitTarget(null); if (onRefresh) onRefresh(); }}
        />
      )}
    </>
  );
};

export default MyTasksList;
