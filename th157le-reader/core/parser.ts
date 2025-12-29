
import { IBook, IParser } from './types';

// Optimized for mobile/desktop readability balance
const CHARS_PER_PAGE = 2200; 

function paginateText(text: string): string[] {
  const pages: string[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    if (remaining.length <= CHARS_PER_PAGE) {
      pages.push(remaining.trim());
      break;
    }
    
    // Smart split priority: Double Newline > Newline > Space
    let splitIndex = -1;
    const lastDoubleNewLine = remaining.lastIndexOf('\n\n', CHARS_PER_PAGE);
    
    if (lastDoubleNewLine > CHARS_PER_PAGE * 0.7) {
        splitIndex = lastDoubleNewLine;
    } else {
        const lastNewLine = remaining.lastIndexOf('\n', CHARS_PER_PAGE);
        if (lastNewLine > CHARS_PER_PAGE * 0.7) {
            splitIndex = lastNewLine;
        } else {
            const lastSpace = remaining.lastIndexOf(' ', CHARS_PER_PAGE);
            splitIndex = (lastSpace > CHARS_PER_PAGE * 0.6) ? lastSpace : CHARS_PER_PAGE;
        }
    }

    pages.push(remaining.substring(0, splitIndex).trim());
    remaining = remaining.substring(splitIndex).trim();
  }
  return pages;
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

function getRandomColor(): string {
  const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#0891b2', '#7c3aed'];
  return colors[Math.floor(Math.random() * colors.length)];
}

// --- CONTENT GENERATION ---

const GUIDE_TEXT = `# TH157LE-READER: Руководство

## Добро пожаловать
Это приложение создано для тех, кто ценит комфортное чтение и современные технологии. Здесь нет ничего лишнего — только вы и книга.

### Основные возможности
1. **Умная библиотека**: Просто перетащите файлы (EPUB, FB2, TXT) в окно браузера, и они мгновенно добавятся в вашу коллекцию.
2. **AI-Ассистент**: Выделите любой непонятный фрагмент текста и нажмите кнопку "Объяснить". Искусственный интеллект проанализирует контекст и даст развернутый комментарий.
3. **Эстетичные цитаты**: Создавайте красивые карточки с цитатами в один клик. Доступно 8 уникальных стилей, от классики до неона.
4. **Закладки 2.0**: Сохраняйте не просто страницы, а конкретные мысли. Добавляйте свои заметки к закладкам.

### Навигация
* **Тап по центру**: Меню управления
* **Тап слева/справа**: Перелистывание
* **Свайпы**: Естественная навигация
* **Двойной тап**: Быстрая закладка

### Приватность
Все ваши книги и данные хранятся исключительно в браузере. Мы не загружаем их на сервер.

Приятного чтения!
Команда TH157LE
`;

const PRINCE_TEXT = `# Маленький принц
## Антуан де Сент-Экзюпери

### Глава 1

Шесть лет тому назад мне пришлось сделать вынужденную посадку в Сахаре. Что-то сломалось в моторе моего самолета. Со мной не было ни механика, ни пассажиров, и я решил, что попробую сам все починить, хоть это и было очень трудно. Я должен был исправить мотор или погибнуть. Воды у меня было едва на неделю.

Итак, в первый вечер я уснул на песке в пустыне, где на тысячи миль вокруг не было никакого жилья. Человек, потерпевший кораблекрушение и затерянный в океане на плоту, и тот был бы не так одинок. Вообразите же мое удивление, когда на рассвете меня разбудил чей-то тоненький голосок. Он сказал:
— Пожалуйста... нарисуй мне барашка!
— А?..
— Нарисуй мне барашка...

Я вскочил, точно надо мною грянул гром. Протер глаза. Осмотрелся. И увидел маленького человечка, который стоял и серьезно меня разглядывал. Вот лучший его портрет, какой мне удалось нарисовать потом. Но на моем рисунке он, конечно, далеко не так хорош, как был на самом деле. Это не моя вина. Когда мне было шесть лет, взрослые убедили меня, что художник из меня не выйдет, и я ничего не научился рисовать, кроме удавов — снаружи и изнутри.

### Глава 2

Уж я-то знаю: планета, с которой он прилетел, едва ли больше дома!

Это меня не слишком удивило. Я знал, что, кроме таких больших планет, как Земля, Юпитер, Марс, Венера, которым дали имена, есть еще сотни других, и среди них такие маленькие, что их даже в телескоп трудно разглядеть. Когда астроном открывает такую планетку, он дает ей не имя, а номер. Называет, например: "астероид 3251".

У меня есть серьезные основания полагать, что Маленький принц прилетел с планетки, которая называется "астероид Б-612". Этот астероид был замечен в телескоп лишь один раз, в 1909 году, одним турецким астрономом.
`;

const ORWELL_TEXT = `# 1984
## Джордж Оруэлл

### Часть первая

Был холодный ясный апрельский день, и часы пробили тринадцать. Уткнув подбородок в грудь, чтобы спастись от злого ветра, Уинстон Смит торопливо шмыгнул за стеклянную дверь жилого дома «Победа», но все-таки впустил за собой вихрь зернистой пыли.

В вестибюле пахло вареной капустой и старыми половиками. Против входа на стене висел цветной плакат, слишком большой для помещения. На плакате было изображено только огромное лицо, больше метра в ширину: лицо человека лет сорока пяти, с густыми черными усами и грубо пролепленными чертами. Уинстон направился к лестнице. К лифту не стоило и подходить. Он даже в лучшие времена редко работал, а теперь, в дневные часы, электричество вообще отключали. Действовал режим экономии — готовились к Неделе ненависти. 

Квартира была на седьмом этаже. Уинстону, тридцати девяти лет от роду, с варикозной язвой на правой лодыжке, подниматься приходилось медленно и несколько раз отдыхать. На каждой площадке со стены глядело все то же лицо. Портрет был выполнен так, что, куда бы ты ни стал, глаза тебя не отпускали. СТАРШИЙ БРАТ СМОТРИТ НА ТЕБЯ — гласила подпись.

В квартире сочный голос читал сыфры: что-то о производстве чугуна. Голос шел из прямоугольной металлической пластины, похожей на мутное зеркало, вделанной в стену справа. Уинстон повернул ручку, голос ослаб, но слова были слышны по-прежнему.
`;

// --- PARSERS ---

class TextParser implements IParser {
  accepts(file: File): boolean {
    return file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt');
  }

  async parse(file: File): Promise<IBook> {
    const text = await file.text();
    const pages = paginateText(text);
    return {
      id: generateId(),
      title: file.name.replace(/\.(txt|md)$/i, ''),
      author: 'Unknown Author',
      content: text,
      pages,
      totalPages: pages.length,
      addedAt: Date.now(),
      coverColor: getRandomColor(),
      format: file.name.endsWith('.md') ? 'md' : 'txt',
      progress: 0,
      bookmarks: [],
      isFavorite: false
    };
  }
}

class FB2Parser implements IParser {
  accepts(file: File): boolean {
    return file.name.toLowerCase().endsWith('.fb2');
  }

  async parse(file: File): Promise<IBook> {
    const text = await file.text();
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(text, "text/xml");

    const get = (tag: string) => xmlDoc.querySelector(tag)?.textContent || '';
    
    let title = get('book-title') || file.name.replace('.fb2', '');
    let author = `${get('first-name')} ${get('last-name')}`.trim();
    if (!author || author === ' ') author = 'Unknown';

    let coverImage: string | undefined = undefined;
    const binaries: Record<string, string> = {};
    const binaryNodes = xmlDoc.getElementsByTagName('binary');
    for (let i = 0; i < binaryNodes.length; i++) {
        const node = binaryNodes[i];
        const id = node.getAttribute('id');
        const contentType = node.getAttribute('content-type');
        if (id && node.textContent) {
            binaries[id] = `data:${contentType};base64,${node.textContent.trim()}`;
        }
    }

    const coverPageNode = xmlDoc.querySelector('coverpage image');
    if (coverPageNode) {
        let href = coverPageNode.getAttribute('l:href');
        if (href && href.startsWith('#')) href = href.substring(1);
        if (binaries[href]) coverImage = binaries[href];
    }

    const bodies = xmlDoc.getElementsByTagName('body');
    let content = '';
    for (let i = 0; i < bodies.length; i++) {
        if (bodies[i].getAttribute('name') === 'notes') continue;
        const sections = bodies[i].getElementsByTagName('section');
        for (let j = 0; j < sections.length; j++) {
            const secTitle = sections[j].getElementsByTagName('title')[0]?.textContent;
            if (secTitle) content += `## ${secTitle}\n\n`;
            const ps = sections[j].getElementsByTagName('p');
            for (let k = 0; k < ps.length; k++) content += ps[k].textContent + '\n\n';
        }
    }

    if (!content.trim()) content = xmlDoc.body.textContent || "";
    const pages = paginateText(content);
    
    return {
      id: generateId(),
      title,
      author,
      content,
      pages,
      totalPages: pages.length,
      addedAt: Date.now(),
      coverColor: getRandomColor(),
      coverImage,
      format: 'fb2',
      progress: 0,
      bookmarks: [],
      isFavorite: false
    };
  }
}

class EpubParser implements IParser {
  accepts(file: File): boolean {
    return file.type === 'application/epub+zip' || file.name.endsWith('.epub');
  }

  async parse(file: File): Promise<IBook> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const dummyContent = `# Imported EPUB: ${file.name}\n\nThis is a simulation. In production, we use JSZip to parse the OEBPS container.`;
        const pages = paginateText(dummyContent);
        resolve({
          id: generateId(),
          title: file.name.replace('.epub', ''),
          author: 'Epub Author',
          content: dummyContent,
          pages,
          totalPages: pages.length,
          addedAt: Date.now(),
          coverColor: getRandomColor(),
          format: 'epub',
          progress: 0,
          bookmarks: [],
          isFavorite: false
        });
      }, 300);
    });
  }
}

