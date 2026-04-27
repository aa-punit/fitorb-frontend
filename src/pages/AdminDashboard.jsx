import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Users, CheckSquare, Brain } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalUsers: 0, taskCompletionRate: 0, avgScore: 0 });
  const [usersList, setUsersList] = useState([]);
  
  const fetchData = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      if (!token) return;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const { data: statsData } = await axios.get('/api/admin/stats', config);
      setStats(statsData);
      
      const { data: usersData } = await axios.get('/api/admin/users', config);
      setUsersList(usersData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchData();
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const token = JSON.parse(localStorage.getItem('userInfo')).token;
        await axios.delete(`/api/admin/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 p-6 flex flex-col">
        <div className="text-2xl font-bold text-white mb-12 cursor-pointer" onClick={() => navigate('/dashboard')}>FitOrb Admin</div>
        <nav className="flex-1 space-y-2">
          <button className="w-full flex items-center px-4 py-3 bg-slate-800 text-white rounded-xl font-medium">Dashboard</button>
          <button className="w-full flex items-center px-4 py-3 hover:bg-slate-800 rounded-xl font-medium transition-colors">Manage Users</button>
          <button className="w-full flex items-center px-4 py-3 hover:bg-slate-800 rounded-xl font-medium transition-colors">System Logs</button>
        </nav>
        <button onClick={logout} className="mt-auto px-4 py-3 text-red-400 hover:bg-slate-800 rounded-xl font-medium text-left transition-colors">Logout</button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto h-screen">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Admin Overview</h1>
        
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-4 bg-blue-100 text-blue-600 rounded-xl"><Users size={24} /></div>
            <div>
              <p className="text-slate-500 font-medium">Total Users</p>
              <h3 className="text-2xl font-bold">{stats.totalUsers}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-4 bg-green-100 text-green-600 rounded-xl"><CheckSquare size={24} /></div>
            <div>
              <p className="text-slate-500 font-medium">Task Completion</p>
              <h3 className="text-2xl font-bold">{stats.taskCompletionRate}%</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="p-4 bg-purple-100 text-purple-600 rounded-xl"><Brain size={24} /></div>
            <div>
              <p className="text-slate-500 font-medium">Avg Mental Score</p>
              <h3 className="text-2xl font-bold">{stats.avgScore}</h3>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold">Manage Users</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="p-4 font-medium">Name</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">BMI Category</th>
                  <th className="p-4 font-medium">Goal</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {usersList.map(u => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-900">{u.name}</td>
                    <td className="p-4 text-slate-600">{u.email}</td>
                    <td className="p-4 text-slate-600">{u.category || 'N/A'}</td>
                    <td className="p-4 text-slate-600">{u.goal || 'N/A'}</td>
                    <td className="p-4">
                      <button onClick={() => deleteUser(u._id)} className="text-red-600 font-medium hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
                {usersList.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-slate-500">No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
