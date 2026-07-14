import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchSubmissionHistory } from '../api/submissions';
import Sidebar from '../components/admin/Sidebar';
import TalentSidebar from '../components/talent/TalentSidebar';

const REVIEW_STATUS_CLASS = {
  Pending:  'status-badge-Submitted',
  Approved: 'status-badge-Approved',
  Rejected: 'status-badge-Rejected',
};

const IconCalendar = () => (
  <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="14" height="14" rx="2"/>
    <path d="M7 2v4M13 2v4M3 9h14"/>
  </svg>
);

const IconDownload = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const SubmissionTimelinePage = () => {
  const { taskId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [taskTitle, setTaskTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const getHistory = async () => {
      try {
        const { data } = await fetchSubmissionHistory(taskId);
        setSubmissions(data);
        if (data.length > 0 && data[0].taskId) {
          setTaskTitle(data[0].taskId.title);
        }
      } catch (err) {
        setError('Failed to load submission history.');
      } finally {
        setLoading(false);
      }
    };
    getHistory();
  }, [taskId]);

  const handleBack = () => {
    if (user.role === 'Admin') {
      navigate('/admin/submissions');
    } else {
      navigate('/talent/dashboard');
    }
  };

  const fmtDate = (raw) => {
    if (!raw) return '';
    const d = new Date(raw);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex min-h-screen bg-bg-dark">
      {user?.role === 'Admin' ? <Sidebar /> : <TalentSidebar />}

      <main className={`${user?.role === 'Admin' ? 'ml-60' : 'ml-[220px]'} flex-1 px-10 py-9`} style={{ maxWidth: user?.role === 'Admin' ? 'calc(100vw - 240px)' : 'calc(100vw - 220px)' }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <button
              onClick={handleBack}
              className="text-text-muted hover:text-text-primary text-[13px] font-semibold flex items-center gap-1 bg-transparent border-none cursor-pointer mb-2 transition-colors"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
              Submission History
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Timeline history of drafts uploaded for: <span className="text-primary font-semibold">{taskTitle || 'This Task'}</span>
            </p>
          </div>
        </div>

        {error && (
          <p className="text-[13px] mb-6 px-4 py-3 rounded-lg"
            style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </p>
        )}

        {loading ? (
          <div className="text-center py-16 text-text-faint text-sm">Loading history...</div>
        ) : submissions.length === 0 ? (
          <div className="py-16 text-center text-text-faint text-[15px] bg-bg-card border border-dashed border-border rounded-xl">
            No submissions recorded yet for this task.
          </div>
        ) : (
          <div className="relative flex flex-col gap-6 pl-4">
            {/* Timeline Vertical line */}
            <div className="absolute left-[33px] top-4 bottom-4 w-[2px] bg-white/10 rounded-full"></div>

            {submissions.map((sub, index) => {
              const versionNum = submissions.length - index;
              return (
                <div key={sub._id} className="flex gap-5 relative table-row-animate">
                  {/* Timeline Badge/Node */}
                  <div className="w-[40px] h-[40px] rounded-full bg-bg-surface border border-white/15 flex items-center justify-center text-[12px] font-bold text-text-primary z-10 shrink-0 shadow-[0_0_12px_rgba(0,0,0,0.5)]">
                    v{versionNum}
                  </div>

                  {/* Card Content */}
                  <div className="flex-1 bg-bg-card border border-border rounded-xl p-5 hover:border-border-light hover:-translate-y-0.5 transition-all duration-200">
                    <div className="flex items-start justify-between gap-4 flex-wrap mb-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full avatar-talent flex items-center justify-center text-[12px] font-bold text-white shrink-0">
                          {sub.talentId?.name?.[0]?.toUpperCase() ?? '?'}
                        </div>
                        <div>
                          <p className="text-[14px] font-semibold text-text-primary">{sub.talentId?.name || 'Talent User'}</p>
                          <p className="text-[11.5px] text-text-muted flex items-center gap-1.5 mt-0.5">
                            <IconCalendar />
                            {fmtDate(sub.createdAt)}
                          </p>
                        </div>
                      </div>

                      <span className={`inline-block px-2.5 py-[3px] rounded-full text-[11px] font-semibold ${REVIEW_STATUS_CLASS[sub.reviewStatus] || 'status-badge-Submitted'}`}>
                        {sub.reviewStatus || 'Pending'}
                      </span>
                    </div>

                    {/* Notes */}
                    <div className="mb-4">
                      <p className="text-[11.5px] font-semibold uppercase tracking-[0.5px] text-text-muted mb-1.5">Submission Notes</p>
                      <p className="text-[13.5px] text-text-muted leading-relaxed whitespace-pre-line bg-bg-input px-4 py-3 rounded-lg border border-border">
                        {sub.notes || <span className="italic text-text-faint">No notes provided for this submission version.</span>}
                      </p>
                    </div>

                    {/* File Attachment */}
                    {sub.fileUrl && (
                      <div className="flex justify-start">
                        <a
                          href={sub.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20 hover:border-primary/45 rounded-lg text-[13px] font-semibold cursor-pointer transition-all duration-200"
                        >
                          <IconDownload />
                          Download Submission File
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default SubmissionTimelinePage;
