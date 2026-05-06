import { useState, useEffect } from "react";
import API from "./api";
import "./dashboard.css";

export default function Dashboard({ user }) {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get(`/dashboard/stats/${user.id}`);
        setStats(res.data);
      } catch (err) {
        console.error("Failed to fetch dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user.id]);

  const StatCard = ({ icon, title, value, color, trend }) => (
    <div className={`stat-card stat-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <h3>{title}</h3>
        <p className="stat-value">{value}</p>
        {trend && <span className="stat-trend">{trend}</span>}
      </div>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user.name}! 👋</h1>
        <p>Here's your task overview</p>
      </div>

      {loading ? (
        <div className="loading">Loading your dashboard...</div>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              icon="📊"
              title="Total Tasks"
              value={stats.total}
              color="blue"
            />
            <StatCard
              icon="✅"
              title="Completed"
              value={stats.completed}
              color="green"
            />
            <StatCard
              icon="⏳"
              title="Pending"
              value={stats.pending}
              color="yellow"
            />
            <StatCard
              icon="🔴"
              title="Overdue"
              value={stats.overdue}
              color="red"
            />
          </div>

          <div className="dashboard-insights">
            <div className="insight-card">
              <h3>📈 Progress</h3>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{
                    width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%`
                  }}
                ></div>
              </div>
              <p className="progress-text">
                {stats.total > 0 
                  ? `${Math.round((stats.completed / stats.total) * 100)}% complete`
                  : 'No tasks yet'}
              </p>
            </div>

            <div className="insight-card">
              <h3>💡 Quick Tips</h3>
              <ul className="tips-list">
                {user.role === "Admin" ? (
                  <>
                    <li>✓ Create projects in the Projects tab</li>
                    <li>✓ Assign tasks to team members</li>
                    <li>✓ Monitor team progress from this dashboard</li>
                  </>
                ) : (
                  <>
                    <li>✓ Check your assigned tasks regularly</li>
                    <li>✓ Update task status to keep everyone informed</li>
                    <li>✓ Meet your deadlines!</li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="role-info">
            <div className={`role-card role-${user.role.toLowerCase()}`}>
              <h3>Your Role: {user.role}</h3>
              {user.role === "Admin" ? (
                <div className="role-permissions">
                  <h4>Admin Permissions:</h4>
                  <ul>
                    <li>✓ Create and delete projects</li>
                    <li>✓ Add team members to projects</li>
                    <li>✓ Create and assign tasks</li>
                    <li>✓ View all project data</li>
                    <li>✓ Delete tasks</li>
                  </ul>
                </div>
              ) : (
                <div className="role-permissions">
                  <h4>Member Permissions:</h4>
                  <ul>
                    <li>✓ View assigned tasks</li>
                    <li>✓ Update task status</li>
                    <li>✓ View project details</li>
                    <li>✗ Cannot create projects</li>
                    <li>✗ Cannot delete tasks</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}