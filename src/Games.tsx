import React, {useEffect, useRef, useState} from 'react';
import {useLocalState} from './ui';
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const ar = (n: number) => n.toLocaleString('ar-EG');

type Q = {cat: string, q: string, opts: string[], ok: number, why: string};
const BANK: Q[] = [
  {cat:'تاريخ', q:'مين الملكة اللي لبست لحية مستعارة وحكمت مصر ٢١ سنة؟', opts:['خوفو','حتشبسوت','رمسيس الثاني','تحتمس الثالث'], ok:1, why:'حتشبسوت بدأت وصية ثم أعلنت نفسها فرعونًا كامل الألقاب.'},
  {cat:'تاريخ', q:'ليه المصريين القدماء حطوا ألسنة دهب في بق المومياوات؟', opts:['عشان يتكلم في العالم الآخر','للزينة بس','لتخويف الحرامية','لحفظ الأسنان'], ok:0, why:'كانوا بيعتقدوا إن اللسان الدهب يساعد الميت يتكلم ويدافع عن نفسه قدام محكمة الموتى.'},
  {cat:'تاريخ', q:'المصريين القدماء عملوا تقويم السنة كام يوم؟', opts:['٣٠٠ يوم','٣٦٥ يوم','١٠٠ يوم','٥٠٠ يوم'], ok:1, why:'التقويم المصري ٣٦٥ يوم، أساس التقويم اللي بنستخدمه النهاردة.'},
  {cat:'تاريخ', q:'معبد أبو سمبل موجود فين؟', opts:['الإسكندرية','الأقصر','أسوان','سيناء'], ok:2, why:'أبو سمبل في أسوان، والشمس بتتعامد على وش رمسيس الثاني يوم ٢٢ فبراير و٢٢ أكتوبر.'},
  {cat:'تاريخ', q:'القطة كانت رمز لإلهة اسمها إيه؟', opts:['إيزيس','باستت','حتحور','سخمت'], ok:1, why:'باستت إلهة القطة، وإيزيس إلهة الأمومة والسحر.'},
  {cat:'تاريخ', q:'هيراكليون دي إيه؟', opts:['مدينة غرقانة تحت البحر','هرم صغير','معبد في الصحرا','مقبرة ملك'], ok:0, why:'هيراكليون مدينة مصرية قديمة غرقت تحت البحر عند أبو قير.'},
  {cat:'تاريخ', q:'الحجر الجيري الأبيض اللي كسا هرم خوفو جه من محاجر فين؟', opts:['سيوة','طرة','أسوان','الفيوم'], ok:1, why:'من محاجر طرة، ونقلوه بالنيل زي ما سجل مرر في يومياته.'},
  {cat:'ديني', q:'عدد سور القرآن الكريم كام سورة؟', opts:['١٠٠','١١٤','١٢٠','٩٩'], ok:1, why:'١١٤ سورة، أطولها البقرة وأقصرها الكوثر.'},
  {cat:'ديني', q:'إيه السورة الوحيدة اللي مش بتبدأ بالبسملة؟', opts:['الأنفال','يونس','التوبة','هود'], ok:2, why:'سورة التوبة هي الوحيدة من غير بسملة في أولها.'},
  {cat:'ديني', q:'مين أول خليفة للمسلمين بعد وفاة النبي ﷺ؟', opts:['عمر بن الخطاب','أبو بكر الصديق','عثمان بن عفان','علي بن أبي طالب'], ok:1, why:'أبو بكر الصديق رضي الله عنه أول الخلفاء الراشدين.'},
  {cat:'ديني', q:'أركان الإسلام كام ركن؟', opts:['٣','٤','٥','٦'], ok:2, why:'الشهادتين والصلاة والزكاة والصوم والحج.'},
  {cat:'ديني', q:'أقصر سورة في القرآن إيه؟', opts:['الإخلاص','الكوثر','الفيل','العصر'], ok:1, why:'سورة الكوثر ٣ آيات بس.'},
  {cat:'عام', q:'أكبر كوكب في المجموعة الشمسية إيه؟', opts:['زحل','الأرض','المشتري','الشمس'], ok:2, why:'المشتري أكبر الكواكب، والشمس نجم مش كوكب.'},
  {cat:'عام', q:'أكبر دولة في العالم من حيث المساحة إيه؟', opts:['الصين','روسيا','أمريكا','كندا'], ok:1, why:'روسيا أكبر دولة مساحة، وكندا عندها أطول ساحل بحري.'},
  {cat:'عام', q:'الإنسان نزل على القمر أول مرة سنة كام؟', opts:['١٩٦١','١٩٦٩','١٩٧٥','١٩٨٠'], ok:1, why:'١٩٦٩ مع نيل أرمسترونج، و١٩٦١ أول إنسان طلع الفضاء.'},
  {cat:'عام', q:'جسم الإنسان البالغ فيه كام عظمة تقريبًا؟', opts:['١٥٠','٣٠٠','٢٠٦','١٠٠'], ok:2, why:'٢٠٦ عظمة في جسم الإنسان البالغ.'},
  {cat:'عام', q:'أصلب مادة طبيعية معروفة إيه؟', opts:['الحديد','الذهب','الألماس','التيتانيوم'], ok:2, why:'الألماس أصلب مادة طبيعية.'},
  {cat:'عام', q:'سرعة الضوء تقريبًا كام؟', opts:['٣٠٠ ألف كم/ثانية','١٥٠ ألف كم/ثانية','مليون كم/ثانية','١٠٠٠ كم/ثانية'], ok:0, why:'حوالي ٣٠٠ ألف كيلومتر في الثانية.'},
];
function Quiz({back}:{back:()=>void}) {
  const [qs, setQs] = useState<Q[]>(() => shuffle(BANK).slice(0, 10));
  const [i, setI] = useState(0); const [picked, setPicked] = useState<number|null>(null);
  const [score, setScore] = useState(0); const [best, setBest] = useLocalState<number>('ain.games.quizBest', 0);
  const done = i >= qs.length;
  useEffect(() => { if (done && score > best) setBest(score); }, [done]);
  if (done) return <div className="ain-game">
    <div className="ain-bigscore">🏆 {ar(score)} / {ar(qs.length)}</div>
    <p>{score >= 9 ? 'ممتاز يا بطل! معلوماتك قوية ما شاء الله.' : score >= 6 ? 'برافو عليك، نتيجة محترمة!' : 'محاولة حلوة، العب تاني وهتتحسن.'}</p>
    <p className="ain-note">أحسن نتيجة ليك: {ar(Math.max(best, score))} / {ar(qs.length)}</p>
    <div className="ain-actions">
      <button type="button" onClick={() => { setQs(shuffle(BANK).slice(0,10)); setI(0); setScore(0); setPicked(null); }}>العب تاني</button>
      <button type="button" onClick={back}>رجوع للألعاب</button>
    </div></div>;
  const q = qs[i];
  return <div className="ain-game">
    <div className="ain-gmeta"><span>السؤال {ar(i+1)} من {ar(qs.length)}</span><span className="ain-category">{q.cat}</span><span>النقاط: {ar(score)}</span></div>
    <div className="ain-progress"><span style={{width: `${(i/qs.length)*100}%`}}/></div>
    <h3 className="ain-gq">{q.q}</h3>
    <div className="ain-answers">{q.opts.map((o, idx) => (
      <button key={idx} type="button" disabled={picked !== null}
        className={picked === null ? '' : idx === q.ok ? 'ain-right' : idx === picked ? 'ain-wrong' : ''}
        onClick={() => { setPicked(idx); if (idx === q.ok) setScore(score + 1); }}>
        {o}{picked !== null && idx === q.ok ? ' ✓' : picked === idx ? ' ✗' : ''}
      </button>))}
    </div>
    {picked !== null && <>
      <p className="ain-why" role="status">{picked === q.ok ? 'صح يا بطل! ✅ ' : 'لأ يا صاحبي 😄 '}{q.why}</p>
      <button type="button" className="ain-next" onClick={() => { setI(i+1); setPicked(null); }}>
        {i + 1 === qs.length ? 'شوف النتيجة' : 'السؤال اللي بعده ←'}</button>
    </>}
  </div>;
}

