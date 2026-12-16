import React, {useState, useRef} from 'react';
import {FileCard, FileButton, ButtonLink, CopyButton, useLocalState} from './ui';
import {Games} from './Games';
import {Videos} from './Videos';
import {news as sampleNews, videos} from './content';
import {searchStories} from './search';
type Feed = {updated: string, news: typeof sampleNews};
import logo from './photos/logo.jpg';
type Story = typeof sampleNews[number];
type Section = 'home'|'news'|'videos'|'games'|'saved';
const paths = {home:'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',news:'M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h4',videos:'M3 5h18v14H3z M10 9l5 3-5 3z',games:'M6 7h12l3 7v3l-3 1-4-3h-4l-4 3-3-1v-3z M7 11v4 M5 13h4 M15 12h.01 M18 13h.01',saved:'M6 3h12v18l-6-4-6 4z'};
const labels: Record<Section,string> = {home:'الرئيسية',news:'الأخبار',videos:'الفيديوهات',games:'الألعاب',saved:'المحفوظات'};
const tabs = Object.keys(labels) as Section[];
function Icon({name, filled=false}:{name:Section, filled?:boolean}) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
const fontSteps = [15, 17, 19, 21];

const catArt: Record<string, {g1:string, g2:string, icon:string}> = {
  'فضاء': {g1:'#1b2a52', g2:'#3d2a6e', icon:'M20 3a9 9 0 1 0 9 13A11 11 0 0 1 20 3z M31 5l1 3 3 1-3 1-1 3-1-3-3-1 3-1z'},
  'آثار': {g1:'#4a3418', g2:'#8a6420', icon:'M20 6 34 30H6z M20 6v24 M13 18h14'},
  'مصر': {g1:'#123a2e', g2:'#1d6e4f', icon:'M6 26c6-8 22-8 28 0 M20 8v12 M14 14h12'},
  'رياضة': {g1:'#123524', g2:'#1e7a46', icon:'M20 6a14 14 0 1 0 0 28 14 14 0 0 0 0-28z M20 14l5 4-2 6h-6l-2-6z'},
  'تكنولوجيا': {g1:'#12263f', g2:'#1d5a8a', icon:'M12 12h16v16H12z M20 6v6 M20 28v6 M6 20h6 M28 20h6'},
  'السعودية': {g1:'#0f3524', g2:'#1d6e4f', icon:'M8 34V8 M8 10c8-4 16 4 24 0v12c-8 4-16-4-24 0'},
  'اقتصاد': {g1:'#2e2a12', g2:'#7a6420', icon:'M8 32h26 M12 26l7-8 6 5 8-11 M28 12h6v6'},
  'العالم': {g1:'#16263f', g2:'#2a4a7a', icon:'M20 6a14 14 0 1 0 0 28 14 14 0 0 0 0-28z M6 20h28 M20 6c5 5 5 23 0 28 M20 6c-5 5-5 23 0 28'},
};
function StoryImage({story, large=false}:{story:Story, large?:boolean}) {
  const [broken, setBroken] = useState(false);
  const art = catArt[story.category] ?? catArt['العالم'];
  if (story.image && !broken) {
    return <img className={`ain-simg${large?' ain-simg-lg':''}`} src={story.image} alt="" loading="lazy" onError={() => setBroken(true)}/>;
  }
  // Tasteful category illustration placeholder (not a photo) when feed has no image.
  return (
    <div className={`ain-simg ain-sart${large?' ain-simg-lg':''}`} role="img" aria-label={`رسم توضيحي لقسم ${story.category}`}
      style={{background:`linear-gradient(135deg, ${art.g1}, ${art.g2})`}}>
      <svg width={large?84:64} height={large?84:64} viewBox="0 0 40 40" fill="none" stroke="#ffd475" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={art.icon}/></svg>
      <span>{story.category}</span>
    </div>
  );
}
function Ticker({items, onOpen}:{items:Story[], onOpen:(s:Story)=>void}) {
  const breaking = items.filter(s => (s as any).breaking);
  const list = breaking.length ? breaking : items;
  if (!list.length) return null;
  const row = (dup:boolean) => (
    <span className="ain-tickrow" aria-hidden={dup || undefined}>
      {list.map(s => (
        <button key={(dup?'d-':'')+s.id} type="button" tabIndex={dup?-1:undefined} onClick={() => onOpen(s)}>
          <span className="ain-tickdot" aria-hidden="true">●</span> {s.title}
        </button>
      ))}
    </span>
  );
  return (
    <div className="ain-ticker" aria-label="شريط الأخبار العاجلة">
      <span className="ain-ticklabel">عاجل</span>
      <div className="ain-tickview"><div className="ain-ticktrack">{row(false)}{row(true)}</div></div>
    </div>
  );
}


