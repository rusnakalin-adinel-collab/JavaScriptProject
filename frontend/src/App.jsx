import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Award, LogOut, ChevronRight, MessageSquare } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [grades, setGrades] = useState([]);
  const [activeSubject, setActiveSubject] = useState('math');
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');

  const subjects = [
    { id: 'math', name: 'Математика' },
    { id: 'phys', name: 'Фізика' },
    { id: 'hist', name: 'Історія' }
  ];

  const fetchData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/dashboard');
      setGrades(res.data.grades);
    } catch (err) { console.error("Помилка завантаження"); }
  };

  const handleUpdate = async (id, field, value) => {
    try {
      await axios.post('http://localhost:5000/api/update-data', {
        id, field, value,
        role: user.role,
        userSubject: user.subject
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Помилка оновлення");
    }
  };

  const handleAddStudent = async (e) => {
  e.preventDefault();
  try {
    await axios.post('http://localhost:5000/api/add-student', {
      student_name: newStudentName,
      role: user.role
    });
    setNewStudentName('');
    setShowAddModal(false);
    fetchData();
  } catch (err) {
    alert(err.response?.data?.message || "Помилка при додаванні");
  }
  };
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/login', loginData);
      if (res.data.success) {
        setUser(res.data.user);
        setIsLoggedIn(true);
        fetchData();
      }
    } catch (err) { alert("Помилка входу"); }
  };

  const calculateAvg = (row, subId) => {
    const sum = [1,2,3,4,5].reduce((acc, t) => acc + (parseInt(row[`${subId}_${t}`]) || 0), 0);
    return (sum / 5).toFixed(1);
  };

  if (!isLoggedIn) return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6 text-slate-300">
      <div className="bg-[#1E293B] p-10 rounded-[2.5rem] border border-slate-800 w-full max-w-md shadow-2xl">
        <h2 className="text-3xl font-black text-white mb-8 text-center uppercase tracking-tighter">Success Track</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="text" placeholder="Логін" className="w-full p-4 rounded-2xl bg-[#0F172A] border border-slate-700 outline-none focus:border-indigo-500 transition-all text-white" onChange={e => setLoginData({...loginData, username: e.target.value})} />
          <input type="password" placeholder="Пароль" className="w-full p-4 rounded-2xl bg-[#0F172A] border border-slate-700 outline-none focus:border-indigo-500 transition-all text-white" onChange={e => setLoginData({...loginData, password: e.target.value})} />
          <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-2xl font-black transition-all">УВІЙТИ</button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full bg-[#0F172A] text-slate-300 font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-[#1E293B] border-r border-slate-800 flex flex-col flex-shrink-0">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-600/20 text-xl uppercase">S</div>
            <span className="text-2xl font-black text-white tracking-tighter">Success</span>
          </div>
          <nav className="space-y-2">
            {subjects.map(s => (
              <button key={s.id} onClick={() => setActiveSubject(s.id)}
                className={`w-full flex items-center justify-between p-4 rounded-2xl font-bold transition-all ${activeSubject === s.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'hover:bg-slate-800 text-slate-400'}`}>
                <div className="flex items-center gap-3"><BookOpen size={18} /> {s.name}</div>
                {activeSubject === s.id && <ChevronRight size={16} />}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0 uppercase">{user.username[0]}</div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-indigo-400 uppercase leading-none">{user.role}</p>
                <p className="text-xs font-bold text-white truncate">{user.username}</p>
              </div>
            </div>
            <button onClick={() => window.location.reload()} className="text-slate-500 hover:text-white shrink-0 transition-colors"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto p-8 space-y-8">
        <header>
          <h1 className="text-4xl font-black text-white tracking-tight capitalize">Привіт, {user.username}!</h1>
          <p className="text-slate-500 font-medium italic">Роль: {user.role === 'curator' ? 'Куратор групи' : `Вчитель (${user.subject})`}</p>
        </header>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Школи" value="1" color="text-orange-500" />
          <StatCard title="Учні" value={grades.length} color="text-blue-500" />
          <StatCard title="Предмети" value={subjects.length} color="text-purple-500" />
          <StatCard title="Avg Score" value={(grades.reduce((a, b) => a + parseFloat(calculateAvg(b, activeSubject)), 0) / (grades.length || 1)).toFixed(1)} color="text-yellow-500" />
        </div>

        {/* TABLE */}
        <div className="bg-[#1E293B] rounded-[2.5rem] border border-slate-800 p-8 shadow-xl">
          <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tighter">Електронний журнал: {subjects.find(s => s.id === activeSubject).name}</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
                  <th className="pb-4 text-left">Студент</th>
                  {[1,2,3,4,5].map(t => <th key={t} className="pb-4 text-center">T{t}</th>)}
                  <th className="pb-4 text-right">AVG</th>
                  <th className="pb-4 text-right px-4">Коментар куратора</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {grades.map(row => (
                  <tr key={row.id} className="group hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 font-bold text-slate-300">{row.student_name}</td>
                    {[1,2,3,4,5].map(t => {
                      const fieldName = `${activeSubject}_${t}`;
                      const isEditable = user.role === 'teacher' && user.subject === activeSubject;
                      return (
                        <td key={t} className="py-4 text-center">
                          {isEditable ? (
                            <input 
                              type="number" 
                              defaultValue={row[fieldName]} 
                              onBlur={(e) => handleUpdate(row.id, fieldName, e.target.value)}
                              className="w-12 bg-slate-900 border border-slate-700 rounded-lg text-center font-black text-indigo-400 focus:border-indigo-500 outline-none"
                            />
                          ) : (
                            <span className="font-black text-slate-500">{row[fieldName] || '-'}</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="py-4 text-right font-black text-indigo-400 text-lg">{calculateAvg(row, activeSubject)}</td>
                    
                    {/* CURATOR COMMENT COLUMN */}
                    <td className="py-4 text-right px-4">
                      {user.role === 'curator' ? (
                        <div className="flex items-center gap-2 justify-end">
                          <input 
                            type="text" 
                            defaultValue={row.comment} 
                            onBlur={(e) => handleUpdate(row.id, 'comment', e.target.value)}
                            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1 text-xs text-slate-300 w-48 focus:border-indigo-500 outline-none"
                            placeholder="Додати замітку..."
                          />
                        </div>
                      ) : (
                        <span className="text-[10px] italic text-slate-600">{row.comment || '—'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
         {/* Блок додавання учня */}
{user.role === 'curator' && (
  <div className="mb-6 flex justify-end">
    {!showAddModal ? (
      <button 
        onClick={() => setShowAddModal(true)}
        className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl font-black transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2"
      >
        + ДОДАТИ УЧНЯ
      </button>
    ) : (
      <form onSubmit={handleAddStudent} className="flex gap-2 w-full max-w-md bg-slate-800 p-2 rounded-2xl border border-slate-700">
        <input 
          type="text" 
          value={newStudentName}
          onChange={(e) => setNewStudentName(e.target.value)}
          placeholder="Прізвище та ім'я учня..."
          className="flex-1 bg-transparent border-none outline-none px-4 text-white font-bold"
          autoFocus
        />
        <button type="submit" className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-xl text-xs font-black uppercase">Зберегти</button>
        <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-700 text-slate-300 px-4 py-2 rounded-xl text-xs font-black uppercase">Скасувати</button>
      </form>
    )}
  </div>
)}
        {/* BOTTOM ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-[#1E293B] rounded-[2.5rem] border border-slate-800 p-8 h-[450px] shadow-xl">
               <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tighter">Аналітика успішності</h3>
               <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={grades.map(g => ({ name: g.student_name.split(' ')[0], score: parseFloat(calculateAvg(g, activeSubject)) }))} margin={{ bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} interval={0} dy={10} />
                      <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} domain={[0, 12]} />
                      <Tooltip cursor={{fill: '#2d3748'}} contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '16px'}} />
                      <Bar dataKey="score" radius={[6, 6, 0, 0]} barSize={40}>
                        {grades.map((e, i) => <Cell key={i} fill={parseFloat(calculateAvg(e, activeSubject)) > 10 ? '#10b981' : '#6366f1'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/*TOP STUDENTS */}
<div className="bg-[#1E293B] rounded-[2.5rem] border border-slate-800 p-8 shadow-xl flex flex-col h-full">
  <div className="flex items-center gap-3 mb-8">
    <div className="p-2 bg-yellow-500/10 rounded-lg">
      <Award className="text-yellow-500" size={24} />
    </div>
    <h3 className="text-xl font-black text-white uppercase tracking-tighter">
      Top Students
    </h3>
  </div>
  <div className="space-y-1">
    {grades
      .map(g => ({ ...g, avg: parseFloat(calculateAvg(g, activeSubject)) }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 3)
      .map((student, idx) => (
        <div key={idx} className="flex items-center justify-between py-5 border-b border-slate-800/50 last:border-0 group">
          <div className="flex items-center gap-4">
            {/*індикатор місця */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm
              ${idx === 0 ? 'bg-yellow-500 text-slate-900 shadow-lg shadow-yellow-500/20' :
                idx === 1 ? 'bg-slate-400 text-slate-900' : 'bg-orange-400 text-slate-900'}`}>
              {idx + 1}
            </div>
            <div>
              <p className="text-base font-bold text-slate-200 group-hover:text-white transition-colors">
                {student.student_name}
              </p>
              <p className="text-[20px] font-black text-slate-500 uppercase tracking-widest">
                {student.avg}
              </p>
            </div>
          </div>
        </div>
  ))}
</div>
  <button className="mt-auto pt-6 text-[11px] font-black text-slate-500 hover:text-indigo-400 transition-colors uppercase tracking-[0.2em] text-center w-full">
    View All Rankings
  </button>
</div>
</div>
      </main>
    </div>
  );
}

const StatCard = ({ title, value, color }) => (
  <div className="bg-[#1E293B] p-6 rounded-[2.5rem] border border-slate-800 shadow-xl">
    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{title}</p>
    <p className={`text-4xl font-black tracking-tighter ${color}`}>{value}</p>
  </div>
);

export default App;