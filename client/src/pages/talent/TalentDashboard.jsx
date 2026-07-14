import { useEffect, useState } from 'react';
import TalentSidebar from '../../components/talent/TalentSidebar';
import AvailableTasksList from '../../components/talent/AvailableTasksList';
import MyTasksList from '../../components/talent/MyTasksList';
import { fetchAvailableTasks, fetchMyTasks } from '../../api/talent';
import { useAuth } from '../../context/AuthContext';

const TalentDashboard = () => {
  const { user } = useAuth();
  const [availableTasks, setAvailableTasks] = useState([]);
  const [myTasks, setMyTasks]               = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [availRes, mineRes] = await Promise.all([
        fetchAvailableTasks(),
        fetchMyTasks()
      ]);
      setAvailableTasks(availRes.data);
      setMyTasks(mineRes.data);
    } catch {
      setError('Failed to load dashboard data');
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

  // Calculate stats dynamically for the overview grid
  const available = availableTasks.length;
  const claimed   = myTasks.filter(t => t.status === 'Claimed').length;
  const submitted = myTasks.filter(t => t.status === 'Submitted').length;
  const completed = myTasks.filter(t => t.status === 'Approved').length;

  return (
    <div className="flex min-h-screen bg-bg-dark">
      <TalentSidebar />

      <main className="ml-[220px] flex-1 px-10 py-9" style={{ maxWidth: 'calc(100vw - 220px)' }}>
        {/* Header Section */}
        <div className="mb-8 flex items-center justify-between animate-fade-slide">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Here is your overview of active work, submissions, and newly available assignments.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-text-muted bg-bg-card border border-border px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 select-none font-medium">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
              Talent Account
            </span>
          </div>
        </div>

        {error && (
          <p className="text-[13px] mb-6 px-4 py-3 rounded-lg"
            style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </p>
        )}

        {/* Stats Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8 animate-fade-slide" style={{ animationDelay: '0.08s', animationFillMode: 'both' }}>
          {[
            { label: 'Available Tasks', value: available, color: 'text-[#60A5FA]', desc: 'Open to claim', border: 'hover:border-primary/40' },
            { label: 'Claimed (In Progress)', value: claimed, color: 'text-[#F59E0B]', desc: 'Assigned to you', border: 'hover:border-warning/40' },
            { label: 'Pending Review', value: submitted, color: 'text-[#818CF8]', desc: 'Submitted drafts', border: 'hover:border-info/40' },
            { label: 'Completed (Approved)', value: completed, color: 'text-[#34D399]', desc: 'Finalized tasks', border: 'hover:border-success/40' },
          ].map(({ label, value, color, desc, border }) => (
            <div key={label} className={`bg-bg-card border border-border rounded-xl px-5 py-4 flex flex-col gap-1.5 transition-all duration-300 hover:-translate-y-1 shadow-[0_8px_20px_rgba(0,0,0,0.3)] ${border} cursor-default`}>
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.8px]">{label}</span>
              <span className={`text-[28px] font-extrabold tracking-tight ${color}`}>{loading ? '...' : value}</span>
              <span className="text-[11px] text-text-faint">{desc}</span>
            </div>
          ))}
        </div>

        {/* Available Tasks Section */}
        <section className="mb-9 page-section animate-fade-slide" style={{ animationDelay: '0.15s', animationFillMode: 'both' }}>
          <div className="flex items-center gap-2.5 mb-4 border-b border-border pb-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[1.2px]"
              style={{ color: '#E5E2E1', fontFamily: 'Inter, sans-serif' }}>
              Available Tasks
            </h2>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(255,255,255,0.5)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}>
              {availableTasks.length}
            </span>
          </div>
          <AvailableTasksList tasks={availableTasks} onClaimed={handleRefresh} />
        </section>

        {/* My Tasks Section */}
        <section className="page-section animate-fade-slide" style={{ animationDelay: '0.22s', animationFillMode: 'both' }}>
          <div className="flex items-center gap-2.5 mb-4 border-b border-border pb-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[1.2px]"
              style={{ color: '#E5E2E1', fontFamily: 'Inter, sans-serif' }}>
              My Tasks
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
          <MyTasksList tasks={myTasks} onRefresh={handleRefresh} />
        </section>
      </main>
    </div>
  );
};

export default TalentDashboard;