export class ParserFactory {
  private parsers: IParser[] = [new TextParser(), new FB2Parser(), new EpubParser()];

  async parseFile(file: File): Promise<IBook> {
    const parser = this.parsers.find(p => p.accepts(file));
    if (!parser) throw new Error('Format not supported');
    return parser.parse(file);
  }

  getSampleBooks(): IBook[] {
    return [
      {
        id: 'guide',
        title: "Руководство пользователя",
        author: 'TH157LE Team',
        content: GUIDE_TEXT,
        pages: paginateText(GUIDE_TEXT),
        totalPages: paginateText(GUIDE_TEXT).length,
        addedAt: Date.now(),
        coverColor: '#10b981',
        format: 'md',
        progress: 0,
        bookmarks: [],
        isFavorite: true,
        isGuide: true
      },
      {
        id: 'prince',
        title: "Маленький принц",
        author: 'Антуан де Сент-Экзюпери',
        content: PRINCE_TEXT,
        pages: paginateText(PRINCE_TEXT),
        totalPages: paginateText(PRINCE_TEXT).length,
        addedAt: Date.now() - 100000,
        coverColor: '#f59e0b',
        format: 'txt',
        progress: 15,
        bookmarks: [],
        isFavorite: true
      },
      {
        id: '1984',
        title: "1984",
        author: 'Джордж Оруэлл',
        content: ORWELL_TEXT,
        pages: paginateText(ORWELL_TEXT),
        totalPages: paginateText(ORWELL_TEXT).length,
        addedAt: Date.now() - 200000,
        coverColor: '#ef4444',
        format: 'txt',
        progress: 5,
        bookmarks: [],
        isFavorite: false
      }
    ];
  }
}
