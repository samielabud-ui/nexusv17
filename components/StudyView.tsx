
import React, { useMemo } from 'react';
import { UserStats } from '../types';

interface StudyViewProps {
  userStats: UserStats;
  onStart: () => void;
  onStop: () => void;
  allUsers: any[];
  currentElapsed: number;
}

const StudyView: React.FC<StudyViewProps> = ({ userStats, onStart, onStop, allUsers, currentElapsed }) => {
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
  };

  const currentlyStudying = useMemo(() => {
    return allUsers
      .filter(u => u.studyActive && u.studyStartTime)
      .map(u => {
        const elapsed = Math.floor((Date.now() - (u.studyStartTime || 0)) / 1000);
        return { ...u, elapsed };
      })
      .sort((a, b) => b.elapsed - a.elapsed);
  }, [allUsers]);

  return (
    <div className="max-w-[1200px] mx-auto animate-in fade-in duration-700 py-6 space-y-12 px-4">
      <header className="text-center md:text-left">
        <h2 className="text-4xl md:text-6xl font-black text-neutral-900 dark:text-white tracking-tighter italic">Nexus Foco</h2>
        <p className="text-neutral-500 text-lg md:text-xl font-light mt-2">Sua dedicação, monitorada minuto a minuto.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Painel de Controle Principal */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-8 md:p-12 rounded-[3rem] shadow-2xl flex flex-col items-center justify-center text-center">
             <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-8 border-4 ${userStats.studyActive ? 'border-orange-500 bg-orange-500/10 text-orange-500 animate-pulse' : 'border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 text-neutral-400'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
             </div>

             <div className="space-y-2 mb-10">
               <h3 className="text-[10px] font-black text-neutral-400 dark:text-neutral-600 uppercase tracking-[0.4em]">Cronômetro de Estudo</h3>
               <p className={`text-6xl md:text-8xl font-black font-mono tracking-tighter transition-colors ${userStats.studyActive ? 'text-orange-500' : 'text-neutral-300 dark:text-neutral-800'}`}>
                 {formatTime(currentElapsed)}
               </p>
             </div>

             {!userStats.studyActive ? (
               <button 
                 onClick={onStart}
                 className="w-full max-w-sm bg-orange-500 hover:bg-orange-600 text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-orange-500/20 text-sm uppercase tracking-[0.2em] transition-all active:scale-95"
               >
                 Iniciar Sessão de Foco
               </button>
             ) : (
               <button 
                 onClick={onStop}
                 className="w-full max-w-sm bg-rose-600 hover:bg-rose-700 text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-rose-600/20 text-sm uppercase tracking-[0.2em] transition-all active:scale-95"
               >
                 Finalizar e Salvar
               </button>
             )}

             <p className="text-neutral-400 dark:text-neutral-600 text-[10px] font-bold uppercase tracking-widest mt-8">
               {userStats.studyActive ? 'O tempo continuará contando enquanto você navega.' : 'Clique acima para começar seu estudo coletivo.'}
             </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-[2rem] shadow-sm">
                <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest block mb-2">Meta Diária</span>
                <p className="text-xl font-black text-neutral-900 dark:text-white">4h 00m</p>
                <div className="w-full bg-neutral-100 dark:bg-neutral-950 h-1.5 rounded-full mt-4 overflow-hidden">
                   <div className="bg-orange-500 h-full rounded-full transition-all" style={{ width: `${Math.min(100, (userStats.dailyStudyTime / 14400) * 100)}%` }}></div>
                </div>
             </div>
             <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-[2rem] shadow-sm">
                <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest block mb-2">Acumulado Total</span>
                <p className="text-xl font-black text-neutral-900 dark:text-white">
                  {Math.floor(userStats.totalStudyTime / 3600)}h {Math.floor((userStats.totalStudyTime % 3600) / 60)}m
                </p>
                <span className="text-[9px] text-blue-500 font-bold uppercase tracking-widest mt-4 inline-block">Histórico NexusBQ</span>
             </div>
          </div>
        </div>

        {/* Visualização Social Estilo Yeolpumta */}
        <div className="lg:col-span-5 space-y-6">
           <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-[2.5rem] overflow-hidden shadow-xl">
              <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-950/50">
                 <h3 className="font-black text-neutral-900 dark:text-white text-xs uppercase tracking-widest italic">Nexus Ao Vivo</h3>
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{currentlyStudying.length} Ativos</span>
                 </div>
              </div>

              <div className="p-6 max-h-[600px] overflow-y-auto no-scrollbar space-y-4">
                 {currentlyStudying.length > 0 ? (
                   currentlyStudying.map((user) => (
                    <div key={user.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${user.isCurrentUser ? 'bg-orange-500/5 border-orange-500/20' : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-100 dark:border-neutral-800'}`}>
                       <div className="flex items-center gap-3 min-w-0">
                          <img 
                            src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.displayName}`} 
                            className="w-10 h-10 rounded-xl bg-neutral-200 dark:bg-neutral-800 object-cover border border-neutral-200 dark:border-neutral-700" 
                            alt="U"
                          />
                          <div className="min-w-0">
                             <p className={`text-xs font-bold truncate ${user.isCurrentUser ? 'text-orange-600 dark:text-orange-500' : 'text-neutral-900 dark:text-neutral-300'}`}>
                               {user.isCurrentUser ? 'Você' : user.displayName}
                             </p>
                             <p className="text-[9px] text-neutral-500 uppercase font-black tracking-widest">{user.ciclo}</p>
                          </div>
                       </div>
                       <div className="text-right shrink-0">
                          <p className="text-xs font-mono font-black text-neutral-900 dark:text-white">{formatTime(user.elapsed)}</p>
                          <span className="text-[8px] font-bold text-orange-500 uppercase tracking-widest">Estudando</span>
                       </div>
                    </div>
                   ))
                 ) : (
                   <div className="py-20 text-center space-y-4">
                      <div className="w-12 h-12 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mx-auto text-neutral-400">
                         🌙
                      </div>
                      <p className="text-neutral-500 text-[10px] font-bold uppercase tracking-widest">Ninguém estudando no momento.</p>
                   </div>
                 )}
              </div>
           </div>

           <div className="p-8 bg-blue-600 rounded-[2rem] text-white shadow-2xl shadow-blue-600/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
              <h4 className="text-xl font-black tracking-tighter italic mb-2 relative z-10">Dica Nexus</h4>
              <p className="text-white/80 text-xs font-light leading-relaxed relative z-10">O método PBL exige consistência. Estude com foco por 50 minutos e descanse 10. Sua produtividade vai disparar.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default StudyView;
