import { useEffect, useState } from 'react';
import TalentSidebar from '../../components/talent/TalentSidebar';
import AvailableTasksList from '../../components/talent/AvailableTasksList';
import { fetchAvailableTasks, fetchMyTasks } from '../../api/talent';
import { useAuth } from '../../context/AuthContext';

const CircularProgress = ({ percentage, color = '#34D399' }) => {
  const radius = 26;
  const stroke = 3.5;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <svg height={radius * 2} width={radius * 2} className="shrink-0">
      <circle
        stroke="rgba(255, 255, 255, 0.05)"
        fill="transparent"
        strokeWidth={stroke}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
      />
      <circle
        stroke={color}
        fill="transparent"
        strokeWidth={stroke}
        strokeDasharray={circumference + ' ' + circumference}
        style={{ strokeDashoffset }}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
        strokeLinecap="round"
        className="rotate-[-90deg] origin-center transition-all duration-300"
      />
    </svg>
  );
};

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
  const totalMyTasks = myTasks.length;
  const completionRate = totalMyTasks === 0 ? 0 : Math.round((completed / totalMyTasks) * 100);

  // Dynamic Level-Up loop logic (500 XP per level)
  const totalXP = completed * 100;
  const xpPerLevel = 500;
  const level = Math.floor(totalXP / xpPerLevel) + 1;
  const currentLevelXP = totalXP % xpPerLevel;
  const xpToNextLevel = xpPerLevel - currentLevelXP;
  const progressPercentage = (currentLevelXP / xpPerLevel) * 100;

  // Rank based on Level
  const rank = level === 1 ? 'Novice' : level === 2 ? 'Rising Star' : 'Elite Expert';
  const rankBadge = level === 1 ? '🌱' : level === 2 ? '⭐' : '🏆';

  return (
    <div className="flex min-h-screen bg-bg-dark">
      <TalentSidebar />

      <main className="ml-[220px] flex-1 px-10 py-9" style={{ maxWidth: 'calc(100vw - 220px)' }}>
        {/* Header Section */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/40 pb-6 animate-fade-slide">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-text-primary">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-text-muted">
              Here is your overview of active work, submissions, and newly available assignments.
            </p>
          </div>
          
          {/* Gamified Reward / Achievement Center */}
          <div className="flex items-center gap-4 bg-bg-card border border-border px-4 py-3 rounded-xl shadow-lg shrink-0">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-text-muted uppercase tracking-[0.5px]">
                <span>Level {level} - {rank}</span>
                <span className="text-[#3B82F6] ml-4">{totalXP} XP</span>
              </div>
              <div className="w-[160px] h-1.5 bg-white/5 rounded-full overflow-hidden mt-0.5">
                <div className="h-full bg-gradient-to-r from-[#3B82F6] to-[#60A5FA] rounded-full transition-all duration-500"
                     style={{ width: `${progressPercentage}%` }} />
              </div>
              <span className="text-[9px] text-text-faint">{xpToNextLevel} XP to Level {level + 1}</span>
            </div>
            <div className="text-[24px] filter drop-shadow-[0_0_8px_rgba(245,158,11,0.5)] select-none">
              {rankBadge}
            </div>
          </div>
        </div>

        {error && (
          <p className="text-[13px] mb-6 px-4 py-3 rounded-lg"
            style={{ color: '#F87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </p>
        )}

        {/* Stats Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8 animate-fade-slide" style={{ animationDelay: '0.08s', animationFillMode: 'both' }}>
          {[
            { label: 'Available Tasks', value: available, color: 'text-[#60A5FA]', desc: 'Open to claim', border: 'hover:border-primary/40' },
            { label: 'Claimed (In Progress)', value: claimed, color: 'text-[#F59E0B]', desc: 'Assigned to you', border: 'hover:border-warning/40' },
            { label: 'Pending Review', value: submitted, color: 'text-[#818CF8]', desc: 'Submitted drafts', border: 'hover:border-info/40' },
            { label: 'Completed (Approved)', value: completed, color: 'text-[#34D399]', desc: 'Finalized tasks', border: 'hover:border-success/40' },
            { label: 'Total Earned', value: `$${completed * 150}`, color: 'text-[#10C981]', desc: 'Estimated reward', border: 'hover:border-success/40' },
          ].map(({ label, value, color, desc, border }) => (
            <div key={label} className={`bg-bg-card border border-border rounded-xl px-4 py-3.5 flex items-center justify-between transition-all duration-300 hover:-translate-y-1 shadow-[0_8px_20px_rgba(0,0,0,0.3)] ${border} cursor-default`}>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.8px]">{label}</span>
                <span className={`text-[24px] font-extrabold tracking-tight ${color}`}>{loading ? '...' : value}</span>
                <span className="text-[10px] text-text-faint">{desc}</span>
              </div>
              {label === 'Completed (Approved)' && !loading && (
                <div className="flex items-center justify-center relative shrink-0">
                  <CircularProgress percentage={completionRate} color="#34D399" />
                  <span className="absolute text-[9px] font-extrabold text-text-primary" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {completionRate}%
                  </span>
                </div>
              )}
              {label === 'Total Earned' && !loading && (
                <div className="text-[20px] text-[#10C981]/80 select-none">
                  💰
                </div>
              )}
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
      </main>
    </div>
  );
};

export default TalentDashboard;

