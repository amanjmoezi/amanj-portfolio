'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Lang = 'en' | 'fa';

const dict = {
  en: {
    nav: ['About', 'Projects', 'Skills', 'Experience', 'Blog', 'Contact'],
    role: 'Backend Engineer · Node.js · System Architecture',
    heroSub: 'I design and build the invisible half of the web — APIs, data pipelines and systems that stay fast at 3 a.m. and at 3 million users.',
    heroCta1: 'Explore projects', heroCta2: 'Let’s talk',
    scroll: 'Scroll to explore',
    aboutLabel: 'About', aboutTitle: 'Code is easy. Systems are the craft.',
    aboutText: 'For eight years I have built payment cores, real-time pipelines and platforms used by millions. My specialty is the part nobody sees: the architecture that decides whether a product scales gracefully or collapses under its own success. Node.js, Express and MongoDB are my tools — distributed systems thinking is my trade.',
    aboutTextFa: '',
    stats: [['Years shipping backend', '8+'], ['Events / second handled', '2M'], ['Daily transactions', '40k'], ['APIs in production', '120+']],
    projectsLabel: 'Selected work', projectsTitle: 'Projects that survived success',
    skillsLabel: 'Arsenal', skillsTitle: 'The stack, end to end',
    expLabel: 'Journey', expTitle: 'Experience',
    testiLabel: 'Kind words', testiTitle: 'What teams say',
    blogLabel: 'Writing', blogTitle: 'Notes on architecture',
    readMore: 'Read article', viewProject: 'View case',
    contactTitle: 'Let’s build something that lasts.',
    contactSub: 'Have a system to design, scale or rescue? My inbox is open.',
    name: 'Your name', email: 'Email', subject: 'Subject', message: 'Tell me about the project…',
    send: 'Send message', sending: 'Sending…', sent: 'Message received — I’ll reply within 48h.',
    backHome: 'Back to home', minRead: 'min read', allRights: 'All rights reserved.',
    theme: 'Toggle theme', lang: 'Switch language', menu: 'Menu', close: 'Close',
    available: 'Available for select projects',
  },
  fa: {
    nav: ['درباره من', 'پروژه‌ها', 'مهارت‌ها', 'تجربه', 'وبلاگ', 'تماس'],
    role: 'مهندس بک‌اند · Node.js · معماری سیستم',
    heroSub: 'من نیمه نامرئی وب را طراحی و می‌سازم؛ APIها، خطوط داده و سیستم‌هایی که هم ساعت ۳ صبح و هم در سه میلیون کاربر سریع می‌مانند.',
    heroCta1: 'مشاهده پروژه‌ها', heroCta2: 'گفت‌وگو کنیم',
    scroll: 'اسکرول کنید',
    aboutLabel: 'درباره من', aboutTitle: 'کد ساده است؛ سیستم، حرفه است.',
    aboutText: '',
    aboutTextFa: 'هشت سال است که هسته‌های پرداخت، پایپ‌لاین‌های بلادرنگ و پلتفرم‌هایی ساخته‌ام که میلیون‌ها نفر از آن‌ها استفاده می‌کنند. تخصص من همان بخشی است که کسی نمی‌بیند: معماری‌ای که تعیین می‌کند یک محصول چطور مقیاس بگیرد یا زیر موفقیت خودش فروبپاشد. Node.js، Express و MongoDB ابزارهای من‌اند و تفکر سیستمی توزیع‌شده حرفه من است.',
    stats: [['سال تجربه بک‌اند', '+۸'], ['رویداد در ثانیه', '۲M'], ['تراکنش روزانه', '۴۰k'], ['API در پروداکشن', '+۱۲۰']],
    projectsLabel: 'گزیده آثار', projectsTitle: 'پروژه‌هایی که از موفقیت جان سالم به در بردند',
    skillsLabel: 'زرادخانه', skillsTitle: 'استک، از ابتدا تا انتها',
    expLabel: 'مسیر', expTitle: 'تجربه کاری',
    testiLabel: 'حرف‌های خوب', testiTitle: 'تیم‌ها چه می‌گویند',
    blogLabel: 'نوشته‌ها', blogTitle: 'یادداشت‌هایی درباره معماری',
    readMore: 'خواندن مقاله', viewProject: 'مشاهده کیس',
    contactTitle: 'چیزی ماندگار بسازیم.',
    contactSub: 'سیستمی برای طراحی، مقیاس‌دادن یا نجات‌دادن دارید؟ اینباکسم باز است.',
    name: 'نام شما', email: 'ایمیل', subject: 'موضوع', message: 'از پروژه‌تان بگویید…',
    send: 'ارسال پیام', sending: 'در حال ارسال…', sent: 'پیام دریافت شد؛ تا ۴۸ ساعت پاسخ می‌دهم.',
    backHome: 'بازگشت به خانه', minRead: 'دقیقه مطالعه', allRights: 'تمامی حقوق محفوظ است.',
    theme: 'تغییر تم', lang: 'تغییر زبان', menu: 'منو', close: 'بستن',
    available: 'آماده همکاری در پروژه‌های منتخب',
  },
} as const;
export type DictKey = keyof (typeof dict)['en'];

interface Ctx { lang: Lang; t: (k: DictKey) => string; toggle: () => void; isFa: boolean; }
const LanguageContext = createContext<Ctx>({ lang: 'en', t: (k) => (dict.en as unknown as Record<string, string>)[k] ?? '', toggle: () => {}, isFa: false });
export const useLang = () => useContext(LanguageContext);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  useEffect(() => {
    const saved = (localStorage.getItem('lang') as Lang) || (navigator.language.startsWith('fa') ? 'fa' : 'en');
    setLang(saved === 'fa' ? 'fa' : 'en');
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === 'fa' ? 'fa' : 'en';
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    localStorage.setItem('lang', lang);
  }, [lang]);
  const t = (k: DictKey) => ((dict[lang] as unknown as Record<string, string>)[k] || (dict.en as unknown as Record<string, string>)[k] || '') as string;
  return (
    <LanguageContext.Provider value={{ lang, t, toggle: () => setLang((l) => (l === 'en' ? 'fa' : 'en')), isFa: lang === 'fa' }}>
      {children}
    </LanguageContext.Provider>
  );
}
export const pick = <T extends object>(isFa: boolean, obj: T, faKey: keyof T, enKey: keyof T) => (isFa ? obj[faKey] : obj[enKey]) as string;
