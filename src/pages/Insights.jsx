import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import HistoryChart from '../components/HistoryChart';

export default function Insights() {
    const { user } = useAuth();
    const [logs, setLogs] = useState([]);
    const [timeRange, setTimeRange] = useState('week'); // 'week', 'month', 'all'

    // Fetch all logs once
    useEffect(() => {
        if (!user) return;
        const fetchHistory = async () => {
            const { data } = await supabase
                .from('activity_logs')
                .select('log_date, points_earned')
                .order('log_date');

            if (data) setLogs(data);
        };
        fetchHistory();
    }, [user]);

    // Aggregate Data based on Filter
    const chartData = useMemo(() => {
        if (logs.length === 0) return [];

        const now = new Date();
        let startDate = new Date();

        if (timeRange === 'week') {
            startDate.setDate(now.getDate() - 7);
        } else if (timeRange === 'month') {
            startDate.setDate(now.getDate() - 30);
        } else {
            startDate = new Date(0); // All time
        }

        // Filter logs
        const filtered = logs.filter(l => new Date(l.log_date) >= startDate);

        // Group by Date
        const grouped = filtered.reduce((acc, log) => {
            const date = log.log_date;
            acc[date] = (acc[date] || 0) + log.points_earned;
            return acc;
        }, {});

        // Create array with 0-fill for missing days if 'week' or 'month'
        const result = [];
        const daysToFill = timeRange === 'week' ? 7 : (timeRange === 'month' ? 30 : 0);

        if (daysToFill > 0) {
            for (let i = daysToFill - 1; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dateStr = d.toISOString().split('T')[0];
                result.push({
                    date: new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
                    points: grouped[dateStr] || 0,
                    fullDate: dateStr
                });
            }
        } else {
            // For 'All', just use available data sorted
            const sortedDates = Object.keys(grouped).sort();
            sortedDates.forEach(dateStr => {
                result.push({
                    date: new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
                    points: grouped[dateStr],
                    fullDate: dateStr
                });
            });
        }

        return result;
    }, [logs, timeRange]);

    // Calculate Stats
    const stats = useMemo(() => {
        if (chartData.length === 0) return { total: 0, avg: 0 };
        const total = chartData.reduce((sum, d) => sum + d.points, 0);
        const avg = Math.round(total / chartData.length);
        return { total, avg };
    }, [chartData]);

    return (
        <div className="page-container">
            <header className="mb-4">
                <h1>Insights</h1>
                <p className="text-muted">Your progress over time.</p>
            </header>

            {/* Filter Controls */}
            <div className="filter-container flex-between" style={{ background: 'var(--surface-color)', padding: '4px', borderRadius: '12px', marginBottom: '24px' }}>
                {['week', 'month', 'all'].map(range => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        style={{
                            flex: 1,
                            padding: '8px',
                            borderRadius: '8px',
                            fontSize: '0.85rem',
                            background: timeRange === range ? 'var(--primary-color)' : 'transparent',
                            color: timeRange === range ? '#000' : 'var(--text-secondary)',
                            fontWeight: timeRange === range ? 600 : 400,
                            textTransform: 'capitalize'
                        }}
                    >
                        {range === 'all' ? 'All Time' : (range === 'week' ? '7 Days' : '30 Days')}
                    </button>
                ))}
            </div>

            {/* Stats Cards */}
            <div className="flex-between mb-4" style={{ gap: '12px' }}>
                <div className="card" style={{ flex: 1, textAlign: 'center', padding: '16px' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>
                        {stats.total}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>Total Points</div>
                </div>
                <div className="card" style={{ flex: 1, textAlign: 'center', padding: '16px' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {stats.avg}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>Daily Avg</div>
                </div>
            </div>

            {/* Main Chart */}
            <div className="card" style={{ padding: '24px 12px 12px 0' }}>
                <HistoryChart data={chartData} />
            </div>
        </div>
    );
}