const FACES = ['👁️','🌍','🏺','🐱','☀️','🌙','⭐','🔺'];
function Memory({back}:{back:()=>void}) {
  const [pairs, setPairs] = useState(6);
  const [deck, setDeck] = useState<string[]>(() => shuffle([...FACES.slice(0,6), ...FACES.slice(0,6)]));
  const [open, setOpen] = useState<number[]>([]); const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0); const [secs, setSecs] = useState(0); const [started, setStarted] = useState(false);
  const [best, setBest] = useLocalState<Record<string,number>>('ain.games.memoryBest', {});
  const won = matched.length === deck.length && deck.length > 0;
  useEffect(() => {
    if (!started || won) return;
    const t = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [started, won]);
  useEffect(() => { if (won && (!best[pairs] || moves < best[pairs])) setBest({...best, [pairs]: moves}); }, [won]);
  function start(p: number) {
    setPairs(p); setDeck(shuffle([...FACES.slice(0,p), ...FACES.slice(0,p)]));
    setOpen([]); setMatched([]); setMoves(0); setSecs(0); setStarted(false);
  }
  function flip(idx: number) {
    if (open.includes(idx) || matched.includes(idx) || open.length === 2) return;
    setStarted(true);
    const next = [...open, idx]; setOpen(next);
    if (next.length === 2) {
      setMoves(m => m + 1);
      if (deck[next[0]] === deck[next[1]]) { setMatched([...matched, ...next]); setOpen([]); }
      else setTimeout(() => setOpen([]), 750);
    }
  }
  return <div className="ain-game">
    <div className="ain-chips" role="group" aria-label="مستوى الذاكرة">
      {[4,6,8].map(p => <button key={p} type="button" aria-pressed={pairs===p}
        className={pairs===p?'ain-chipbtn ain-on':'ain-chipbtn'} onClick={() => start(p)}>
        {p===4?'سهل':p===6?'متوسط':'صعب'} ({ar(p)} أزواج)</button>)}
    </div>
    <div className="ain-gmeta"><span>الحركات: {ar(moves)}</span><span>الوقت: {ar(secs)} ثانية</span>
      {best[pairs] ? <span>الأحسن: {ar(best[pairs])} حركة</span> : null}</div>
    <div className="ain-memory">
      {deck.map((f, idx) => {
        const show = open.includes(idx) || matched.includes(idx);
        return <button key={idx} type="button" aria-label={show ? f : 'بطاقة مقلوبة'}
          className={matched.includes(idx) ? 'ain-matched' : ''} onClick={() => flip(idx)}>{show ? f : '؟'}</button>;
      })}
    </div>
    {won && <p className="ain-why" role="status">🎉 كسبت في {ar(moves)} حركة و{ar(secs)} ثانية!</p>}
    <div className="ain-actions">
      <button type="button" onClick={() => start(pairs)}>لعبة جديدة</button>
      <button type="button" onClick={back}>رجوع للألعاب</button>
    </div>
  </div>;
}

