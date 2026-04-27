import { useState } from 'react';
import AppLayout from '../components/AppLayout';
import { Calendar, ChevronRight, Apple, Flame, Droplets, Coffee } from 'lucide-react';

const DietPlanPage = () => {
  const [view, setView] = useState('today'); // today, week, month
  
  const dailyPlan = [
    { time: '08:00 AM', meal: 'Breakfast', name: 'Oatmeal with Berries & Nuts', calories: 350, icon: <Coffee className="text-yellow-400" /> },
    { time: '11:00 AM', meal: 'Snack', name: 'Greek Yogurt & Honey', calories: 150, icon: <Apple className="text-red-400" /> },
    { time: '01:30 PM', meal: 'Lunch', name: 'Grilled Chicken Salad with Quinoa', calories: 450, icon: <Flame className="text-orange-400" /> },
    { time: '05:00 PM', meal: 'Pre-Workout', name: 'Banana & Peanut Butter', calories: 200, icon: <Apple className="text-yellow-500" /> },
    { time: '08:00 PM', meal: 'Dinner', name: 'Baked Salmon with Asparagus', calories: 500, icon: <Droplets className="text-blue-400" /> },
  ];

  const renderContent = () => {
    if (view === 'today') {
      return (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Today's Meals</h3>
            <div className="text-right">
              <span className="text-sm text-slate-400">Total</span>
              <p className="text-primary-400 font-black text-xl">1650 / 2000 kcal</p>
            </div>
          </div>
          
          <div className="grid gap-4">
            {dailyPlan.map((item, i) => (
              <div key={i} className="glass-card-hover p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary-400 uppercase tracking-wider">{item.meal} • {item.time}</p>
                    <h4 className="text-lg font-bold text-slate-200 mt-1">{item.name}</h4>
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                  <span className="text-lg font-bold text-slate-300">{item.calories} kcal</span>
                  <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold rounded-lg transition-colors border border-slate-700">
                    Log Meal
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    } else if (view === 'week') {
      return (
        <div className="animate-fade-in">
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold text-white mb-6">Previous Week Overview</h3>
            <div className="space-y-4">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold">
                      {day.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-200">{day}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="text-slate-400 text-sm hidden sm:block">Avg. {1800 + (Math.random() * 200).toFixed(0)} kcal</span>
                    <button className="text-primary-400 hover:text-primary-300 flex items-center gap-1 text-sm font-bold">
                      View <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="animate-fade-in">
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold text-white mb-6">Last Month's Highlights</h3>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
                <p className="text-sm text-slate-400 mb-1">Total Calories</p>
                <h4 className="text-3xl font-black text-white">54,000 <span className="text-lg text-slate-500 font-normal">kcal</span></h4>
              </div>
              <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
                <p className="text-sm text-slate-400 mb-1">Most Logged Meal</p>
                <h4 className="text-xl font-bold text-white mt-2">Grilled Chicken Salad</h4>
                <p className="text-sm text-primary-400 mt-2">14 times</p>
              </div>
            </div>
            
            <div className="mt-8">
               <h4 className="font-bold text-slate-200 mb-4">Monthly History</h4>
               <div className="space-y-3">
                  {['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((week, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl">
                      <span className="font-medium text-slate-300">{week}</span>
                      <span className="text-emerald-400 text-sm font-bold">Goal Achieved</span>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">
            Diet Plan
          </h1>
          <p className="text-slate-400 text-lg">Fuel your body with the right nutrients.</p>
        </div>
        
        <div className="flex bg-slate-800 rounded-xl p-1 border border-slate-700">
          <button 
            onClick={() => setView('today')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'today' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Today
          </button>
          <button 
            onClick={() => setView('week')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'week' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Past Week
          </button>
          <button 
            onClick={() => setView('month')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${view === 'month' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Last Month
          </button>
        </div>
      </div>

      {renderContent()}
    </AppLayout>
  );
};

export default DietPlanPage;
