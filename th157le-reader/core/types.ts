
export type FontFamily = 'sans' | 'serif' | 'mono' | 'display' | 'cinzel' | 'oswald' | 'hand' | 'lora' | 'spectral' | 'slab';
export type ThemeMode = 'light' | 'dark' | 'sepia' | 'oled';

export interface IReaderSettings {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number; // in em
  fontFamily: FontFamily;
  themeMode: ThemeMode;
  pageMargins: number; // in px
}

export interface IBookmark {
  id: string;
  page: number;
  text?: string;
  createdAt: number;
  note?: string;
}

export interface IBook {
  id: string; // UUID
  title: string;
  author: string;
  content: string; 
  pages: string[];
  totalPages: number;
  addedAt: number;
  coverColor: string;
  coverImage?: string; // Base64 or Blob URL
  format: 'txt' | 'epub' | 'fb2' | 'md';
  progress: number; // 0 to 100
  bookmarks: IBookmark[]; 
  isGuide?: boolean;
  isFavorite?: boolean; 
}

export interface ISelectionData {
  text: string;
  rect: DOMRect | null;
}

export interface IParser {
  parse(file: File): Promise<IBook>;
  accepts(file: File): boolean;
}