const WORDS = [
  {w:'حتشبسوت', cat:'تاريخ', hint:'ملكة لبست لحية مستعارة'},
  {w:'الفراعنة', cat:'تاريخ', hint:'حكام مصر القديمة'},
  {w:'أبو سمبل', cat:'تاريخ', hint:'معبد الشمس بتتعامد عليه'},
  {w:'القاهرة', cat:'مدن', hint:'عاصمة مصر'},
  {w:'الإسكندرية', cat:'مدن', hint:'مدينة البحر المتوسط والمدينة الغارقة'},
  {w:'الكويت', cat:'مدن', hint:'دولة خليجية على البحر'},
  {w:'شهب', cat:'فضاء', hint:'بتلمع في السما بالليل'},
  {w:'القمر', cat:'فضاء', hint:'بينور الليل ويدور حوالين الأرض'},
  {w:'كورة', cat:'رياضة', hint:'اللعبة الشعبية الأولى'},
  {w:'بطولة', cat:'رياضة', hint:'مسابقة على الكأس'},
  {w:'رمضان', cat:'ديني', hint:'شهر الصوم'},
  {w:'المسجد', cat:'ديني', hint:'مكان الصلاة'},
  {w:'النيل', cat:'طبيعة', hint:'أطول أنهار العالم'},
  {w:'الصحراء', cat:'طبيعة', hint:'رمل وشمس وهدوء'},
];
const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهويةؤئءآأإ'.split('');
function WordGuess({back}:{back:()=>void}) {
  const [item, setItem] = useState(() => WORDS[Math.floor(Math.random()*WORDS.length)]);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [wins, setWins] = useLocalState<number>('ain.games.wordWins', 0);
  const norm = (c:string) => c.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
  const letters = item.w.split('').filter(c => c !== ' ');
  const wrong = guessed.filter(g => !letters.some(l => norm(l) === norm(g)));
  const won = letters.every(l => guessed.some(g => norm(g) === norm(l)));
  const lost = wrong.length >= 6;
  const counted = useRef(false);
  useEffect(() => { if (won && !counted.current) { counted.current = true; setWins(wins + 1); } }, [won]);
  function again() { counted.current = false; setItem(WORDS[Math.floor(Math.random()*WORDS.length)]); setGuessed([]); }
  return <div className="ain-game">
    <div className="ain-gmeta"><span className="ain-category">{item.cat}</span>
      <span>الغلطات: {ar(wrong.length)} / {ar(6)}</span><span>كسبت: {ar(wins)} مرة</span></div>
    <p className="ain-note">💡 تلميح: {item.hint}</p>
    <div className="ain-word" aria-label="الكلمة المطلوب تخمينها">
      {item.w.split('').map((c, i) => c === ' '
        ? <span key={i} className="ain-wspace"/>
        : <span key={i} className="ain-wcell">{(won || lost || guessed.some(g => norm(g) === norm(c))) ? c : ''}</span>)}
    </div>
    {won && <p className="ain-why" role="status">🎉 برافو! الكلمة هي «{item.w}»</p>}
    {lost && <p className="ain-why" role="status">خلصت المحاولات 😄 الكلمة كانت «{item.w}»</p>}
    <div className="ain-letters">
      {LETTERS.map(l => {
        const used = guessed.includes(l);
        const hit = used && letters.some(x => norm(x) === norm(l));
        return <button key={l} type="button" disabled={used || won || lost}
          className={used ? (hit ? 'ain-right' : 'ain-wrong') : ''}
          onClick={() => setGuessed([...guessed, l])}>{l}</button>;
      })}
    </div>
    <div className="ain-actions">
      <button type="button" onClick={again}>كلمة جديدة</button>
      <button type="button" onClick={back}>رجوع للألعاب</button>
    </div>
  </div>;
}

