
import React, { useState, useEffect, useMemo } from 'react';
import { TenseMission, UserProgress, UserRole, StudentRecord } from './types';
import { TENSES, fillMission } from './constants';
import { QuizEngine } from './components/QuizEngine';
import { Button } from './components/Button';
import { generateQuestionsForTense } from './services/geminiService';

const LoginPage: React.FC<{ 
  onLogin: (username: string, password: string, remember: boolean, role: UserRole) => { success: boolean, message?: string } 
}> = ({ onLogin }) => {
  const [role, setRole] = useState<UserRole>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    const remembered = localStorage.getItem('tense_mission_remembered');
    if (remembered) {
      const { u, p, r } = JSON.parse(remembered);
      setUsername(u);
      setPassword(p);
      setRole(r || 'student');
      setRemember(true);
      onLogin(u, p, true, r || 'student');
    }
  }, []);

  const validateFormats = (u: string, p: string, r: UserRole) => {
    const studentIdRegex = /^\d{5,10}$/;
    const citizenIdRegex = /^\d{13}$/;
    const birthdayRegex = /^\d{8}$/;

    if (r === 'student' && !studentIdRegex.test(u)) return "รหัสนักเรียนต้องเป็นตัวเลข 5-10 หลัก";
    if (r === 'teacher' && !citizenIdRegex.test(u)) return "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก";
    if (!birthdayRegex.test(p)) return "วันเกิดต้องเป็นตัวเลข 8 หลัก (DDMMYYYY)";
    return null;
  };

  const handleUsernameChange = (val: string) => {
    const onlyNums = val.replace(/\D/g, '');
    setUsername(onlyNums);
    setError('');
    const users = JSON.parse(localStorage.getItem('tense_mission_user_registry') || '{}');
    setIsNewUser(!users[onlyNums]);
  };

  const handlePasswordChange = (val: string) => {
    const onlyNums = val.replace(/\D/g, '');
    if (onlyNums.length <= 8) {
      setPassword(onlyNums);
      setError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formatError = validateFormats(username, password, role);
    if (formatError) {
      setError(formatError);
      return;
    }
    const result = onLogin(username, password, remember, role);
    if (!result.success) setError(result.message || 'ข้อมูลไม่ถูกต้อง');
  };

  const accentColor = role === 'teacher' ? 'from-amber-500 to-orange-600' : 'from-blue-600 to-indigo-600';

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#020617]">
      <div className="w-full max-w-md glass-morphism p-10 rounded-3xl border-white/5 shadow-2xl animate-in fade-in zoom-in duration-500">
        
        <div className="flex bg-slate-900/80 p-1 rounded-xl mb-8 border border-slate-800">
          <button 
            onClick={() => { setRole('student'); setUsername(''); setPassword(''); }}
            className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${role === 'student' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Agent Access
          </button>
          <button 
            onClick={() => { setRole('teacher'); setUsername(''); setPassword(''); }}
            className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${role === 'teacher' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Commander Access
          </button>
        </div>

        <div className="text-center mb-10">
          <div className={`w-20 h-20 bg-gradient-to-br ${accentColor} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/10`}>
            {role === 'student' ? (
               <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            ) : (
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            )}
          </div>
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight uppercase">{role === 'student' ? 'Agent Login' : 'Command HQ'}</h1>
          <p className="text-slate-400 font-medium italic">Identification Required</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">
              {role === 'student' ? 'Student ID (รหัสนักเรียน)' : 'Citizen ID (เลขบัตรประชาชน)'}
            </label>
            <div className="relative">
              <input type="text" required value={username} onChange={(e) => handleUsernameChange(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pl-11"
                placeholder={role === 'student' ? "ระบุรหัสนักเรียน" : "เลข 13 หลัก"} maxLength={role === 'student' ? 10 : 13} />
              <svg className="w-5 h-5 text-slate-600 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 px-1">Birthday (วันเกิด DDMMYYYY)</label>
            <div className="relative">
              <input type="password" required value={password} onChange={(e) => handlePasswordChange(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pl-11"
                placeholder="เช่น 31122548" maxLength={8} />
              <svg className="w-5 h-5 text-slate-600 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M7 7h10a2 2 0 012 2v1m-14 0V9a2 2 0 012-2h1"/></svg>
            </div>
          </div>

          <label className="flex items-center cursor-pointer group px-1">
            <div className="relative">
              <input type="checkbox" className="sr-only" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <div className={`w-10 h-5 rounded-full transition-colors ${remember ? (role === 'teacher' ? 'bg-amber-600' : 'bg-blue-600') : 'bg-slate-700'}`}></div>
              <div className={`absolute left-1 top-1 bg-white w-3 h-3 rounded-full transition-transform ${remember ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </div>
            <span className="ml-3 text-xs font-bold text-slate-400">จดจำการเข้าสู่ระบบ</span>
          </label>

          {error && <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg text-red-400 text-xs font-bold text-center animate-shake">{error}</div>}
          <Button type="submit" fullWidth size="lg" className={role === 'teacher' ? 'bg-amber-600 hover:bg-amber-700' : ''}>
            {role === 'teacher' ? 'Access Strategic Terminal' : 'Authorize Terminal'}
          </Button>
        </form>
      </div>
    </div>
  );
};

const TeacherDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const studentData: StudentRecord[] = useMemo(() => {
    const registry = JSON.parse(localStorage.getItem('tense_mission_user_registry') || '{}');
    return Object.keys(registry)
      .filter(id => id.length <= 10) // Filter only student IDs (assuming teacher IDs are longer like 13 digits)
      .map(id => {
        const progress = JSON.parse(localStorage.getItem(`tense_mission_progress_${id}`) || '[]');
        return { username: id, progress };
      });
  }, []);

  const filteredStudents = studentData.filter(s => s.username.includes(searchTerm));

  return (
    <div className="container mx-auto px-6 py-12">
      <header className="mb-12 flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="w-full">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            </div>
            <div>
              <h1 className="text-4xl font-black text-amber-500 tracking-tight uppercase">Strategic Command</h1>
              <p className="text-slate-500 font-bold text-xs tracking-widest uppercase">Personnel Intelligence & Deployment Status</p>
            </div>
          </div>
          
          <div className="relative max-w-md w-full">
             <input 
              type="text" 
              placeholder="Search Student ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 pl-11 text-white focus:ring-2 focus:ring-amber-500 outline-none transition-all"
            />
            <svg className="w-5 h-5 text-slate-600 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout} className="border-amber-500/30 text-amber-500 hover:bg-amber-500/10">Terminate Command</Button>
      </header>

      <div className="glass-morphism rounded-3xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Agent ID</th>
                {TENSES.map(t => (
                  <th key={t.id} className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center min-w-[120px]">
                    {t.title.replace(' ', '\n')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredStudents.length > 0 ? filteredStudents.map(student => (
                <tr key={student.username} className="hover:bg-slate-800/20 transition-colors">
                  <td className="p-6">
                    <div className="font-black text-white">{student.username}</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-tighter">Status: Active</div>
                  </td>
                  {TENSES.map(t => {
                    const prog = student.progress.find(p => p.missionId === t.id);
                    return (
                      <td key={t.id} className="p-4 text-center">
                        {prog?.completed ? (
                          <div className="flex flex-col items-center">
                             <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 mb-1">
                                <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                             </div>
                             <span className="text-[10px] font-black text-emerald-500">{prog.highScore}/20</span>
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-900/50 border border-slate-800 mx-auto flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-700 animate-pulse"></div>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              )) : (
                <tr>
                  <td colSpan={TENSES.length + 1} className="p-20 text-center">
                    <p className="text-slate-500 font-bold uppercase tracking-widest italic">No Agent Data Found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const MissionIntel: React.FC<{ mission: TenseMission; onReady: () => void; onBack: () => void }> = ({ mission, onReady, onBack }) => {
  return (
    <div className="max-w-2xl mx-auto p-6 animate-in fade-in zoom-in-95 duration-500">
      <header className="mb-8">
        <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mb-6 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Back to Control
        </button>
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mission.color} flex items-center justify-center mb-6 shadow-xl`}>
           <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
        </div>
        <h2 className="text-4xl font-black text-white mb-2">{mission.title}</h2>
        <p className="text-slate-400 font-medium italic">{mission.description}</p>
      </header>

      <div className="space-y-6 mb-12">
        <div className="glass-morphism rounded-2xl p-6 border-blue-500/20">
          <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-3">Grammar Structure</h4>
          <p className="text-2xl font-bold text-white tracking-tight">{mission.structure}</p>
        </div>
        <div className="glass-morphism rounded-2xl p-6 border-slate-700/50">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Mission Intelligence (วิธีใช้)</h4>
          <p className="text-lg text-slate-300 leading-relaxed font-medium">{mission.usage}</p>
        </div>
      </div>

      <Button onClick={onReady} fullWidth size="lg">Ready for Deployment (เริ่มภารกิจ)</Button>
      <p className="text-center text-slate-600 text-[10px] mt-6 font-bold uppercase tracking-widest">Total Objectives: 20 Questions</p>
    </div>
  );
};

const Dashboard: React.FC<{ onSelectMission: (mission: TenseMission) => void; progress: UserProgress[]; username: string; onLogout: () => void }> = ({ onSelectMission, progress, username, onLogout }) => {
  return (
    <div className="container mx-auto px-6 py-12">
      <header className="mb-12 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-5xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-600 tracking-tighter uppercase">Mission Control</h1>
          <p className="text-slate-400 font-medium tracking-wide">ID: <span className="text-blue-400 font-black">{username}</span></p>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout}>Logout</Button>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {TENSES.map((mission) => {
          const userProg = progress.find(p => p.missionId === mission.id);
          const isComplete = userProg?.completed;
          return (
            <div key={mission.id} className="group glass-morphism rounded-2xl p-6 transition-all hover:scale-[1.02] border border-slate-800 hover:border-blue-500/30">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${mission.color} mb-4`}></div>
              <h3 className="text-xl font-bold mb-2">{mission.title}</h3>
              <p className="text-slate-400 text-sm mb-6 h-10 line-clamp-2">{mission.description}</p>
              <div className="flex items-center justify-between mb-4 text-[10px] font-black uppercase tracking-widest">
                <span className={isComplete ? 'text-emerald-500' : 'text-slate-600'}>{isComplete ? 'Clear' : 'Pending'}</span>
                {isComplete && <span className="text-amber-500">{userProg?.highScore}/20</span>}
              </div>
              <Button fullWidth variant={isComplete ? 'outline' : 'primary'} size="sm" onClick={() => onSelectMission(mission)}>{isComplete ? 'Review' : 'Enter'}</Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ResultView: React.FC<{ score: number, onClose: () => void }> = ({ score, onClose }) => {
  const percentage = (score / 20) * 100;
  return (
    <div className="max-w-xl mx-auto p-10 text-center">
      <div className="text-8xl font-black text-blue-500 mb-6">{score}<span className="text-2xl text-slate-600">/20</span></div>
      <h2 className="text-3xl font-black mb-8">{percentage >= 50 ? 'MISSION ACCOMPLISHED' : 'MISSION FAILED'}</h2>
      <Button onClick={onClose} size="lg" fullWidth>Return to Control</Button>
    </div>
  );
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(() => localStorage.getItem('tense_mission_current_user'));
  const [userRole, setUserRole] = useState<UserRole | null>(() => (localStorage.getItem('tense_mission_current_role') as UserRole) || null);
  const [view, setView] = useState<'dashboard' | 'intel' | 'quiz' | 'result'>('dashboard');
  const [activeMission, setActiveMission] = useState<TenseMission | null>(null);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [currentScore, setCurrentScore] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentUser && userRole === 'student') {
      const saved = localStorage.getItem(`tense_mission_progress_${currentUser}`);
      setProgress(saved ? JSON.parse(saved) : []);
    }
  }, [currentUser, userRole]);

  const handleLogin = (name: string, pass: string, remember: boolean, role: UserRole): { success: boolean, message?: string } => {
    const registry = JSON.parse(localStorage.getItem('tense_mission_user_registry') || '{}');
    
    if (registry[name]) {
      if (registry[name].p !== pass) return { success: false, message: "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบรหัสผ่าน" };
      if (registry[name].r && registry[name].r !== role) return { success: false, message: `รหัสนี้ถูกใช้โดย ${registry[name].r === 'student' ? 'Agent' : 'Commander'} แล้ว` };
    } else {
      registry[name] = { p: pass, r: role };
      localStorage.setItem('tense_mission_user_registry', JSON.stringify(registry));
    }

    if (remember) localStorage.setItem('tense_mission_remembered', JSON.stringify({ u: name, p: pass, r: role }));
    setCurrentUser(name);
    setUserRole(role);
    localStorage.setItem('tense_mission_current_user', name);
    localStorage.setItem('tense_mission_current_role', role);
    return { success: true };
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserRole(null);
    localStorage.removeItem('tense_mission_current_user');
    localStorage.removeItem('tense_mission_current_role');
    localStorage.removeItem('tense_mission_remembered');
    setView('dashboard');
  };

  const startMissionLoad = async (mission: TenseMission) => {
    setIsLoading(true);
    let m = { ...mission };
    if (m.questions.length < 20) {
      try {
        const gen = await generateQuestionsForTense(m.title);
        m.questions = gen.length >= 15 ? gen.slice(0, 20) : fillMission(m).questions;
      } catch { m = fillMission(m); }
    }
    setIsLoading(false);
    setActiveMission(m);
    setView('intel');
  };

  const handleComplete = (score: number) => {
    setCurrentScore(score);
    if (activeMission && currentUser) {
      setProgress(prev => {
        const next = [...prev];
        const idx = next.findIndex(p => p.missionId === activeMission.id);
        if (idx > -1) next[idx] = { ...next[idx], completed: true, highScore: Math.max(next[idx].highScore, score) };
        else next.push({ missionId: activeMission.id, completed: true, highScore: score });
        localStorage.setItem(`tense_mission_progress_${currentUser}`, JSON.stringify(next));
        return next;
      });
    }
    setView('result');
  };

  if (!currentUser) return <LoginPage onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50">
      {isLoading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm"><div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>}
      
      {userRole === 'teacher' ? (
        <TeacherDashboard onLogout={handleLogout} />
      ) : (
        <>
          {view === 'dashboard' && <Dashboard onSelectMission={startMissionLoad} progress={progress} username={currentUser} onLogout={handleLogout} />}
          {view === 'intel' && activeMission && <MissionIntel mission={activeMission} onReady={() => setView('quiz')} onBack={() => setView('dashboard')} />}
          {view === 'quiz' && activeMission && <div className="py-12"><QuizEngine mission={activeMission} onComplete={handleComplete} onExit={() => setView('dashboard')} /></div>}
          {view === 'result' && <div className="py-20"><ResultView score={currentScore} onClose={() => setView('dashboard')} /></div>}
        </>
      )}
    </div>
  );
};

export default App;
