
import React, { useState } from 'react';
import { useReader } from '../store/reader-context';
import { ThemeMode, FontFamily } from '../core/types';

// High-quality Lucide-style Icons
export const Icons = {
  ChevronLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
  Bookmark: ({fill}: {fill?: boolean}) => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>,
  Share: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>,
  Settings: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  Type: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>,
  Plus: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Book: () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  Trash: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Edit: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
  Star: ({fill}: {fill?: boolean}) => <svg width="20" height="20" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  Grid: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  Chart: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>,
  Quote: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/></svg>,
  Sparkles: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M9 3v4"/><path d="M3 7h6"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 18 18"/></svg>,
  Save: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
};

interface ControlsProps {
  onShare: () => void;
  onBookmarks: () => void;
}

export const ReaderControls: React.FC<ControlsProps> = ({ onShare, onBookmarks }) => {
  const { state, dispatch, activeBook } = useReader();
  const [showQuickSettings, setShowQuickSettings] = useState(false);
  
  if (!state.isMenuOpen || !activeBook) return null;

  return (
    <>
      {/* Top Bar: Navigation & Quick Actions */}
      <div className="fixed top-0 inset-x-0 z-40 animate-slide-down">
        <div className="glass-panel border-b border-white/10 safe-top">
          <div className="h-16 px-4 flex items-center justify-between">
            <button 
              onClick={() => dispatch({ type: 'CLOSE_BOOK' })}
              className="p-3 -ml-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors"
            >
              <Icons.ChevronLeft />
            </button>
            
            <div className="flex flex-col items-center max-w-[50%]">
               <h1 className="text-sm font-bold truncate w-full text-center tracking-wide leading-tight">
                {activeBook.title}
               </h1>
               <span className="text-[10px] opacity-50 font-mono uppercase tracking-widest">{activeBook.author}</span>
            </div>

            <div className="flex items-center gap-1">
               <button 
                 onClick={() => setShowQuickSettings(!showQuickSettings)}
                 className={`p-3 rounded-xl transition-colors ${showQuickSettings ? 'bg-brand-500/10 text-brand-500' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}
               >
                 <Icons.Type />
               </button>
               <button 
                 onClick={onBookmarks}
                 className="p-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl"
               >
                 <Icons.Bookmark />
               </button>
               <button 
                 onClick={onShare}
                 className="p-3 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl"
               >
                 <Icons.Share />
               </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Settings Popup */}
      {showQuickSettings && (
        <div className="fixed top-20 right-4 z-50 w-72 glass-panel rounded-2xl shadow-2xl p-5 animate-fade-in border border-white/10">
           <h3 className="text-xs font-bold uppercase opacity-50 mb-4 tracking-wider">Настройки чтения</h3>
           
           {/* Font Size */}
           <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                 <span className="text-sm font-medium">Размер текста</span>
                 <span className="text-xs font-mono opacity-60">{state.settings.fontSize}px</span>
              </div>
              <div className="flex items-center gap-3 bg-black/5 dark:bg-white/5 p-2 rounded-xl">
                 <button onClick={() => dispatch({type: 'UPDATE_SETTINGS', payload: { fontSize: Math.max(12, state.settings.fontSize - 2) }})} className="p-2 w-10 text-center font-serif text-sm hover:bg-black/5 dark:hover:bg-white/10 rounded-lg">A</button>
                 <div className="flex-1 h-1 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500" style={{ width: `${((state.settings.fontSize - 12) / 24) * 100}%` }}></div>
                 </div>
                 <button onClick={() => dispatch({type: 'UPDATE_SETTINGS', payload: { fontSize: Math.min(36, state.settings.fontSize + 2) }})} className="p-2 w-10 text-center font-serif text-xl hover:bg-black/5 dark:hover:bg-white/10 rounded-lg">A</button>
              </div>
           </div>

           {/* Theme */}
           <div className="mb-4">
              <span className="text-sm font-medium block mb-2">Тема</span>
              <div className="grid grid-cols-4 gap-2">
                   {(['light', 'sepia', 'dark', 'oled'] as ThemeMode[]).map(mode => (
                     <button
                       key={mode}
                       onClick={() => dispatch({type: 'UPDATE_SETTINGS', payload: { themeMode: mode }})}
                       className={`h-12 rounded-xl border-2 flex items-center justify-center transition-all ${state.settings.themeMode === mode ? 'border-brand-500 scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'}
                         ${mode === 'light' ? 'bg-white text-black shadow-sm' : ''}
                         ${mode === 'sepia' ? 'bg-[#f4ecd8] text-[#5b4636]' : ''}
                         ${mode === 'dark' ? 'bg-gray-800 text-white' : ''}
                         ${mode === 'oled' ? 'bg-black text-gray-400' : ''}
                       `}
                     >
                       <span className="text-xs font-bold">Aa</span>
                     </button>
                   ))}
              </div>
           </div>

           {/* Fonts */}
           <div>
              <span className="text-sm font-medium block mb-2">Шрифт</span>
              <div className="grid grid-cols-3 gap-2">
                 {(['sans', 'serif', 'mono'] as FontFamily[]).map(f => (
                    <button 
                        key={f}
                        onClick={() => dispatch({type: 'UPDATE_SETTINGS', payload: { fontFamily: f }})}
                        className={`py-2 rounded-lg text-xs font-medium border border-white/10 ${state.settings.fontFamily === f ? 'bg-brand-500 text-white' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                 ))}
              </div>
           </div>
        </div>
      )}

      {/* Bottom Bar: Progress Only */}
      <div className="fixed bottom-0 inset-x-0 z-40 animate-slide-up">
         <div className="glass-panel border-t border-white/10 safe-bottom">
           <div className="p-4 md:px-8 py-6 max-w-2xl mx-auto">
             <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono opacity-50 w-10 text-right">{state.currentPageIndex + 1}</span>
                <input 
                  type="range" 
                  min="0" 
                  max={activeBook.totalPages - 1} 
                  value={state.currentPageIndex} 
                  onChange={(e) => dispatch({ type: 'SET_PAGE', payload: parseInt(e.target.value) })}
                  className="flex-1 h-1 bg-black/10 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-500 hover:accent-brand-400 transition-all"
                />
                <span className="text-[10px] font-mono opacity-50 w-10">{activeBook.totalPages}</span>
             </div>
             <div className="text-center mt-2 text-[10px] font-bold uppercase tracking-widest text-brand-500">
                {Math.round(((state.currentPageIndex + 1) / activeBook.totalPages) * 100)}% Прочитано
             </div>
           </div>
         </div>
      </div>
    </>
  );
};
