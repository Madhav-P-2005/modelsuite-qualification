import { useEffect, useState } from 'react';
import TalentSidebar from '../../components/talent/TalentSidebar';
import MyTasksList from '../../components/talent/MyTasksList';
import { fetchMyTasks } from '../../api/talent';

const MyTasksPage = () => {
  const [myTasks, setMyTasks] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchMyTasks();
      setMyTasks(res.data);
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  const handleRefresh = () => {
    loadData();
  };

  return (
    <div className="flex min-h-screen bg-bg-dark">
      <TalentSidebar />

      <main className="ml-[220px] flex-1 px-10 py-9" style={{ maxWidth: 'calc(100vw - 220px)' }}>
        {/* Header Section */}
        <div className="mb-8 border-b border-border/40 pb-6 animate-fade-slide">
          <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
            My Active Tasks
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Manage your claimed tasks, track progress visual timelines, and upload your submissions.
          </p>
        </div>

        {error && (
          <p className="text-[13px] mb-6 px-4 py-3 rounded-lg"
            style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </p>
        )}

        {/* My Tasks Section */}
        <section className="page-section animate-fade-slide" style={{ animationDelay: '0.08s', animationFillMode: 'both' }}>
          <div className="flex items-center gap-2.5 mb-6 border-b border-border pb-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[1.2px]"
              style={{ color: '#E5E2E1', fontFamily: 'Inter, sans-serif' }}>
              Claimed Work
            </h2>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.5)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}>
              {myTasks.length}
            </span>
          </div>
          {loading ? (
            <p className="text-sm text-text-muted">Loading your tasks...</p>
          ) : (
            <MyTasksList tasks={myTasks} onRefresh={handleRefresh} />
          )}
        </section>
      </main>
    </div>
  );
};

export default MyTasksPage;
