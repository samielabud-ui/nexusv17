
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import StatsDashboard from './components/StatsDashboard';
import QuestionsView from './components/QuestionsView';
import PBLView from './components/PBLView';
import MorfoView from './components/MorfoView';
import HPView from './components/HPView';
import StudyView from './components/StudyView';
import PremiumView from './components/PremiumView';
import AuthView from './components/AuthView';
import CycleSelection from './components/CycleSelection';
import UserProfileMenu from './components/UserProfileMenu';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, updateDoc, onSnapshot, collection, query, where, increment, getDocs, limit, arrayUnion } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { UserStats, ActivityItem } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<'inicio' | 'questoes' | 'pbl' | 'premium' | 'morfo' | 'hp' | 'foco'>('inicio');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  
  // Tema inicial é escuro por padrão
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  
  const [userStats, setUserStats] = useState<UserStats>({
    displayName: '',
    totalAnswered: 0,
    totalCorrect: 0,
    totalErrors: 0,
    streak: 0,
    points: 0,
    ciclo: '',
    isPremium: false,
    plan: 'basic',
    dailyUsage: 0,
    openedContentIds: [],
    dailyPointedContent: [],
    studyActive: false,
    dailyStudyTime: 0,
    totalStudyTime: 0,
    themePreference: 'dark'
  });

  const [allUsersRanking, setAllUsersRanking] = useState<any[]>([]);
  const [activeStudyTime, setActiveStudyTime] = useState(0);
  const studyIntervalRef = useRef<number | null>(null);

  // Sincroniza o tema com as classes do documento
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.add('light');
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // Sincroniza o estado de tema com a preferência do usuário logado
  useEffect(() => {
    if (userStats.themePreference) {
      setTheme(userStats.themePreference);
    }
  }, [userStats.themePreference]);

  // Gerenciamento do Cronômetro Local
  useEffect(() => {
    if (userStats.studyActive && userStats.studyStartTime) {
      if (!studyIntervalRef.current) {
        studyIntervalRef.current = window.setInterval(() => {
          const elapsed = Math.floor((Date.now() - (userStats.studyStartTime || 0)) / 1000);
          setActiveStudyTime(elapsed);
        }, 1000);
      }
    } else {
      if (studyIntervalRef.current) {
        clearInterval(studyIntervalRef.current);
        studyIntervalRef.current = null;
      }
      setActiveStudyTime(0);
    }
    return () => {
      if (studyIntervalRef.current) clearInterval(studyIntervalRef.current);
    };
  }, [userStats.studyActive, userStats.studyStartTime]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  useEffect(() => {
    let unsubStats: (() => void) | undefined;
    let unsubRanking: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          const userDocRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userDocRef);
          
          if (userSnap.exists() && userSnap.data().setupComplete) {
            setNeedsSetup(false);
            
            unsubStats = onSnapshot(userDocRef, async (docSnap) => {
              if (docSnap.exists()) {
                const data = docSnap.data();
                const today = new Date().toISOString().split('T')[0];
                
                let dailyStudyTime = data.dailyStudyTime || 0;

                // Reset diário apenas para estudo e pontos diários, não para uso de conteúdo
                if (data.lastDailyReset !== today) {
                   dailyStudyTime = 0;
                   await updateDoc(userDocRef, { 
                     questionsToday: 0,
                     dailyStudyTime: 0,
                     lastDailyReset: today,
                     dailyPointedContent: []
                   });
                }

                const openedIds = data.openedContentIds || [];

                setUserStats({
                  displayName: data.displayName || '',
                  photoURL: data.photoURL || '',
                  totalAnswered: data.totalAnswered || 0,
                  totalCorrect: data.totalCorrect || 0,
                  totalErrors: data.totalErrors || 0,
                  streak: data.streak || 0,
                  points: data.points || 0,
                  ciclo: data.ciclo || '',
                  isPremium: data.isPremium === true,
                  plan: (data.plan || (data.isPremium ? 'premium' : 'basic')) as 'basic' | 'premium',
                  dailyUsage: openedIds.length,
                  openedContentIds: openedIds,
                  watchedLessons: data.watchedLessons || [],
                  lastWatched: data.lastWatched || null,
                  recentActivity: data.recentActivity || [],
                  dailyPointedContent: data.dailyPointedContent || [],
                  studyActive: data.studyActive || false,
                  studyStartTime: data.studyStartTime || null,
                  dailyStudyTime: dailyStudyTime,
                  totalStudyTime: data.totalStudyTime || 0,
                  themePreference: data.themePreference || 'dark',
                  weakestTheme: data.weakestTheme || undefined
                });
              }
            });

            const q = query(collection(db, "users"));
            unsubRanking = onSnapshot(q, (snapshot) => {
              const allUsers = snapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data(),
                isCurrentUser: doc.id === currentUser.uid 
              }));
              setAllUsersRanking(allUsers);
            });
          } else {
            setNeedsSetup(true);
          }
          setUser(currentUser);
        } else {
          setUser(null);
          setNeedsSetup(false);
          setAllUsersRanking([]);
          setProfileMenuOpen(false);
          // Volta ao tema escuro padrão se deslogar
          setTheme('dark');
        }
      } catch (err) {
        console.error("Auth Error:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubStats) unsubStats();
      if (unsubRanking) unsubRanking();
    };
  }, []);

  const addActivity = async (item: Omit<ActivityItem, 'timestamp'>) => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      const currentHistory = userSnap.data()?.recentActivity || [];
      const newActivity: ActivityItem = { ...item, timestamp: new Date() };
      const filteredHistory = currentHistory.filter((a: ActivityItem) => a.id !== item.id);
      const updatedHistory = [newActivity, ...filteredHistory].slice(0, 6);
      await updateDoc(userRef, { recentActivity: updatedHistory });
    } catch (err) {
      console.error("Error adding activity:", err);
    }
  };

  const startStudySession = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        studyActive: true,
        studyStartTime: Date.now()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const stopStudySession = async () => {
    if (!user || !userStats.studyStartTime) return;
    try {
      const elapsed = Math.floor((Date.now() - userStats.studyStartTime) / 1000);
      const userRef = doc(db, "users", user.uid);
      
      await updateDoc(userRef, {
        studyActive: false,
        studyStartTime: null,
        dailyStudyTime: increment(elapsed),
        totalStudyTime: increment(elapsed),
        points: increment(Math.floor(elapsed / 60)) // 1 ponto por minuto de estudo
      });

      addActivity({
        id: `estudo_${Date.now()}`,
        type: 'estudo',
        title: 'Sessão de Foco',
        subtitle: `${Math.floor(elapsed / 60)} minutos dedicados`,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAwardPoints = async (contentId: string, pointValue: number = 5) => {
    if (!user) return;
    if (userStats.dailyPointedContent?.includes(contentId)) return;
    try {
      const userRef = doc(db, "users", user.uid);
      const snap = await getDoc(userRef);
      const data = snap.data();
      const pointedToday = data?.dailyPointedContent || [];
      if (!pointedToday.includes(contentId)) {
        await updateDoc(userRef, {
          points: increment(pointValue),
          dailyPointedContent: arrayUnion(contentId)
        });
      }
    } catch (err) {
      console.error("Error awarding points for content:", err);
    }
  };

  const trackContentUsage = async (contentId: string) => {
    if (!user || userStats.plan === 'premium') return;
    if (userStats.openedContentIds?.includes(contentId)) return;
    
    // Se ainda não abriu e está no limite, a UI deve bloquear, mas validamos aqui
    if ((userStats.openedContentIds?.length || 0) >= 10) return;

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { 
        openedContentIds: arrayUnion(contentId) 
      });
    } catch (err) {
      console.error("Error tracking content usage:", err);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#0a0a0a] flex flex-col items-center justify-center transition-colors duration-300">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-neutral-400 dark:text-neutral-500 text-xs font-mono uppercase tracking-widest animate-pulse">NexusBQ</p>
    </div>
  );

  if (!user) return <AuthView />;
  if (needsSetup) return <CycleSelection onComplete={() => setNeedsSetup(false)} />;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#0a0a0a] text-neutral-900 dark:text-[#f5f5f5] flex flex-col relative overflow-x-hidden transition-colors duration-300">
      <Header 
        currentView={view} 
        onNavigate={setView} 
        userStats={userStats} 
        onOpenProfile={() => setProfileMenuOpen(true)}
        activeStudyTime={activeStudyTime}
      />

      <UserProfileMenu 
        isOpen={profileMenuOpen} 
        onClose={() => setProfileMenuOpen(false)} 
        userStats={userStats} 
      />
      
      <main className="max-w-[1400px] mx-auto pb-20 px-4 md:px-8 w-full flex-grow">
        {view === 'inicio' ? (
          <StatsDashboard 
            stats={userStats} 
            allUsers={allUsersRanking} 
            onNavigate={(v) => setView(v)}
          />
        ) : (
          <div className="pt-8 md:pt-12">
            {view === 'questoes' && <QuestionsView userStats={userStats} onNavigateToPremium={() => setView('premium')} onIncrementUsage={trackContentUsage} onAddActivity={addActivity} />}
            {view === 'pbl' && <PBLView userDisplayName={userStats.displayName} userStats={userStats} onNavigateToPremium={() => setView('premium')} onIncrementUsage={trackContentUsage} onAddActivity={addActivity} onAwardPoints={handleAwardPoints} />}
            {view === 'morfo' && <MorfoView userStats={userStats} onNavigateToPremium={() => setView('premium')} onIncrementUsage={trackContentUsage} onAddActivity={addActivity} onAwardPoints={handleAwardPoints} />}
            {view === 'hp' && <HPView isPremium={userStats.plan === 'premium'} onNavigateToPremium={() => setView('premium')} onAddActivity={addActivity} onAwardPoints={handleAwardPoints} onIncrementUsage={trackContentUsage} userStats={userStats} />}
            {view === 'premium' && <PremiumView userStats={userStats} onAddActivity={addActivity} onAwardPoints={handleAwardPoints} onIncrementUsage={trackContentUsage} />}
            {view === 'foco' && (
              <StudyView 
                userStats={userStats} 
                onStart={startStudySession} 
                onStop={stopStudySession} 
                allUsers={allUsersRanking}
                currentElapsed={activeStudyTime}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-neutral-200 dark:border-neutral-800 py-10 mt-auto transition-colors">
        <div className="max-w-[1400px] mx-auto px-8 text-center">
          <p className="text-neutral-400 dark:text-neutral-600 text-[10px] tracking-[0.3em] uppercase font-black">
            &copy; {new Date().getFullYear()} NexusBQ &bull; Medicina PBL
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
