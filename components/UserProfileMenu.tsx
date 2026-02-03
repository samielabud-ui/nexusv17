
import React, { useState } from 'react';
import { UserStats } from '../types';
import { auth, db } from '../lib/firebase';
import { signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

interface UserProfileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  userStats: UserStats;
}

const DEFAULT_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=George",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=James",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Sophia",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Vivian",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Buster",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Milo"
];

const UserProfileMenu: React.FC<UserProfileMenuProps> = ({ isOpen, onClose, userStats }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(userStats.displayName);
  const [selectedAvatar, setSelectedAvatar] = useState(userStats.photoURL || DEFAULT_AVATARS[0]);
  const [selectedTheme, setSelectedTheme] = useState<'dark' | 'light'>(userStats.themePreference || 'dark');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogout = () => signOut(auth);

  const handleSave = async () => {
    if (!auth.currentUser || loading) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, { 
        displayName: newName, 
        photoURL: selectedAvatar,
        themePreference: selectedTheme
      });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-8 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-900/50">
          <h2 className="text-xl font-black text-neutral-900 dark:text-white uppercase tracking-tighter italic">
            {isEditing ? "Editar Perfil" : "Sua Conta"}
          </h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div className="p-8 max-h-[70vh] overflow-y-auto no-scrollbar">
          {isEditing ? (
            <div className="space-y-8">
              {/* Seleção de Avatar */}
              <div className="flex flex-col items-center gap-6">
                <img src={selectedAvatar} alt="Preview" className="w-24 h-24 rounded-3xl border-4 border-blue-600 shadow-xl" />
                <div className="grid grid-cols-4 gap-2">
                  {DEFAULT_AVATARS.map((avatar, i) => (
                    <button key={i} onClick={() => setSelectedAvatar(avatar)} className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all ${selectedAvatar === avatar ? 'border-blue-500 scale-110' : 'border-transparent opacity-50'}`}>
                      <img src={avatar} alt="Avatar" className="w-full h-full" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Nome */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">Nome de Exibição</label>
                <input type="text" className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-4 px-6 text-neutral-900 dark:text-white outline-none focus:border-blue-600 transition-all" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>

              {/* Preferência de Tema */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">🎨 Preferência de Tema</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setSelectedTheme('dark')}
                    className={`flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all ${selectedTheme === 'dark' ? 'bg-neutral-900 border-blue-600 text-white shadow-lg' : 'bg-neutral-50 border-neutral-200 text-neutral-400 dark:bg-neutral-950 dark:border-neutral-800'}`}
                  >
                    <span className="text-lg">🌙</span>
                    <span className="text-[10px] font-black uppercase tracking-widest">Escuro</span>
                  </button>
                  <button 
                    onClick={() => setSelectedTheme('light')}
                    className={`flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all ${selectedTheme === 'light' ? 'bg-white border-blue-600 text-neutral-900 shadow-lg' : 'bg-neutral-50 border-neutral-200 text-neutral-400 dark:bg-neutral-950 dark:border-neutral-800'}`}
                  >
                    <span className="text-lg">☀️</span>
                    <span className="text-[10px] font-black uppercase tracking-widest">Claro</span>
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button onClick={handleSave} disabled={loading} className="flex-grow bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs shadow-lg shadow-blue-600/20">{loading ? "..." : "Salvar Alterações"}</button>
                <button onClick={() => setIsEditing(false)} className="px-6 py-4 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-bold rounded-2xl text-xs uppercase tracking-widest">Cancelar</button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center gap-6 bg-neutral-50 dark:bg-neutral-950/50 p-6 rounded-3xl border border-neutral-100 dark:border-neutral-800 shadow-sm">
                <img src={userStats.photoURL || DEFAULT_AVATARS[0]} alt="Perfil" className="w-16 h-16 rounded-2xl shadow-lg border-2 border-white dark:border-neutral-800" />
                <div className="min-w-0">
                  <h3 className="text-xl font-black text-neutral-900 dark:text-white truncate mb-1">{userStats.displayName}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${userStats.plan === 'premium' ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'}`}>
                      {userStats.plan === 'premium' ? '✨ Premium' : 'Básico'}
                    </span>
                    <span className="text-[10px] opacity-40">{userStats.themePreference === 'light' ? '☀️' : '🌙'}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setIsEditing(true)} className="w-full flex items-center justify-between p-5 bg-neutral-50 dark:bg-neutral-800/30 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-2xl border border-neutral-100 dark:border-neutral-800 transition-all text-neutral-900 dark:text-white text-[10px] font-bold uppercase tracking-widest">
                  Editar Perfil e Tema <span>→</span>
                </button>
                <button onClick={handleLogout} className="w-full flex items-center justify-between p-5 bg-rose-50/50 dark:bg-red-500/5 hover:bg-rose-100 dark:hover:bg-red-500/10 rounded-2xl border border-rose-100 dark:border-red-500/10 transition-all text-rose-600 dark:text-red-500 text-[10px] font-bold uppercase tracking-widest">
                  Sair da Sessão <span>⎋</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfileMenu;
