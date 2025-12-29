
import React, { useRef, useState, useEffect } from 'react';
import { useReader } from '../store/reader-context';
import { useGestures } from '../hooks/use-gestures';
import { QuoteExportService } from '../core/quote-service';
import { GoogleGenAI } from "@google/genai";
import { ReaderControls, Icons } from './UI';

const renderMarkdown = (text: string) => {
  if (!text) return { __html: '' };
  let html = text
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*)\*/gim, '<em>$1</em>')
    .replace(/\n/gim, '<br />');
  return { __html: html };
};

export const ReaderView: React.FC = () => {
  const { state, dispatch, activeBook } = useReader();
  const containerRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<{text: string, x: number, y: number} | null>(null);
  
  const [modalMode, setModalMode] = useState<'quote' | 'ai' | 'share' | 'bookmarks' | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<number>(0);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [quoteText, setQuoteText] = useState<string>('');

  useGestures(containerRef, {
    onSwipeLeft: () => dispatch({ type: 'NEXT_PAGE' }),
    onSwipeRight: () => dispatch({ type: 'PREV_PAGE' }),
    onTapLeft: () => dispatch({ type: 'PREV_PAGE' }),
    onTapRight: () => dispatch({ type: 'NEXT_PAGE' }),
    onTapCenter: () => dispatch({ type: 'TOGGLE_MENU' }),
  });

  const handleSelection = () => {
    setTimeout(() => {
        const sel = window.getSelection();
        if (sel && sel.toString().trim().length > 0) {
          const range = sel.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          if (state.isMenuOpen) dispatch({ type: 'SET_MENU', payload: false });
          
          setSelection({
              text: sel.toString(),
              x: rect.left + (rect.width / 2),
              y: rect.top - 10
          });
        } else {
            setSelection(null);
        }
    }, 10);
  };

  const handleBookmark = () => {
    if (!selection || !activeBook) return;
    const bookmark = {
      id: Math.random().toString(36).substring(2, 9),
      page: state.currentPageIndex,
      text: selection.text.substring(0, 100) + '...',
      createdAt: Date.now()
    };
    dispatch({ type: 'ADD_BOOKMARK', payload: bookmark });
    setSelection(null);
    // Visual feedback could be added here
  };

  const handleGenerateQuote = async (styleIndex = 0) => {
    if (!selection && !quoteText) return;
    if (!activeBook) return;

    const txt = selection ? selection.text : quoteText;
    setQuoteText(txt); 
    
    setLoading(true);
    setModalMode('quote');
    setSelectedStyle(styleIndex);
    
    const service = new QuoteExportService();
    const img = await service.generateQuoteImage(
      txt, 
      activeBook.author, 
      activeBook.title,
      state.settings.themeMode,
      styleIndex,
      state.currentPageIndex + 1
    );
    setGeneratedImage(img);
    setLoading(false);
    setSelection(null);
  };

  const handleAiExplain = async () => {
    if (!selection) return;
    setLoading(true);
    setModalMode('ai');
    setAiResponse(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Объясни этот текст в контексте книги: "${selection.text}"`
      });
      setAiResponse(response.text || "Нет ответа.");
    } catch (error) {
      setAiResponse("Ошибка AI. Проверьте ключ API.");
    } finally {
      setLoading(false);
      setSelection(null);
    }
  };

  const closeModal = () => {
    setModalMode(null);
    setGeneratedImage(null);
    setAiResponse(null);
  };

  if (!activeBook) return null;

  const content = activeBook.pages[state.currentPageIndex];
  const styles = ['Classic', 'Bold', 'Glass', 'Bookish', 'Neon', 'Type', 'Mag', 'Hand'];

  return (
    <div 
      ref={containerRef}
      onMouseUp={handleSelection}
      onTouchEnd={handleSelection}
      style={{ 
        backgroundColor: 'var(--bg-color)', 
        color: 'var(--text-color)' 
      }}
      className="fixed inset-0 h-full w-full flex flex-col overflow-hidden select-none transition-colors duration-300"
    >
      <ReaderControls 
        onShare={() => {
           setModalMode('share');
           setLoading(true);
           const s = new QuoteExportService();
           const progress = Math.round(((state.currentPageIndex+1)/activeBook.totalPages)*100);
           s.generateBookCard(activeBook.title, activeBook.author, progress, activeBook.coverColor).then(img => {
             setGeneratedImage(img);
             setLoading(false);
           });
        }}
        onBookmarks={() => setModalMode('bookmarks')}
      />

      <div className="flex-1 overflow-hidden relative z-0">
         {/* Bookmark ribbon if current page has bookmarks */}
         {activeBook.bookmarks.some(b => b.page === state.currentPageIndex) && (
            <div className="absolute top-0 right-6 z-10 text-brand-500 opacity-80 filter drop-shadow-md">
                <svg width="24" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            </div>
         )}

        <div className="h-full w-full overflow-y-auto no-scrollbar px-6 md:px-0 py-24">
          <div 
            className={`max-w-2xl mx-auto min-h-full animate-fade-in ${
                state.settings.fontFamily === 'sans' ? 'font-sans' : 
                state.settings.fontFamily === 'serif' ? 'font-serif' : 
                state.settings.fontFamily === 'mono' ? 'font-mono' : 'font-serif'
            }`}
            style={{ 
              fontSize: `${state.settings.fontSize}px`, 
              lineHeight: state.settings.lineHeight 
            }}
          >
            <div className="md-content whitespace-pre-wrap outline-none select-text pb-32"
                 dangerouslySetInnerHTML={renderMarkdown(content)} />
          </div>
        </div>

        {/* Click zones for desktop navigation */}
        <div className="hidden md:block absolute inset-y-0 left-0 w-32 cursor-w-resize z-10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
             onClick={() => dispatch({ type: 'PREV_PAGE' })} />
        <div className="hidden md:block absolute inset-y-0 right-0 w-32 cursor-e-resize z-10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
             onClick={() => dispatch({ type: 'NEXT_PAGE' })} />
      </div>

      <div className={`absolute bottom-6 w-full text-center text-xs opacity-40 font-mono pointer-events-none transition-opacity ${state.isMenuOpen ? 'opacity-0' : 'opacity-40'}`}>
        {state.currentPageIndex + 1} / {activeBook.totalPages}
      </div>

      {/* Enhanced Selection Menu */}
      {selection && (
        <div 
          className="fixed z-50 flex flex-col p-2 rounded-2xl glass-panel animate-slide-up shadow-2xl gap-1 min-w-[180px]"
          style={{ top: selection.y - 140, left: Math.min(Math.max(selection.x, 100), window.innerWidth - 100), transform: 'translateX(-50%)' }}
        >
          <button onClick={handleBookmark} className="flex items-center gap-3 p-3 hover:bg-brand-500/10 rounded-xl text-left transition-colors">
            <span className="text-yellow-500"><Icons.Save /></span>
            <span className="font-bold text-sm">Сохранить</span>
          </button>
          <div className="h-px bg-black/5 dark:bg-white/10 mx-2"></div>
          <button onClick={() => handleGenerateQuote(0)} className="flex items-center gap-3 p-3 hover:bg-brand-500/10 rounded-xl text-left transition-colors">
            <span className="text-brand-500"><Icons.Quote /></span>
            <span className="font-bold text-sm">Цитата</span>
          </button>
          <button onClick={handleAiExplain} className="flex items-center gap-3 p-3 hover:bg-brand-500/10 rounded-xl text-left transition-colors">
            <span className="text-emerald-500"><Icons.Sparkles /></span>
            <span className="font-bold text-sm">Объяснить AI</span>
          </button>
        </div>
      )}

      {/* Modals */}
      {modalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 relative flex flex-col items-center animate-slide-up shadow-2xl max-h-[85vh]">
            <button onClick={closeModal} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full opacity-60 transition-opacity hover:opacity-100">
              <Icons.X />
            </button>
            
            {loading ? (
                 <div className="py-20 flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm font-medium animate-pulse">Генерация...</span>
                 </div>
            ) : modalMode === 'ai' ? (
                <div className="w-full flex flex-col h-full overflow-hidden">
                    <h3 className="font-bold text-xl mb-4 flex items-center gap-2 flex-none"><span className="text-emerald-500"><Icons.Sparkles/></span> AI Анализ</h3>
                    <div className="flex-1 overflow-y-auto no-scrollbar bg-black/5 dark:bg-white/5 p-4 rounded-2xl">
                        <div 
                          className="prose dark:prose-invert text-sm leading-relaxed" 
                          dangerouslySetInnerHTML={renderMarkdown(aiResponse || '')}
                        />
                    </div>
                </div>
            ) : modalMode === 'bookmarks' ? (
                <div className="w-full flex flex-col h-full overflow-hidden">
                    <h3 className="font-bold text-xl mb-4 flex items-center gap-2 flex-none"><Icons.Bookmark fill/> Закладки</h3>
                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
                        {activeBook.bookmarks.length === 0 ? (
                            <div className="text-center py-10 opacity-50">Нет закладок</div>
                        ) : activeBook.bookmarks.map(b => (
                            <div key={b.id} className="p-4 bg-black/5 dark:bg-white/5 rounded-xl hover:bg-black/10 transition-colors cursor-pointer group relative"
                                 onClick={() => { dispatch({ type: 'SET_PAGE', payload: b.page }); closeModal(); }}>
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-xs font-bold uppercase opacity-50">Стр. {b.page + 1}</span>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); dispatch({ type: 'REMOVE_BOOKMARK', payload: b.id }); }}
                                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
                                    >
                                        <Icons.Trash />
                                    </button>
                                </div>
                                <p className="text-sm line-clamp-3 italic opacity-90">{b.text || "Закладка на странице"}</p>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="w-full flex flex-col gap-6">
                    <h3 className="font-bold text-xl text-center">{modalMode === 'quote' ? 'Создание цитаты' : 'Поделиться книгой'}</h3>
                    
                    {generatedImage && (
                      <div className="relative group w-full aspect-square rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-gray-900">
                        <img src={generatedImage} className="w-full h-full object-contain" />
                      </div>
                    )}

                    {modalMode === 'quote' && (
                      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar px-1">
                         {styles.map((name, idx) => (
                           <button
                             key={name}
                             onClick={() => handleGenerateQuote(idx)}
                             className={`flex-none px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border
                               ${selectedStyle === idx 
                                 ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-500/20 scale-105' 
                                 : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-500 dark:text-gray-400'}`}
                           >
                             {name}
                           </button>
                         ))}
                      </div>
                    )}

                    {generatedImage && (
                        <div className="grid grid-cols-2 gap-3">
                            <a href={generatedImage} download="th157le-share.png" className="w-full py-3 bg-white/10 hover:bg-white/20 text-current rounded-xl text-center font-bold text-sm transition-colors">
                              Скачать PNG
                            </a>
                            <button className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-500/30 transition-all">
                              Поделиться
                            </button>
                        </div>
                    )}
                </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
