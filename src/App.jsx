import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LandingPage      from './pages/LandingPage';
import LoginPage        from './pages/LoginPage';
import SignupPage       from './pages/SignupPage';
import OnboardingPage   from './pages/OnboardingPage';
import DashboardPage    from './pages/DashboardPage';
import MentalWellnessPage from './pages/MentalWellnessPage';
import DietPlanPage     from './pages/DietPlanPage';
import WorkoutPlansPage from './pages/WorkoutPlansPage';
import AnalyticsPage    from './pages/AnalyticsPage';
import PlansPage        from './pages/PlansPage';
import ProfilePage      from './pages/ProfilePage';
import SettingsPage     from './pages/SettingsPage';
import AdminDashboard   from './pages/AdminDashboard';

const PrivateRoute = ({ element }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:'var(--color-surface-0)'}}>
      <div className="w-12 h-12 border-4 rounded-full border-indigo-600/30 border-t-indigo-500" style={{animation:'spin 1s linear infinite'}} />
    </div>
  );
  return user ? element : <Navigate to="/login" replace />;
};

function App() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:'var(--color-surface-0)'}}>
      <div className="w-12 h-12 border-4 rounded-full border-indigo-600/30 border-t-indigo-500" style={{animation:'spin 1s linear infinite'}} />
    </div>
  );

  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/"       element={<LandingPage />} />
        <Route path="/login"  element={!user ? <LoginPage />  : <Navigate to="/dashboard" replace />} />
        <Route path="/signup" element={!user ? <SignupPage /> : <Navigate to={user.height ? '/dashboard' : '/onboarding'} replace />} />

        {/* Protected */}
        <Route path="/onboarding"     element={<PrivateRoute element={<OnboardingPage />} />} />
        <Route path="/dashboard"      element={<PrivateRoute element={<DashboardPage />} />} />
        <Route path="/diet-plan"      element={<PrivateRoute element={<DietPlanPage />} />} />
        <Route path="/workout-plans"  element={<PrivateRoute element={<WorkoutPlansPage />} />} />
        <Route path="/mental-wellness"element={<PrivateRoute element={<MentalWellnessPage />} />} />
        <Route path="/analytics"      element={<PrivateRoute element={<AnalyticsPage />} />} />
        <Route path="/plans"          element={<PrivateRoute element={<PlansPage />} />} />
        <Route path="/profile"        element={<PrivateRoute element={<ProfilePage />} />} />
        <Route path="/settings"       element={<PrivateRoute element={<SettingsPage />} />} />
        <Route path="/admin"          element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
