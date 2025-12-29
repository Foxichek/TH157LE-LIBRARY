
import React, { useRef, useState, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { ReaderProvider, useReader } from './store/reader-context';
import { ReaderView } from './components/ReaderView';
import { IBook, ThemeMode } from './core/types';
import { Icons } from './components/UI';

type Tab = 'all' | 'favorites' | 'stats' | 'settings';

const LibraryView: React.FC = () => {
  const { uploadBook, state, dispatch } = useReader();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingBook, setEditingBook] = useState<IBook | null>(null);
  const [previewBook, setPreviewBook] = useState<IBook | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [isDragging, setIsDragging] = useState(false);

  // Drag & Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadBook(e.dataTransfer.files[0]);
    }
  };

  const filteredBooks = useMemo(() => {
    if (activeTab === 'favorites') return state.library.filter(b => b.isFavorite);
    return state.library;
  }, [state.library, activeTab]);

  const stats = useMemo(() => {
    const totalPages = state.library.reduce((acc, b) => acc + b.totalPages, 0);
    const totalBooks = state.library.length;
    const avgProgress = state.library.length ? Math.round(state.library.reduce((acc, b) => acc + b.progress, 0) / totalBooks) : 0;
    return { totalPages, totalBooks, avgProgress };
  }, [state.library]);

  if (state.view !== 'library') return null;

  return (
    <div 
      className="absolute inset-0 w-full h-full flex flex-col overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-brand-500/20 backdrop-blur-sm flex items-center justify-center border-4 border-brand-500 border-dashed m-4 rounded-3xl animate-fade-in pointer-events-none">
           <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-2xl flex flex-col items-center">
             <Icons.Plus />
             <h3 className="text-xl font-bold mt-4">Отпустите файл</h3>
             <p className="text-sm opacity-60">EPUB, FB2, TXT, MD</p>
           </div>
        </div>
      )}
      
      {/* Header */}
      <div className="flex-none px-6 md:px-12 py-8 bg-[var(--glass-bg)] backdrop-blur-xl border-b border-[var(--glass-border)] z-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="text-center md:text-left">
             <h1 className="text-3xl font-black tracking-tighter flex items-center gap-3">
               <span className="text-brand-600">TH157LE</span> LIBRARY
             </h1>
             <p className="text-xs font-bold tracking-widest opacity-40 mt-1 uppercase">Smart Reading Environment v2.1</p>
           </div>

           {/* Tabs */}
           <div className="flex items-center bg-[var(--glass-border)] rounded-2xl p-1.5 gap-1 overflow-x-auto max-w-full">
              {[
                  { id: 'all', icon: <Icons.Grid />, label: 'Книги' },
                  { id: 'favorites', icon: <Icons.Star />, label: 'Избранное' },
                  { id: 'stats', icon: <Icons.Chart />, label: 'Инфо' },
                  { id: 'settings', icon: <Icons.Settings />, label: 'Настройки' }
              ].map(tab => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-[var(--card-bg)] shadow-md text-brand-600' : 'opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'}`}
                  >
                    {tab.icon} <span className="hidden sm:inline">{tab.label}</span>
                  </button>
              ))}
           </div>

           <button 
             onClick={() => fileInputRef.current?.click()}
             className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-2xl shadow-lg shadow-brand-500/20 hover:bg-brand-500 transition-all active:scale-95 font-bold"
           >
             <Icons.Plus />
             <span>Загрузить</span>
           </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 md:p-12 no-scrollbar">
        <div className="max-w-6xl mx-auto pb-32">
          
          {activeTab === 'stats' ? (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
                {[
                    { label: 'Всего Книг', val: stats.totalBooks, color: 'text-current' },
                    { label: 'Страниц в базе', val: stats.totalPages, color: 'text-current' },
                    { label: 'Средний прогресс', val: stats.avgProgress + '%', color: 'text-brand-500' }
                ].map((stat, i) => (
                    <div key={i} className="p-8 rounded-3xl theme-card border border-[var(--glass-border)] shadow-xl flex flex-col items-center justify-center text-center h-64">
                       <h3 className="text-xs uppercase opacity-50 font-bold mb-4 tracking-widest">{stat.label}</h3>
                       <div className={`text-6xl font-black ${stat.color}`}>{stat.val}</div>
                    </div>
                ))}
             </div>
          ) : activeTab === 'settings' ? (
             <div className="animate-slide-up max-w-xl mx-auto theme-card p-8 rounded-3xl border border-[var(--glass-border)] shadow-xl">
                 <h2 className="text-2xl font-bold mb-8 text-center">Настройки Приложения</h2>
                 <div className="space-y-8">
                    <div>
                        <label className="block text-xs uppercase opacity-50 font-bold mb-4 tracking-wider">Тема оформления</label>
                        <div className="grid grid-cols-4 gap-3">
                           {(['light', 'sepia', 'dark', 'oled'] as ThemeMode[]).map(mode => (
                             <button
                               key={mode}
                               onClick={() => dispatch({type: 'UPDATE_SETTINGS', payload: { themeMode: mode }})}
                               className={`h-16 rounded-2xl border-2 flex items-center justify-center transition-all ${state.settings.themeMode === mode ? 'border-brand-500 scale-105 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}
                                 ${mode === 'light' ? 'bg-white text-black shadow-sm' : ''}
                                 ${mode === 'sepia' ? 'bg-[#f4ecd8] text-[#5b4636]' : ''}
                                 ${mode === 'dark' ? 'bg-gray-800 text-white' : ''}
                                 ${mode === 'oled' ? 'bg-black text-gray-400' : ''}
                               `}
                             >
                               <span className="font-bold text-lg">Aa</span>
                             </button>
                           ))}
                        </div>
                    </div>
                    <div className="pt-8 border-t border-dashed border-[var(--glass-border)] text-center">
                        <p className="text-xs opacity-40 font-mono">TH157LE READER v2.1.0<br/>All data is stored locally.</p>
                    </div>
                 </div>
             </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10 animate-slide-up">
              {filteredBooks.map(book => (
                <div key={book.id} className="group flex flex-col gap-4 relative perspective">
                   {/* Cover */}
                   <div 
                     onClick={() => setPreviewBook(book)}
                     className="aspect-[2/3] w-full rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 group-hover:-translate-y-3 cursor-pointer overflow-hidden relative bg-gray-900 ring-1 ring-white/10"
                   >
                     {book.coverImage ? (
                        <img src={book.coverImage} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center p-4 text-center" style={{ background: `linear-gradient(135deg, ${book.coverColor}, #1e293b)` }}>
                            <span className="text-white font-serif font-bold opacity-80 mix-blend-overlay text-2xl">{book.title.charAt(0)}</span>
                        </div>
                     )}
                     
                     {/* Progress Bar */}
                     <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/40">
                       <div className="h-full bg-brand-500" style={{ width: `${book.progress}%` }}></div>
                     </div>
                     
                     {/* Badges */}
                     <div className="absolute top-2 right-2 flex gap-1">
                        {book.progress > 0 && (
                             <div className="px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-bold text-white border border-white/10">
                                 {book.progress}%
                             </div>
                        )}
                        {book.bookmarks.length > 0 && (
                            <div className="px-2 py-0.5 bg-brand-600/80 backdrop-blur-md rounded-lg text-[10px] font-bold text-white border border-white/10 flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-white"></span>
                                {book.bookmarks.length}
                            </div>
                        )}
                     </div>

                     {/* Fav Toggle */}
                     <button 
                       onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_FAVORITE', payload: book.id }); }}
                       className={`absolute top-2 left-2 p-2 rounded-full backdrop-blur-md transition-all ${book.isFavorite ? 'text-yellow-400 bg-black/40' : 'text-white/30 hover:text-white bg-black/20'}`}
                     >
                         <Icons.Star fill={book.isFavorite} />
                     </button>
                   </div>

                   {/* Info Below Card */}
                   <div className="px-1">
                       <h3 className="font-bold leading-tight line-clamp-2 text-sm mb-1 group-hover:text-brand-500 transition-colors">{book.title}</h3>
                       <p className="text-xs opacity-60 truncate font-medium">{book.author}</p>
                   </div>
                </div>
              ))}
            </div>
          )}

          {filteredBooks.length === 0 && activeTab !== 'stats' && activeTab !== 'settings' && (
             <div className="flex flex-col items-center justify-center py-32 opacity-30 animate-pulse">
               <div className="scale-150 mb-4"><Icons.Book /></div>
               <p className="font-bold text-xl">Библиотека пуста</p>
             </div>
          )}
        </div>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept=".txt,.md,.fb2,.epub"
        onChange={(e) => {
          if (e.target.files?.[0]) uploadBook(e.target.files[0]);
          e.target.value = '';
        }} 
      />

      {/* Book Info / Preview Modal */}
      {previewBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
           <div className="glass-panel w-full max-w-lg rounded-3xl p-8 shadow-2xl animate-slide-up border border-[var(--glass-border)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-32 opacity-20" style={{ background: `linear-gradient(180deg, ${previewBook.coverColor}, transparent)` }}></div>
              
              <button onClick={() => setPreviewBook(null)} className="absolute top-4 right-4 p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors z-10">
                <Icons.X />
              </button>

              <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-32 h-48 rounded-lg shadow-2xl mb-6 overflow-hidden bg-gray-800 ring-4 ring-white/10">
                     {previewBook.coverImage ? (
                        <img src={previewBook.coverImage} className="w-full h-full object-cover" />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${previewBook.coverColor}, #1e293b)` }}>
                            <span className="text-4xl text-white font-serif font-bold opacity-50">{previewBook.title.charAt(0)}</span>
                        </div>
                     )}
                  </div>

                  <h2 className="text-2xl font-black mb-1 leading-tight">{previewBook.title}</h2>
                  <p className="text-lg opacity-60 mb-6 font-serif italic">{previewBook.author}</p>

                  {/* Stats Row */}
                  <div className="flex gap-8 mb-8 text-xs font-bold uppercase tracking-wider opacity-70">
                      <div className="flex flex-col items-center gap-1">
                          <span className="text-brand-500 text-lg">{previewBook.totalPages}</span>
                          <span>Страниц</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                          <span className="text-brand-500 text-lg">{previewBook.progress}%</span>
                          <span>Прочитано</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                          <span className="text-brand-500 text-lg">{previewBook.bookmarks.length}</span>
                          <span>Закладок</span>
                      </div>
                  </div>

                  <div className="w-full space-y-3">
                      <button 
                        onClick={() => { dispatch({ type: 'OPEN_BOOK', payload: previewBook.id }); setPreviewBook(null); }}
                        className="w-full py-4 bg-brand-600 hover:bg-brand-500 text-white rounded-2xl font-bold shadow-lg shadow-brand-500/25 transition-transform active:scale-95"
                      >
                         {previewBook.progress > 0 ? 'Продолжить чтение' : 'Начать чтение'}
                      </button>
                      
                      <div className="grid grid-cols-2 gap-3">
                         <button 
                            onClick={() => setEditingBook(previewBook)}
                            className="py-3 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-xl font-bold text-sm transition-colors"
                         >
                            Редактировать
                         </button>
                         <button 
                            onClick={() => {
                                if(confirm('Удалить эту книгу?')) {
                                    dispatch({ type: 'DELETE_BOOK', payload: previewBook.id });
                                    setPreviewBook(null);
                                }
                            }}
                            className="py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl font-bold text-sm transition-colors"
                         >
                            Удалить
                         </button>
                      </div>
                  </div>
              </div>
           </div>
        </div>
      )}

      {/* Edit Modal (Reused) */}
      {editingBook && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in">
           <div className="theme-card w-full max-w-sm rounded-3xl p-8 shadow-2xl animate-slide-up border border-[var(--glass-border)]">
              <h2 className="text-xl font-bold mb-6">Редактировать метаданные</h2>
              <div className="space-y-4">
                 <div>
                    <label className="block text-xs uppercase opacity-50 mb-2 font-bold tracking-wider">Название</label>
                    <input 
                      className="w-full p-4 bg-black/5 dark:bg-white/5 rounded-2xl outline-none focus:ring-2 ring-brand-500 transition-all font-medium"
                      value={editingBook.title}
                      onChange={(e) => setEditingBook({...editingBook, title: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="block text-xs uppercase opacity-50 mb-2 font-bold tracking-wider">Автор</label>
                    <input 
                      className="w-full p-4 bg-black/5 dark:bg-white/5 rounded-2xl outline-none focus:ring-2 ring-brand-500 transition-all font-medium"
                      value={editingBook.author}
                      onChange={(e) => setEditingBook({...editingBook, author: e.target.value})}
                    />
                 </div>
                 <div className="flex gap-3 pt-4">
                    <button onClick={() => setEditingBook(null)} className="flex-1 py-3 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 font-bold text-sm">Отмена</button>
                    <button 
                      onClick={() => {
                          dispatch({ type: 'UPDATE_BOOK_META', payload: { id: editingBook.id, title: editingBook.title, author: editingBook.author } });
                          setEditingBook(null);
                          setPreviewBook(null);
                      }} 
                      className="flex-1 py-3 bg-brand-600 text-white rounded-xl font-bold text-sm"
                    >
                        Сохранить
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const MainLayout: React.FC = () => {
  const { state } = useReader();
  return (
    <div className="relative h-full w-full overflow-hidden transition-colors duration-500"
         style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      {state.view === 'library' ? <LibraryView /> : <ReaderView />}
      
      {state.isLoading && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-white/90 dark:bg-black/90 backdrop-blur-md animate-fade-in">
           <div className="flex flex-col items-center gap-6">
             <div className="w-16 h-16 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
             <p className="font-bold animate-pulse text-lg tracking-widest uppercase">Загрузка TH157LE</p>
           </div>
        </div>
      )}
    </div>
  );
}

const App: React.FC = () => {
  return (
    <ReaderProvider>
      <MainLayout />
    </ReaderProvider>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
