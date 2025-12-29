
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { IBook, IReaderSettings, IBookmark } from '../core/types';
import { ParserFactory } from '../core/parser';

type ViewMode = 'library' | 'reader';

interface ReaderState {
  view: ViewMode;
  library: IBook[];
  activeBookId: string | null;
  currentPageIndex: number;
  settings: IReaderSettings;
  isLoading: boolean;
  isMenuOpen: boolean;
}

type Action =
  | { type: 'ADD_BOOK'; payload: IBook }
  | { type: 'OPEN_BOOK'; payload: string }
  | { type: 'DELETE_BOOK'; payload: string }
  | { type: 'UPDATE_BOOK_META'; payload: { id: string; title: string; author: string } }
  | { type: 'TOGGLE_FAVORITE'; payload: string }
  | { type: 'CLOSE_BOOK' }
  | { type: 'NEXT_PAGE' }
  | { type: 'PREV_PAGE' }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'ADD_BOOKMARK'; payload: IBookmark }
  | { type: 'REMOVE_BOOKMARK'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<IReaderSettings> }
  | { type: 'TOGGLE_MENU' }
  | { type: 'SET_MENU'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'INIT_LIBRARY'; payload: IBook[] };

const initialState: ReaderState = {
  view: 'library',
  library: [],
  activeBookId: null,
  currentPageIndex: 0,
  isLoading: true,
  isMenuOpen: true,
  settings: {
    fontSize: 18,
    lineHeight: 1.6,
    fontFamily: 'serif',
    themeMode: 'light',
    letterSpacing: 0,
    pageMargins: 20
  }
};

const ReaderContext = createContext<{
  state: ReaderState;
  dispatch: React.Dispatch<Action>;
  uploadBook: (file: File) => Promise<void>;
  activeBook: IBook | null;
} | null>(null);

const saveLib = (lib: IBook[]) => localStorage.setItem('th157le-library', JSON.stringify(lib));

function readerReducer(state: ReaderState, action: Action): ReaderState {
  switch (action.type) {
    case 'INIT_LIBRARY':
      return { ...state, library: action.payload, isLoading: false };
      
    case 'ADD_BOOK': {
      if (state.library.some(b => b.title === action.payload.title && b.content.length === action.payload.content.length)) {
          return { ...state, isLoading: false }; 
      }
      const newLib = [action.payload, ...state.library];
      saveLib(newLib);
      return { ...state, library: newLib, isLoading: false };
    }

    case 'DELETE_BOOK': {
      const filteredLib = state.library.filter(b => b.id !== action.payload);
      saveLib(filteredLib);
      return { ...state, library: filteredLib };
    }

    case 'UPDATE_BOOK_META': {
      const updatedLib = state.library.map(b => 
        b.id === action.payload.id ? { ...b, title: action.payload.title, author: action.payload.author } : b
      );
      saveLib(updatedLib);
      return { ...state, library: updatedLib };
    }

    case 'TOGGLE_FAVORITE': {
      const updatedLib = state.library.map(b => 
        b.id === action.payload ? { ...b, isFavorite: !b.isFavorite } : b
      );
      saveLib(updatedLib);
      return { ...state, library: updatedLib };
    }

    case 'OPEN_BOOK': {
      const book = state.library.find(b => b.id === action.payload);
      let page = 0;
      if (book && book.progress > 0) {
          page = Math.floor((book.progress / 100) * book.totalPages);
          if (page >= book.totalPages) page = book.totalPages - 1;
      }
      return { 
        ...state, 
        activeBookId: action.payload, 
        view: 'reader', 
        currentPageIndex: page,
        isMenuOpen: true 
      };
    }

    case 'CLOSE_BOOK': {
      const closingBook = state.library.find(b => b.id === state.activeBookId);
      if (closingBook) {
        const progress = Math.round(((state.currentPageIndex + 1) / closingBook.totalPages) * 100);
        const updatedLib = state.library.map(b => b.id === closingBook.id ? { ...b, progress } : b);
        saveLib(updatedLib);
        return { ...state, activeBookId: null, view: 'library', library: updatedLib };
      }
      return { ...state, activeBookId: null, view: 'library' };
    }

    case 'NEXT_PAGE': {
      const book = state.library.find(b => b.id === state.activeBookId);
      if (!book || state.currentPageIndex >= book.totalPages - 1) return state;
      return { ...state, currentPageIndex: state.currentPageIndex + 1 };
    }

    case 'PREV_PAGE':
       if (state.currentPageIndex <= 0) return state;
      return { ...state, currentPageIndex: state.currentPageIndex - 1 };

    case 'SET_PAGE':
      return { ...state, currentPageIndex: action.payload };

    case 'ADD_BOOKMARK': {
      if (!state.activeBookId) return state;
      const updatedLib = state.library.map(b => {
        if (b.id === state.activeBookId) {
          return { 
            ...b, 
            bookmarks: [...b.bookmarks, action.payload].sort((a,b) => a.page - b.page) 
          };
        }
        return b;
      });
      saveLib(updatedLib);
      return { ...state, library: updatedLib };
    }

    case 'REMOVE_BOOKMARK': {
      if (!state.activeBookId) return state;
      const updatedLib = state.library.map(b => {
        if (b.id === state.activeBookId) {
          return { ...b, bookmarks: b.bookmarks.filter(bm => bm.id !== action.payload) };
        }
        return b;
      });
      saveLib(updatedLib);
      return { ...state, library: updatedLib };
    }

    case 'UPDATE_SETTINGS':
      const newSettings = { ...state.settings, ...action.payload };
      localStorage.setItem('th157le-settings', JSON.stringify(newSettings));
      return { ...state, settings: newSettings };

    case 'TOGGLE_MENU':
      return { ...state, isMenuOpen: !state.isMenuOpen };

    case 'SET_MENU':
      return { ...state, isMenuOpen: action.payload };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
}

export const ReaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(readerReducer, initialState);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('th157le-settings');
      if (savedSettings) dispatch({ type: 'UPDATE_SETTINGS', payload: JSON.parse(savedSettings) });

      const savedLibrary = localStorage.getItem('th157le-library');
      if (savedLibrary) {
        dispatch({ type: 'INIT_LIBRARY', payload: JSON.parse(savedLibrary) });
      } else {
        const factory = new ParserFactory();
        const samples = factory.getSampleBooks();
        dispatch({ type: 'INIT_LIBRARY', payload: samples });
        saveLib(samples);
      }
    } catch (e) {
      console.error(e);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.className = ''; 
    root.classList.add(state.settings.themeMode);
  }, [state.settings.themeMode]);

  const uploadBook = async (file: File) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const factory = new ParserFactory();
      const book = await factory.parseFile(file);
      dispatch({ type: 'ADD_BOOK', payload: book });
    } catch (e) {
      console.error(e);
      alert('Ошибка: ' + (e as Error).message);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const activeBook = state.library.find(b => b.id === state.activeBookId) || null;

  return (
    <ReaderContext.Provider value={{ state, dispatch, uploadBook, activeBook }}>
      {children}
    </ReaderContext.Provider>
  );
};

export const useReader = () => {
  const ctx = useContext(ReaderContext);
  if (!ctx) throw new Error("useReader missing");
  return ctx;
};