const N = 15;
function Snake({back}:{back:()=>void}) {
  const [snake, setSnake] = useState<[number,number][]>([[7,7],[7,8],[7,9]]);
  const [food, setFood] = useState<[number,number]>([4,4]);
  const [dir, setDir] = useState<[number,number]>([0,-1]);
  const [running, setRunning] = useState(false); const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useLocalState<number>('ain.games.snakeBest', 0);
  const dirRef = useRef(dir); dirRef.current = dir;
  const foodRef = useRef(food); foodRef.current = food;
  const touch = useRef<[number,number]|null>(null);
  function placeFood(body:[number,number][]):[number,number] {
    let f:[number,number];
    do { f = [Math.floor(Math.random()*N), Math.floor(Math.random()*N)]; }
    while (body.some(([x,y]) => x===f[0] && y===f[1]));
    return f;
  }
  function reset() {
    const s:[number,number][] = [[7,7],[7,8],[7,9]];
    setSnake(s); setFood(placeFood(s)); setDir([0,-1]); setScore(0); setOver(false); setRunning(true);
  }
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSnake(prev => {
        const [dx,dy] = dirRef.current;
        const head:[number,number] = [prev[0][0]+dx, prev[0][1]+dy];
        if (head[0]<0||head[1]<0||head[0]>=N||head[1]>=N||prev.some(([x,y])=>x===head[0]&&y===head[1])) {
          setRunning(false); setOver(true);
          return prev;
        }
        const eats = head[0]===foodRef.current[0] && head[1]===foodRef.current[1];
        const next = [head, ...prev];
        if (!eats) next.pop();
        else { setScore(s => { const v=s+1; if (v>best) setBest(v); return v; }); setFood(placeFood(next)); }
        return next;
      });
    }, 170);
    return () => clearInterval(t);
  }, [running]);
  function turn(dx:number, dy:number) {
    const [cx,cy] = dirRef.current;
    if (cx === -dx && cy === -dy) return;
    setDir([dx,dy]); if (!running && !over) setRunning(true);
  }
  const cells = [];
  for (let y=0;y<N;y++) for (let x=0;x<N;x++) {
    const isHead = snake[0][0]===x && snake[0][1]===y;
    const isBody = !isHead && snake.some(([sx,sy])=>sx===x&&sy===y);
    const isFood = food[0]===x && food[1]===y;
    cells.push(<span key={`${x}-${y}`} className={isHead?'ain-shead':isBody?'ain-sbody':isFood?'ain-sfood':''}>{isFood?'⭐':''}</span>);
  }
  return <div className="ain-game">
    <div className="ain-gmeta"><span>النقاط: {ar(score)}</span><span>الأحسن: {ar(Math.max(best,score))}</span>
      <span>{over ? 'خلصت اللعبة!' : running ? 'شغالة…' : 'اضغط ابدأ أو اسحب'}</span></div>
    <div className="ain-snake" role="img" aria-label={`لعبة الثعبان، النقاط ${score}`}
      onTouchStart={e => { const t=e.touches[0]; touch.current=[t.clientX,t.clientY]; }}
      onTouchEnd={e => {
        if (!touch.current) return;
        const t=e.changedTouches[0];
        const dx=t.clientX-touch.current[0], dy=t.clientY-touch.current[1];
        if (Math.abs(dx)>=18 || Math.abs(dy)>=18) {
          if (Math.abs(dx)>Math.abs(dy)) turn(dx>0?1:-1,0); else turn(0,dy>0?1:-1);
        }
        touch.current=null;
      }}>{cells}</div>
    <div className="ain-pad" aria-label="أزرار اتجاه الثعبان">
      <span/><button type="button" aria-label="لفوق" onClick={() => turn(0,-1)}>▲</button><span/>
      <button type="button" aria-label="لليمين" onClick={() => turn(1,0)}>▶</button>
      <button type="button" aria-label="لتحت" onClick={() => turn(0,1)}>▼</button>
      <button type="button" aria-label="للشمال" onClick={() => turn(-1,0)}>◀</button>
    </div>
    <div className="ain-actions">
      <button type="button" onClick={reset}>{over || score ? 'العب تاني' : 'ابدأ اللعب'}</button>
      {running && <button type="button" onClick={() => setRunning(false)}>إيقاف مؤقت</button>}
      <button type="button" onClick={back}>رجوع للألعاب</button>
    </div>
  </div>;
}

