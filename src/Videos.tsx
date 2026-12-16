import React, {useEffect, useRef, useState} from 'react';
import {videos} from './content';

type Video = typeof videos[number];

/**
 * Videos tab: vertical snap-scroll feed (like Reels).
 * Tap a thumbnail to play inline (youtube-nocookie, autoplay).
 * Scrolling away stops playback (iframe unloaded). One at a time.
 */
export function Videos() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const playingRef = useRef<string | null>(null);
  playingRef.current = playingId;

  // Stop playback when the playing card scrolls out of view.
  useEffect(() => {
    const root = feedRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).dataset.videoId;
        if (id && id === playingRef.current && entry.intersectionRatio < 0.45) {
          setPlayingId(null);
        }
      }
    }, {root, threshold: [0, 0.45, 0.75]});
    cardRefs.current.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const card = (video: Video, index: number) => {
    const playing = playingId === video.id;
    return (
      <article
        key={video.id}
        data-video-id={video.id}
        ref={el => { if (el) cardRefs.current.set(video.id, el); else cardRefs.current.delete(video.id); }}
        className={`ain-vcard${playing ? ' ain-vplaying' : ''}`}
      >
        {playing ? (
          <>
            <iframe
              className="ain-vframe"
              title={video.title}
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
            <button type="button" className="ain-vclose" aria-label={`إيقاف الفيديو: ${video.title}`}
              onClick={() => setPlayingId(null)}>×</button>
            <div className="ain-vtitle ain-vtitle-playing">{video.title}</div>
          </>
        ) : (
          <button type="button" className="ain-vtap" aria-label={`تشغيل الفيديو: ${video.title}`}
            onClick={() => setPlayingId(video.id)}>
            <img className="ain-vthumb" loading={index === 0 ? 'eager' : 'lazy'} alt=""
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}/>
            <span className="ain-vshade" aria-hidden="true"/>
            <span className="ain-vplay" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </span>
            <span className="ain-vtitle">{video.title}</span>
            <span className="ain-vhint">اضغط للتشغيل · اسحب لفوق للفيديو اللي بعده</span>
          </button>
        )}
        <span className="ain-vcount" aria-hidden="true">
          {(index + 1).toLocaleString('ar-EG')} / {videos.length.toLocaleString('ar-EG')}
        </span>
        <a className="ain-vsite" href={video.url} target="_blank" rel="noopener noreferrer">افتح على الموقع ↗</a>
      </article>
    );
  };

  return (
    <>
      <p className="ain-note">قلّب في الفيديوهات لفوق وتحت، واضغط على أي فيديو يشتغل هنا على طول. عيّنة فيديوهات للتجربة.</p>
      <div className="ain-vfeed" ref={feedRef} aria-label="قائمة الفيديوهات، اسحب للتنقل بينها">
        {videos.map(card)}
      </div>
    </>
  );
}
