
type ThemeMode = 'light' | 'dark' | 'sepia' | 'oled';

interface QuoteMeta {
  title: string;
  author: string;
  text: string;
  theme: ThemeMode;
  page?: number;
  customHeader?: string;
}

interface Palette {
  bg: string | string[];
  text: string;
  subText: string;
  accent: string;
  border: string;
  overlay: string;
}

export class QuoteExportService {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d')!;
  }

  private getPalette(theme: ThemeMode): Palette {
    switch (theme) {
      case 'dark':
        return {
          bg: ['#0f172a', '#1e293b'],
          text: '#f8fafc',
          subText: '#94a3b8',
          accent: '#8b5cf6',
          border: 'rgba(255,255,255,0.1)',
          overlay: 'rgba(0,0,0,0.3)'
        };
      case 'oled':
        return {
          bg: '#000000',
          text: '#e5e5e5',
          subText: '#737373',
          accent: '#ffffff',
          border: 'rgba(255,255,255,0.2)',
          overlay: 'rgba(0,0,0,0.5)'
        };
      case 'sepia':
        return {
          bg: ['#f4ecd8', '#eaddc5'],
          text: '#433422',
          subText: '#786248',
          accent: '#8b4513',
          border: 'rgba(67, 52, 34, 0.1)',
          overlay: 'rgba(67, 52, 34, 0.05)'
        };
      case 'light':
      default:
        return {
          bg: ['#ffffff', '#f8fafc'],
          text: '#1e293b',
          subText: '#64748b',
          accent: '#7c3aed',
          border: 'rgba(0,0,0,0.1)',
          overlay: 'rgba(255,255,255,0.5)'
        };
    }
  }

  // --- Style Engines (0-7) ---

  // 0. Minimalist (Classic)
  private drawMinimalist(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    this.fillBackground(w, h, palette.bg);
    
    this.ctx.font = '200px "Merriweather"';
    this.ctx.fillStyle = palette.accent;
    this.ctx.globalAlpha = 0.1;
    this.ctx.textAlign = 'center';
    this.ctx.fillText('“', w/2, 250);
    this.ctx.globalAlpha = 1.0;

    this.ctx.font = 'italic 500 48px "Merriweather"';
    this.ctx.fillStyle = palette.text;
    this.ctx.textBaseline = 'middle';
    this.wrapText(meta.text, w/2, h/2 - 50, w - 200, 75);

    this.ctx.font = '700 30px "Inter"';
    this.ctx.fillStyle = palette.subText;
    this.ctx.fillText(`— ${meta.author}`, w/2, h - 220);

    this.drawFooter(w, h, palette, meta);
  }

  // 1. Bold (Modern Sans)
  private drawBold(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    const bg = Array.isArray(palette.bg) ? palette.bg[0] : palette.bg;
    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, w, h);

    const margin = 100;
    
    // Header
    this.ctx.font = '900 140px "Oswald"';
    this.ctx.fillStyle = palette.accent;
    this.ctx.globalAlpha = 0.08;
    this.ctx.textAlign = 'right';
    this.ctx.fillText(meta.customHeader || "QUOTE", w - 50, 150);
    this.ctx.globalAlpha = 1.0;

    this.ctx.fillStyle = palette.accent;
    this.ctx.fillRect(margin - 40, margin + 50, 12, h - (margin * 2.5));

    this.ctx.textAlign = 'left';
    this.ctx.font = '800 56px "Inter"';
    this.ctx.fillStyle = palette.text;
    this.ctx.textBaseline = 'top';
    
    const lines = this.getLines(meta.text, w - (margin * 2) - 40);
    let y = margin + 120;
    lines.forEach(line => {
      this.ctx.fillText(line, margin, y);
      y += 70;
    });

    y += 50;
    this.ctx.font = '500 34px "Inter"';
    this.ctx.fillStyle = palette.subText;
    this.ctx.fillText(meta.author.toUpperCase(), margin, y);
    
    this.ctx.font = '400 24px "Inter"';
    this.ctx.fillStyle = palette.accent;
    this.ctx.fillText(`Page ${meta.page || '?'}`, margin, h - 80);
  }

  // 2. Glass (Card)
  private drawGlass(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    this.fillBackground(w, h, palette.bg);
    this.drawOrb(w * 0.8, h * 0.2, 400, palette.accent);
    this.drawOrb(w * 0.2, h * 0.8, 300, palette.subText);

    const m = 80;
    this.ctx.save();
    this.roundRect(m, m, w - m*2, h - m*2, 40);
    this.ctx.fillStyle = meta.theme === 'light' ? 'rgba(255,255,255,0.6)' : 'rgba(30,41,59,0.6)';
    this.ctx.fill();
    this.ctx.strokeStyle = palette.border;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.restore();

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    this.ctx.font = 'italic 500 46px "Merriweather"';
    this.ctx.fillStyle = palette.text;
    this.wrapText(meta.text, w/2, h/2 - 40, w - m*3, 70);

    this.ctx.font = '600 24px "Inter"';
    this.ctx.fillStyle = palette.subText;
    this.ctx.fillText(`${meta.author} • ${meta.title}`, w/2, h - m - 60);
  }

  // 3. Bookish (Paper)
  private drawBookish(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    // Force paper texture color even in other themes if style demands, 
    // but request asks to support themes.
    // Sepia is perfect here. Light is paper. Dark/Oled needs to look like "Dark Mode E-Reader" or "Black Paper".
    
    this.fillBackground(w, h, palette.bg);
    const m = 120;
    
    // Divider
    this.ctx.strokeStyle = palette.border;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(w/2 - 100, 180);
    this.ctx.lineTo(w/2 + 100, 180);
    this.ctx.stroke();

    this.ctx.textAlign = 'center';
    this.ctx.font = 'bold 24px "Cinzel"';
    this.ctx.fillStyle = palette.subText;
    this.ctx.fillText(meta.customHeader || "TH157LE LIBRARY", w/2, 140);

    this.ctx.font = '400 50px "Playfair Display"';
    this.ctx.fillStyle = palette.text;
    this.ctx.textBaseline = 'top';
    const lines = this.getLines(meta.text, w - m*2);
    let y = 300;
    lines.forEach(line => {
        this.ctx.fillText(line, w/2, y);
        y += 80;
    });

    this.ctx.font = 'italic 30px "Playfair Display"';
    this.ctx.fillStyle = palette.accent;
    this.ctx.fillText(`— ${meta.author}`, w/2, y + 40);

    this.ctx.font = '20px "Cinzel"';
    this.ctx.fillStyle = palette.subText;
    this.ctx.fillText(`P. ${meta.page || 1}`, w/2, h - 100);
  }

  // 4. Neon (Dark) / Ink (Sepia) / Vivid (Light)
  private drawAbstract(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    // If Sepia, we don't want Neon. We want "Ink Stamp".
    if (meta.theme === 'sepia') {
        this.fillBackground(w, h, palette.bg);
        this.ctx.font = '900 180px "Oswald"';
        this.ctx.fillStyle = 'rgba(67, 52, 34, 0.08)';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(meta.customHeader || "QUOTE", w/2, h/2 + 60);
        
        this.ctx.font = '700 54px "Inter"';
        this.ctx.fillStyle = palette.text;
        this.ctx.textAlign = 'center';
        this.wrapText(meta.text, w/2, h/2, w - 200, 75);
        return;
    }

    // Dark/OLED/Light -> Modern Digital Look
    const isLight = meta.theme === 'light';
    this.ctx.fillStyle = isLight ? '#ffffff' : '#000000';
    this.ctx.fillRect(0,0,w,h);

    this.drawOrb(w/2, h/2, 500, palette.accent);
    this.drawOrb(w, 0, 400, isLight ? '#3b82f6' : '#1d4ed8');

    this.ctx.fillStyle = isLight ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)';
    this.ctx.fillRect(0,0,w,h);

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    this.ctx.save();
    this.ctx.translate(w/2, h/2);
    this.ctx.rotate(-Math.PI / 12);
    this.ctx.font = '900 160px "Inter"';
    this.ctx.strokeStyle = palette.text;
    this.ctx.lineWidth = 2;
    this.ctx.strokeText(meta.customHeader || "QUOTE", 0, 0);
    this.ctx.restore();

    this.ctx.font = '700 52px "Inter"';
    this.ctx.fillStyle = palette.text;
    if (!isLight) {
        this.ctx.shadowColor = palette.accent;
        this.ctx.shadowBlur = 25;
    }
    this.wrapText(meta.text, w/2, h/2, w - 200, 75);
    this.ctx.shadowBlur = 0;

    this.ctx.font = '24px "Fira Code"';
    this.ctx.fillStyle = palette.subText;
    this.ctx.fillText(`// ${meta.author} [${meta.page}]`, w/2, h - 80);
  }

  // 5. Typewriter (Mono)
  private drawTypewriter(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    this.fillBackground(w, h, palette.bg);
    
    // Border frame
    this.ctx.strokeStyle = palette.text;
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(60, 60, w-120, h-120);

    this.ctx.textAlign = 'left';
    this.ctx.font = '400 42px "Fira Code"';
    this.ctx.fillStyle = palette.text;
    
    const lines = this.getLines(meta.text, w - 240);
    let y = 200;
    
    lines.forEach((line, i) => {
        // Typing cursor effect on last line? No, static image.
        this.ctx.fillText(line, 120, y);
        y += 70;
    });

    y += 60;
    this.ctx.fillStyle = palette.accent;
    this.ctx.fillText(`> ${meta.author}`, 120, y);
    this.ctx.fillText(`> ${meta.title}, p.${meta.page}`, 120, y + 60);
    
    // Date stamp
    this.ctx.textAlign = 'right';
    this.ctx.font = '400 24px "Fira Code"';
    this.ctx.fillStyle = palette.subText;
    this.ctx.fillText(new Date().toLocaleDateString(), w - 120, h - 90);
  }

  // 6. Magazine (Big Letter)
  private drawMagazine(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    this.fillBackground(w, h, palette.bg);

    const firstChar = meta.text.charAt(0);
    const restText = meta.text.slice(1);

    // Giant Drop Cap background
    this.ctx.font = 'bold 600px "Playfair Display"';
    this.ctx.fillStyle = palette.accent;
    this.ctx.globalAlpha = 0.15;
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(firstChar, -50, -50);
    this.ctx.globalAlpha = 1.0;

    const m = 100;
    this.ctx.fillStyle = palette.text;
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';
    this.ctx.font = '400 52px "Playfair Display"';
    
    // Manual first line indentation to account for drop cap visually if we wanted, 
    // but for stability let's just wrap normally.
    const lines = this.getLines(meta.text, w - m*2);
    let y = h/2 - (lines.length * 70)/2;

    lines.forEach(line => {
      this.ctx.fillText(line, m, y);
      y += 70;
    });

    // Vertical line author
    this.ctx.save();
    this.ctx.translate(w - 60, h/2);
    this.ctx.rotate(Math.PI / 2);
    this.ctx.textAlign = 'center';
    this.ctx.font = 'bold 24px "Inter"';
    this.ctx.fillStyle = palette.accent;
    this.ctx.fillText(`${meta.author} — ${meta.title}`, 0, 0);
    this.ctx.restore();
  }

  // 7. Handwritten (Notes)
  private drawHandwritten(w: number, h: number, palette: Palette, meta: QuoteMeta) {
    if (meta.theme === 'light' || meta.theme === 'sepia') {
       this.ctx.fillStyle = meta.theme === 'sepia' ? '#f4ecd8' : '#ffffff';
       this.ctx.fillRect(0,0,w,h);
       // Grid lines
       this.ctx.strokeStyle = meta.theme === 'sepia' ? 'rgba(0,0,0,0.05)' : '#e5e7eb';
       this.ctx.lineWidth = 2;
       for(let i=0; i<h; i+=60) {
           this.ctx.beginPath();
           this.ctx.moveTo(0, i);
           this.ctx.lineTo(w, i);
           this.ctx.stroke();
       }
    } else {
        this.fillBackground(w, h, palette.bg);
    }

    this.ctx.font = '400 64px "Caveat"';
    this.ctx.fillStyle = palette.text;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    // Rotate slightly for realism
    this.ctx.save();
    this.ctx.translate(w/2, h/2);
    this.ctx.rotate(-0.02);
    this.wrapText(meta.text, 0, -20, w - 200, 80);
    this.ctx.restore();

    this.ctx.font = '700 40px "Caveat"';
    this.ctx.fillStyle = palette.accent;
    this.ctx.fillText(`~ ${meta.author}`, w/2, h - 200);
  }

  // --- Main Public Method ---
  
  async generateQuoteImage(
    text: string, 
    author: string,
    title: string,
    themeMode: ThemeMode,
    styleIndex: number = 0,
    page?: number,
    customHeader?: string
  ): Promise<string> {
    const size = 1080;
    this.canvas.width = size;
    this.canvas.height = size;
    const palette = this.getPalette(themeMode);
    const meta: QuoteMeta = { 
        text, 
        author, 
        title, 
        theme: themeMode, 
        page, 
        customHeader: customHeader?.trim() ? customHeader : undefined 
    };

    switch (styleIndex) {
      case 1: this.drawBold(size, size, palette, meta); break;
      case 2: this.drawGlass(size, size, palette, meta); break;
      case 3: this.drawBookish(size, size, palette, meta); break;
      case 4: this.drawAbstract(size, size, palette, meta); break;
      case 5: this.drawTypewriter(size, size, palette, meta); break;
      case 6: this.drawMagazine(size, size, palette, meta); break;
      case 7: this.drawHandwritten(size, size, palette, meta); break;
      case 0: 
      default: this.drawMinimalist(size, size, palette, meta); break;
    }

    return this.canvas.toDataURL('image/png');
  }

  // --- Book Card ---
  async generateBookCard(title: string, author: string, progress: number, color: string, customHeader?: string): Promise<string> {
    const w = 1080;
    const h = 1350; 
    this.canvas.width = w;
    this.canvas.height = h;

    const grad = this.ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0,0,w,h);

    this.drawOrb(w * 0.8, h * 0.2, 400, color);
    this.drawOrb(w * 0.2, h * 0.8, 300, '#ffffff');

    const cardM = 120;
    this.ctx.save();
    this.roundRect(cardM, cardM, w - cardM*2, h - cardM*2, 40);
    this.ctx.fillStyle = 'rgba(255,255,255,0.08)';
    this.ctx.fill();
    this.ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.restore();

    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#fff';
    
    // User custom title or Book Title
    const displayTitle = customHeader?.trim() ? customHeader : title;
    
    this.ctx.font = 'bold 70px "Merriweather"';
    this.wrapText(displayTitle!, w/2, h/2 - 100, w - cardM*3, 80);
    
    this.ctx.font = '40px "Inter"';
    this.ctx.fillStyle = 'rgba(255,255,255,0.7)';
    this.ctx.fillText(author, w/2, h/2 + 100);

    const cy = h - 350;
    this.ctx.beginPath();
    this.ctx.arc(w/2, cy, 80, 0, Math.PI*2);
    this.ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    this.ctx.lineWidth = 10;
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(w/2, cy, 80, -Math.PI/2, (-Math.PI/2) + (Math.PI*2 * (progress/100)));
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 10;
    this.ctx.stroke();

    this.ctx.font = 'bold 36px "Fira Code"';
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText(`${progress}%`, w/2, cy + 12);
    return this.canvas.toDataURL('image/png');
  }

  // --- Helpers ---

  private drawFooter(w: number, h: number, palette: Palette, meta: QuoteMeta) {
      this.ctx.font = '20px "Inter"';
      this.ctx.fillStyle = palette.accent;
      this.ctx.fillText((meta.customHeader || meta.title).toUpperCase(), w/2, h - 100);
  }

  private fillBackground(w: number, h: number, bg: string | string[]) {
    if (Array.isArray(bg)) {
        const grad = this.ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, bg[0]);
        grad.addColorStop(1, bg[1]);
        this.ctx.fillStyle = grad;
    } else {
        this.ctx.fillStyle = bg;
    }
    this.ctx.fillRect(0, 0, w, h);
  }

  private drawOrb(x: number, y: number, r: number, color: string) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(x, y, r, 0, Math.PI * 2);
      this.ctx.fillStyle = color;
      this.ctx.filter = 'blur(80px)';
      this.ctx.globalAlpha = 0.4;
      this.ctx.fill();
      this.ctx.restore();
  }

  private getLines(text: string, maxWidth: number): string[] {
      const words = text.split(' ');
      let lines = [];
      let currentLine = words[0];

      for (let i = 1; i < words.length; i++) {
          const width = this.ctx.measureText(currentLine + " " + words[i]).width;
          if (width < maxWidth) {
              currentLine += " " + words[i];
          } else {
              lines.push(currentLine);
              currentLine = words[i];
          }
      }
      lines.push(currentLine);
      if (lines.length > 8) {
          lines = lines.slice(0, 8);
          lines[lines.length - 1] += "...";
      }
      return lines;
  }

  private wrapText(text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
      const lines = this.getLines(text, maxWidth);
      const blockHeight = lines.length * lineHeight;
      const startY = y - (blockHeight / 2);

      lines.forEach((line, i) => {
          this.ctx.fillText(line, x, startY + (i * lineHeight));
      });
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.arcTo(x + w, y, x + w, y + h, r);
    this.ctx.arcTo(x + w, y + h, x, y + h, r);
    this.ctx.arcTo(x, y + h, x, y, r);
    this.ctx.arcTo(x, y, x + w, y, r);
    this.ctx.closePath();
  }
}