const HUB = [
  {id:'quiz', icon:'🏆', title:'مسابقة الأسئلة', desc:'١٠ أسئلة تاريخ ودين ومعلومات عامة، زي مسابقة الشات'},
  {id:'memory', icon:'🧠', title:'لعبة الذاكرة', desc:'طابق البطاقات في أقل حركات وأسرع وقت'},
  {id:'word', icon:'🔤', title:'خمّن الكلمة', desc:'كلمة عربية بتلميح، خمن حروفها قبل ما تخلص محاولاتك'},
  {id:'snake', icon:'🐍', title:'الثعبان', desc:'كل النجوم واكبر، بالسحب أو الأسهم'},
] as const;
type GameId = typeof HUB[number]['id'];
export function Games() {
  const [game, setGame] = useState<GameId|null>(null);
  const back = () => setGame(null);
  if (game === 'quiz') return <Quiz back={back}/>;
  if (game === 'memory') return <Memory back={back}/>;
  if (game === 'word') return <WordGuess back={back}/>;
  if (game === 'snake') return <Snake back={back}/>;
  return <div className="ain-games">
    <p className="ain-note">اختار لعبة والعب على طول، نتيجتك بتتحفظ على جهازك.</p>
    <div className="ain-hub">{HUB.map(g => (
      <button key={g.id} type="button" className="ain-hubcard" onClick={() => setGame(g.id)}>
        <span className="ain-hubicon" aria-hidden="true">{g.icon}</span>
        <span className="ain-hubtitle">{g.title}</span>
        <span className="ain-hubdesc">{g.desc}</span>
      </button>))}
    </div>
  </div>;
}