export function App() {
  const [feed, setFeed] = useState<Feed>({updated:'١٦ ديسمبر ٢٠٢٦', news:sampleNews});
  const [offline, setOffline] = useState(!navigator.onLine);
  React.useEffect(() => {
    let alive = true;
    const load = () => {
      setOffline(!navigator.onLine);
      fetch('./news.json', {cache:'no-cache'})
        .then(r => { if (!r.ok) throw new Error('No feed'); if (alive && r.headers.get('X-Ain-Cached') === 'yes') setOffline(true); return r.json(); })
        .then((data: Feed) => { if (alive && Array.isArray(data.news)) setFeed(data); })
        .catch(() => { if (alive) setOffline(true); });
    };
    load();
    addEventListener('online', load); addEventListener('offline', load);
    return () => { alive = false; removeEventListener('online', load); removeEventListener('offline', load); };
  }, []);
  const news = feed.news;
  const [tab, setTab] = useState<Section>('home');
  const [active, setActive] = useState<Story|null>(null);
  const [ids, setIds, storage] = useLocalState<string[]>('ain.bookmarks.v1', []);
  const [fontStep, setFontStep] = useLocalState<number>('ain.fontstep.v1', 1);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('الكل');
  const heading = useRef<HTMLHeadingElement>(null);
  const contentTop = useRef<HTMLDivElement>(null);

  function move(next: Section, story: Story|null = null) {
    setTab(next); setActive(story); setMessage('');
    requestAnimationFrame(() => { contentTop.current?.scrollIntoView({block:'start'}); heading.current?.focus({preventScroll:true}); });
  }
  function toggle(id: string) {
    if (!storage.ready) return;
    const exists = ids.includes(id);
    setIds(exists ? ids.filter(item => item !== id) : [...ids, id]);
    setMessage(exists ? 'اتشال من المحفوظات' : 'اتحفظ في المحفوظات');
  }
  async function share(story: Story) {
    const data = {title: story.title, text: story.title, url: story.url};
    try {
      if (navigator.share) { await navigator.share(data); setMessage('تمت المشاركة'); return; }
      throw new Error('no share');
    } catch (err:any) {
      if (err && err.name === 'AbortError') return;
      try { await navigator.clipboard.writeText(story.url); setMessage('اتنسخ رابط الخبر، الصقه في أي مكان'); }
      catch { setMessage('ما قدرناش نشارك أو ننسخ الرابط.'); }
    }
  }

  const categories = ['الكل', ...Array.from(new Set(news.map(s => s.category)))];
  const base = tab === 'saved' ? news.filter(story => ids.includes(story.id)) : news;
  const byCategory = category === 'الكل' ? base : base.filter(s => s.category === category);
  const stories = searchStories(byCategory, query);
  const searching = query.trim().length > 0 || category !== 'الكل';
  const fontSize = fontSteps[Math.min(Math.max(fontStep, 0), fontSteps.length - 1)];

  const storyCard = (story: Story, lead = false) => (
    <article key={story.id} className={`ain-row ${lead ? 'ain-lead' : ''}`}>
      <button type="button" className="ain-simgbtn" aria-label={`افتح الخبر: ${story.title}`} onClick={() => move(tab, story)}><StoryImage story={story} large={lead}/></button>
      <div className="ain-meta"><span className="ain-category">{story.category}</span><span className="ain-date">{story.date}</span></div>
      <h3><button type="button" className="ain-open" onClick={() => move(tab, story)}>{story.title}</button></h3>
      <p className="ain-excerpt">{story.body[0]}</p>
      <div className="ain-story-actions">
        <button type="button" className="ain-read" onClick={() => move(tab, story)}>اقرأ الخبر <span aria-hidden="true">←</span></button>
        <button type="button" className="ain-save" disabled={!storage.ready}
          aria-label={ids.includes(story.id) ? `إزالة من المحفوظات: ${story.title}` : `احفظ الخبر: ${story.title}`}
          aria-pressed={ids.includes(story.id)} onClick={() => toggle(story.id)}>
          <Icon name="saved" filled={ids.includes(story.id)}/>
        </button>
      </div>
    </article>
  );

  return <FileCard lang="ar" dir="rtl" width="phone"><div className="ain">
    <header className="ain-head">
      <img src={logo} alt="شعار عين على العالم"/>
      <div><h1>عين على العالم</h1><p>أخبار الدنيا في دقايق</p></div>
      <span className="ain-chip">نسخة اختبار</span>
    </header>
    <Ticker items={news} onOpen={story => move('news', story)}/>
    <main className="ain-content" ref={contentTop}>
      {active && <button className="ain-back" type="button" onClick={() => move(tab)}>→ رجوع إلى {labels[tab]}</button>}
      <h2 ref={heading} tabIndex={-1}>{active?.title ?? (tab === 'home' ? 'آخر الأخبار' : labels[tab])}</h2>
      <div className="ain-status" role="status" aria-live="polite">{message}{storage.message && <small>{!storage.ready ? 'بنجهّز المحفوظات…' : storage.message.toLowerCase().includes('session') ? 'الحفظ للتجربة أثناء الجلسة دي.' : 'الحفظ بيتبع المتصفح اللي بتستخدمه.'}</small>}</div>
      {active ? (
        <article className="ain-article">
          <StoryImage story={active} large/>
          <p className="ain-date">{active.date} · {active.category}</p>
          <div className="ain-fontbar" role="group" aria-label="حجم خط القراءة">
            <span>حجم الخط</span>
            <button type="button" aria-label="تصغير الخط" disabled={fontStep <= 0} onClick={() => setFontStep(fontStep - 1)}>أ−</button>
            <button type="button" aria-label="تكبير الخط" disabled={fontStep >= fontSteps.length - 1} onClick={() => setFontStep(fontStep + 1)}>أ+</button>
          </div>
          <div className="ain-body" style={{fontSize: `${fontSize}px`}}>
            {active.body.map((p, index) => <p key={index}>{p}</p>)}
          </div>
          <div className="ain-actions">
            <FileButton variant="secondary" disabled={!storage.ready} onClick={() => toggle(active.id)}>{ids.includes(active.id) ? 'إزالة من المحفوظات' : 'احفظ الخبر'}</FileButton>
            <FileButton variant="secondary" onClick={() => share(active)}>شارك الخبر</FileButton>
            <CopyButton text={active.url} label="انسخ رابط الخبر" variant="secondary"/>
            <ButtonLink href={active.url} variant="secondary">الخبر الأصلي ومصدره</ButtonLink>
          </div>
        </article>
      ) : tab === 'games' ? <Games/>
      : tab === 'videos' ? <Videos/>
      : <>
          <p className="ain-note">{tab === 'saved' ? 'الأخبار اللي حفظتها في التجربة دي.' : `أخبار محدّثة بتاريخ ${feed.updated}${offline ? ' · من النسخة المحفوظة' : ''}`}</p>
          <div className="ain-search">
            <label className="ain-sr" htmlFor="ain-q">دوّر في الأخبار</label>
            <input id="ain-q" type="search" inputMode="search" autoComplete="off"
              placeholder="دوّر في الأخبار… مثال: شهب أو متاحف"
              value={query} onChange={e => setQuery(e.target.value)}/>
            {query && <button type="button" className="ain-clear" aria-label="مسح البحث" onClick={() => setQuery('')}>×</button>}
          </div>
          <div className="ain-chips" role="group" aria-label="تصفية حسب القسم">
            {categories.map(c => (
              <button key={c} type="button" aria-pressed={category === c}
                className={category === c ? 'ain-chipbtn ain-on' : 'ain-chipbtn'}
                onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
          {searching && <p className="ain-note" role="status">{stories.length ? `لقينا ${stories.length.toLocaleString('ar-EG')} خبر مطابق` : 'مفيش نتائج مطابقة'}</p>}
          {stories.length === 0
            ? <div className="ain-row ain-empty">{tab === 'saved' && !searching
                ? 'مفيش أخبار محفوظة لسه. افتح خبر واضغط «احفظ الخبر».'
                : <>مفيش أخبار مطابقة لبحثك. <button type="button" className="ain-read" onClick={() => { setQuery(''); setCategory('الكل'); }}>امسح البحث والتصفية</button></>}
              </div>
            : <div className="ain-stack">{stories.map((story, i) => storyCard(story, i === 0 && tab === 'home' && !searching))}</div>}
        </>}
    </main>
    <footer className="ain-footer">نسخة اختبار. أخبار محدّثة بتاريخ {feed.updated}، وتتحدّث يدويًا بعد المراجعة.</footer>
    <nav className="ain-nav" aria-label="أقسام التطبيق">
      {tabs.map(item => (
        <button type="button" aria-current={tab === item ? 'page' : undefined} key={item} onClick={() => move(item)}>
          <Icon name={item} filled={tab === item}/><span>{labels[item]}</span>
          {item === 'saved' && ids.length > 0 && <span className="ain-badge" aria-label={`${ids.length} محفوظة`}>{ids.length.toLocaleString('ar-EG')}</span>}
        </button>
      ))}
    </nav>
  </div></FileCard>;
}
