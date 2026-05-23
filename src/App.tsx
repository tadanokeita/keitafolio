import React, { useEffect, useState, useRef } from 'react';

function calculateDuration(startYear: number, startMonth: number) {
  const now = new Date();
  let years = now.getFullYear() - startYear;
  let months = (now.getMonth() + 1) - startMonth;

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years === 0 && months === 0) return "1ヶ月未満";
  if (years === 0) return `${months}ヶ月`;
  if (months === 0) return `${years}年`;
  return `${years}年${months}ヶ月`;
}

const WORKS_DATA = [
  {
    type: 'tiktok',
    videoId: '7564457006736657680', // https://vt.tiktok.com/ZSxPF8v9F/
    url: 'https://vt.tiktok.com/ZSxPF8v9F/',
    roles: ['運用', '編集', '撮影'],
  },
  {
    type: 'youtube',
    videoId: '2bI4pIQK4xU', // YouTube Short Example (Dummy)
    url: 'https://youtube.com/shorts/2bI4pIQK4xU',
    roles: ['編集'],
  },
  {
    type: 'tiktok',
    videoId: '7394140506306350344', // 別のTikTokの例 (Dummy)
    url: 'https://www.tiktok.com/@tiktok/video/7394140506306350344',
    roles: ['ディレクション', '編集'],
  },
  {
    type: 'mp4',
    videoId: '',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    roles: ['撮影', '編集'],
  }
];

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-12 border-b-2 border-slate-200 pb-4">
      <h2 className="text-3xl font-bold text-slate-900 tracking-wider">
        {title}
        <span className="block text-sm font-medium text-slate-500 mt-2 tracking-normal">{subtitle}</span>
      </h2>
    </div>
  );
}

function ServiceCard({ title, jpTitle, desc, price }: { title: string; jpTitle: string; desc: string; price: string }) {
  return (
    <div className="bg-white border-2 border-slate-200 p-8 flex flex-col h-full hover:border-primary transition-colors duration-300 relative group">
      <div className="absolute top-0 left-0 w-full h-1 bg-slate-200 group-hover:bg-primary transition-colors duration-300"></div>
      <h3 className="text-2xl font-bold text-slate-900 mb-1 tracking-wide">{title}</h3>
      <p className="text-sm font-medium text-primary mb-6">{jpTitle}</p>
      <p className="text-slate-700 leading-relaxed mb-8 flex-grow">{desc}</p>
      <div className="mt-auto pt-6 border-t border-slate-100">
        <p className="text-sm font-bold text-slate-500">目安費用</p>
        <p className="text-xl font-bold text-slate-900">{price}</p>
      </div>
    </div>
  );
}

function FormField({ label, type, placeholder, name, value, onChange, rows, required }: { label: string; type: string; placeholder: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void; rows?: number; required?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-bold text-slate-900">{label} {required && <span className="text-red-500">*</span>}</label>
      {type === 'textarea' ? (
        <textarea 
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder} 
          rows={rows}
          required={required}
          className="w-full border-2 border-slate-200 px-4 py-3 rounded-none focus:outline-none focus:border-primary transition-colors bg-slate-50 resize-y"
        ></textarea>
      ) : (
        <input 
          type={type} 
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="w-full border-2 border-slate-200 px-4 py-3 rounded-none focus:outline-none focus:border-primary transition-colors bg-slate-50"
        />
      )}
    </div>
  );
}

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const worksRef = useRef<HTMLDivElement>(null);
  
  const [scrollState, setScrollState] = useState({ width: 100, left: 0 });

  const [isDraggingWorks, setIsDraggingWorks] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0, isDown: false });

  const handleWorksMouseDown = (e: React.MouseEvent) => {
    if (!worksRef.current) return;
    dragState.current.isDown = true;
    dragState.current.startX = e.pageX - worksRef.current.offsetLeft;
    dragState.current.scrollLeft = worksRef.current.scrollLeft;
    setIsDraggingWorks(true);
  };

  const handleWorksMouseLeave = () => {
    dragState.current.isDown = false;
    setIsDraggingWorks(false);
  };

  const handleWorksMouseUp = () => {
    dragState.current.isDown = false;
    setIsDraggingWorks(false);
  };

  const handleWorksMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.isDown || !worksRef.current) return;
    e.preventDefault();
    const x = e.pageX - worksRef.current.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.5;
    worksRef.current.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const updateScroll = () => {
    if (worksRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = worksRef.current;
      if (scrollWidth > clientWidth) {
        const thumbWidth = Math.max((clientWidth / scrollWidth) * 100, 15);
        const maxScroll = scrollWidth - clientWidth;
        const scrollPercent = scrollLeft / maxScroll;
        const left = scrollPercent * (100 - thumbWidth);
        setScrollState({ width: thumbWidth, left });
      } else {
        setScrollState({ width: 100, left: 0 });
      }
    }
  };

  const [formState, setFormState] = useState({
    company: '',
    name: '',
    email: '',
    content: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{success: boolean; message: string} | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setSubmitResult({ success: true, message: 'お問い合わせを送信しました。自動返信メールをご確認ください。' });
        setFormState({ company: '', name: '', email: '', content: '' });
      } else {
        setSubmitResult({ success: false, message: data.message || '送信に失敗しました。後ほど再試行してください。' });
      }
    } catch (error) {
      setSubmitResult({ success: false, message: '通信エラーが発生しました。ネットワーク接続を確認してください。' });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    
    const worksEl = worksRef.current;
    if (worksEl) {
      worksEl.addEventListener('scroll', updateScroll);
      window.addEventListener('resize', updateScroll);
      setTimeout(updateScroll, 100);
      
      const observer = new ResizeObserver(updateScroll);
      observer.observe(worksEl);
      
      return () => {
        window.removeEventListener('scroll', handleScroll);
        worksEl.removeEventListener('scroll', updateScroll);
        window.removeEventListener('resize', updateScroll);
        observer.disconnect();
      };
    }
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const worksEl = worksRef.current;
    if (!worksEl) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const { scrollLeft, scrollWidth, clientWidth } = worksEl;
        const isAtLeftEdge = scrollLeft === 0;
        const isAtRightEdge = Math.ceil(scrollLeft + clientWidth) >= scrollWidth - 1;

        if ((e.deltaY > 0 && !isAtRightEdge) || (e.deltaY < 0 && !isAtLeftEdge)) {
          e.preventDefault();
          worksEl.scrollBy({
            left: e.deltaY,
            behavior: 'auto'
          });
        }
      }
    };

    worksEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => worksEl.removeEventListener('wheel', handleWheel);
  }, []);

  const gridBackgroundStyle = {
    backgroundImage: `
      linear-gradient(to right, rgba(0, 75, 158, 0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0, 75, 158, 0.05) 1px, transparent 1px)
    `,
    backgroundSize: '30px 30px',
  };

  return (
    <div className="min-h-screen font-noto bg-white text-slate-800 selection:bg-primary selection:text-white pb-20">
      
      {/* Background Grid */}
      <div className="fixed inset-0 pointer-events-none z-[-1]" style={gridBackgroundStyle}></div>

      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-sm border-b border-slate-200 py-3 shadow-sm' : 'bg-white/80 py-5 border-b border-transparent'}`}>
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="font-bold text-xl tracking-widest text-primary">K.HASEGAWA</div>
          <ul className="hidden md:flex space-x-8 text-sm font-bold tracking-wider text-slate-600">
            <li><a href="#about" className="hover:text-primary transition-colors">ABOUT</a></li>
            <li><a href="#works" className="hover:text-primary transition-colors">WORKS</a></li>
            <li><a href="#service" className="hover:text-primary transition-colors">SERVICE</a></li>
            <li><a href="#contact" className="hover:text-primary transition-colors">CONTACT</a></li>
          </ul>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 pt-32 md:pt-40 space-y-32 md:space-y-48">
        
        {/* About Section */}
        <section id="about" className="scroll-mt-32">
          <div className="bg-white border-2 border-slate-200 p-8 md:p-14 shadow-sm relative">
            <div className="absolute top-0 left-0 w-3 h-full bg-primary"></div>
            
            <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
              <div className="flex-1">
                <p className="text-sm md:text-base font-bold text-primary tracking-widest mb-2 uppercase">Freelance Video Creator</p>
                <h1 className="text-4xl md:text-5xl font-bold mb-8 text-slate-900 tracking-tight">長谷川 慶太 <span className="text-xl md:text-2xl font-medium text-slate-400 ml-3 tracking-normal">Keita Hasegawa</span></h1>
                <p className="text-lg md:text-xl leading-relaxed text-slate-700 font-medium">
                  企業のビジネス課題を解決するための、高品質で緻密な動画制作を提供いたします。<br className="hidden md:block"/>
                  企画設計から撮影、編集までを一貫して承り、確かな「伝わる」映像をお届けします。
                </p>
              </div>

              <div className="lg:w-[440px] flex-shrink-0">
                <div className="bg-slate-50 border border-slate-200 p-6 md:p-8">
                  <div className="mb-8">
                    <h3 className="text-xs font-bold text-primary tracking-widest mb-4 border-b border-slate-200 pb-2">CAREER <span className="ml-2 text-slate-400 font-medium">経歴</span></h3>
                    <ul className="space-y-4 text-sm md:text-base font-medium">
                      <li className="flex justify-between items-center"><span className="text-slate-600">動画編集歴 (Premiere)</span> <span className="font-bold text-slate-900">{calculateDuration(2024, 1)}</span></li>
                      <li className="flex justify-between items-start"><span className="text-slate-600">編集ディレクター歴<span className="block text-xs font-normal text-slate-500 mt-1">※約15名のチームをマネジメント</span></span> <span className="font-bold text-slate-900 mt-0.5">{calculateDuration(2024, 8)}</span></li>
                      <li className="flex justify-between items-center"><span className="text-slate-600">撮影歴</span> <span className="font-bold text-slate-900">{calculateDuration(2024, 8)}</span></li>
                      <li className="flex justify-between items-center"><span className="text-slate-600">運用代行歴</span> <span className="font-bold text-slate-900">{calculateDuration(2024, 12)}</span></li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-primary tracking-widest mb-4 border-b border-slate-200 pb-2">ACHIEVEMENT <span className="ml-2 text-slate-400 font-medium">制作実績</span></h3>
                    <ul className="space-y-4 text-sm md:text-base font-medium">
                      <li className="flex justify-between items-center"><span className="text-slate-600">動画納品本数 (ショート)</span> <span className="font-bold text-slate-900">1000本以上</span></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Works Section */}
        <section id="works" className="scroll-mt-32">
          <SectionTitle title="WORKS" subtitle="制作実績（ショート動画）" />
          <div 
            ref={worksRef}
            className={`flex overflow-x-auto gap-6 md:gap-8 pb-4 no-scrollbar ${isDraggingWorks ? 'cursor-grabbing snap-none select-none' : 'cursor-grab snap-x snap-mandatory'}`}
            onMouseDown={handleWorksMouseDown}
            onMouseLeave={handleWorksMouseLeave}
            onMouseUp={handleWorksMouseUp}
            onMouseMove={handleWorksMouseMove}
          >
            {WORKS_DATA.map((work, i) => (
              <div key={i} className={`flex-none w-[85vw] sm:w-[45vw] md:w-[300px] snap-center flex flex-col gap-3 ${isDraggingWorks ? 'pointer-events-none' : ''}`}>
                
                {/* 役割（Role）タグ */}
                <div className="flex flex-wrap gap-2 pointer-events-none justify-start">
                  {work.roles.map(role => (
                    <span key={role} className="bg-primary text-white text-xs font-bold px-3 py-1.5 tracking-wider shadow-sm">
                      {role}
                    </span>
                  ))}
                </div>

                <div className="w-full aspect-[9/16] bg-slate-900 border-2 border-slate-200 relative group overflow-hidden shadow-sm">
                  {work.type === 'tiktok' ? (
                    // overflow-hiddenな親要素に対して、iframeの高さを大きく取り、下部の概要欄を画面外へ押し出す（v2 embedの仕様を利用）
                    <iframe 
                      src={`https://www.tiktok.com/embed/v2/${work.videoId}`} 
                      className="absolute top-0 left-0 w-full"
                      style={{ height: 'calc(100% + 200px)' }}
                      frameBorder="0" 
                      scrolling="no"
                      allow="autoplay; fullscreen"
                    />
                  ) : work.type === 'youtube' ? (
                    // YouTube Shortsをコントロールなしで背景動画的に配置
                    <iframe 
                      src={`https://www.youtube.com/embed/${work.videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${work.videoId}&showinfo=0&rel=0&modestbranding=1&playsinline=1`} 
                      className="absolute top-0 left-0 w-full h-[130%] -translate-y-[15%] object-cover pointer-events-none"
                      frameBorder="0" 
                      allow="autoplay; fullscreen" 
                    />
                  ) : (
                    <video 
                      src={work.url} 
                      autoPlay 
                      loop 
                      muted 
                      playsInline
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                  )}
                  
                  <div className="absolute inset-0 border-[4px] border-transparent group-hover:border-primary transition-colors duration-300 pointer-events-none z-10"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Custom Scrollbar */}
          {scrollState.width < 100 && (
            <div className="mt-8 flex justify-center">
              <div className="w-[80vw] max-w-[320px] h-2 md:h-3 bg-slate-200 rounded-full overflow-hidden relative shadow-inner">
                <div 
                  className="absolute top-0 h-full bg-slate-400 rounded-full shadow-sm"
                  style={{ 
                    width: `${scrollState.width}%`,
                    left: `${scrollState.left}%` 
                  }}
                ></div>
              </div>
            </div>
          )}
        </section>

        {/* Service Section */}
        <section id="service" className="scroll-mt-32">
          <SectionTitle title="SERVICE" subtitle="対応業務・費用感" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <ServiceCard 
              title="DIRECTION" 
              jpTitle="企画・ディレクション"
              desc="ターゲットや目的に合わせた動画の企画立案から、構成・絵コンテの作成、スケジュールの進行管理まで、プロジェクト全体を緻密に設計します。"
              price="¥50,000〜"
            />
            <ServiceCard 
              title="SHOOTING" 
              jpTitle="撮影"
              desc="シネマライクな高品質機材を使用し、企業VPやインタビュー、商品撮影など、用途とブランドイメージに最適な映像を収録します。"
              price="¥80,000〜 / 日"
            />
            <ServiceCard 
              title="EDITING" 
              jpTitle="動画編集"
              desc="テンポの良いカット編集、視認性の高いテロップ挿入、BGM・SEの選定とカラーグレーディングを通して、プロフェッショナルな映像に仕上げます。"
              price="¥30,000〜 / 本"
            />
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="scroll-mt-32">
          <SectionTitle title="CONTACT" subtitle="お問い合わせ" />
          <div className="bg-white border-2 border-slate-200 p-8 md:p-16 shadow-sm">
            <p className="mb-10 text-slate-700 leading-relaxed font-medium">
              新規のご依頼、お見積もりのご相談など、お気軽にお問い合わせください。<br/>
              内容を確認次第、通常1〜2営業日以内にご連絡いたします。
            </p>

            <div className="flex justify-center gap-6 mb-10">
              <a href="https://line.me/ti/p/-KJKSQ2qAG" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#06C755] transition-colors p-2" aria-label="LINE">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                  <path d="M24 10.304c0-5.369-5.383-9.738-12-9.738-6.616 0-12 4.369-12 9.738 0 4.814 3.514 8.876 8.448 9.589.65.139 1.534.428 1.761 1.004.205.518.069 1.325-.033 1.849-.13.666-.622 2.977-.761 3.593-.167.75.82 1.341 1.532.916 2.802-1.681 7.644-4.8 10.158-7.799C23.084 16.945 24 13.791 24 10.304zM5.382 13.432H3.84v-4.664h1.542v4.664zm3.841 0H7.68V8.768h1.543v4.664zm1.543-4.664h3.839v1.27h-2.296v.421h2.296v1.272h-2.296v.423h2.296v1.278h-3.839v-4.664zm6.91 4.664h-1.543l-2.032-2.736v2.736h-1.543V8.768h1.543l2.032 2.736V8.768h1.543v4.664z"/>
                </svg>
              </a>
              <a href="https://www.chatwork.com/tadanokeita" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#F1374A] transition-colors p-2" aria-label="Chatwork">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                  <path d="M12.445 1.139C5.589 1.139.025 6.1.025 12.213c0 2.368.868 4.568 2.378 6.368L1.144 22.86l4.788-2.613c1.97.904 4.184 1.405 6.513 1.405 6.855 0 12.42-4.962 12.42-11.074 0-6.113-5.565-11.074-12.42-11.074zm-2.083 14.86c-1.344 0-2.434-1.09-2.434-2.434s1.09-2.434 2.434-2.434 2.434 1.09 2.434 2.434-1.09 2.434-2.434 2.434zm3.906-4.498c-1.344 0-2.434-1.09-2.434-2.434s1.09-2.434 2.434-2.434 2.434 1.09 2.434 2.434-1.09 2.434-2.434 2.434h.004z"/>
                </svg>
              </a>
              <a href="https://www.instagram.com/tadanokeita" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#E4405F] transition-colors p-2" aria-label="Instagram">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a href="https://discord.gg/braYVkcj" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#5865F2] transition-colors p-2" aria-label="Discord">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
                  <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
                </svg>
              </a>
            </div>

            <div className="flex items-center gap-4 mb-8">
              <div className="flex-1 h-[2px] bg-slate-100"></div>
              <p className="text-sm font-bold text-slate-400 tracking-widest text-center px-2">OR EMAIL</p>
              <div className="flex-1 h-[2px] bg-slate-100"></div>
            </div>

            <form className="space-y-8" onSubmit={handleFormSubmit}>
              {submitResult && (
                <div className={`p-4 font-bold ${submitResult.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {submitResult.message}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField label="貴社名" type="text" name="company" value={formState.company} onChange={handleInputChange} placeholder="株式会社〇〇" />
                <FormField label="お名前" type="text" name="name" value={formState.name} onChange={handleInputChange} placeholder="山田 太郎" required />
              </div>
              <FormField label="メールアドレス" type="email" name="email" value={formState.email} onChange={handleInputChange} placeholder="example@company.com" required />
              <FormField label="お問い合わせ内容" type="textarea" name="content" value={formState.content} onChange={handleInputChange} placeholder="ご相談の背景や目的、ご予算、希望納期などを可能な範囲でご記入ください。" rows={6} required />
              
              <div className="pt-8 flex justify-center">
                <button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary-dark disabled:bg-slate-400 text-white font-bold py-4 px-16 transition-colors duration-300 tracking-widest text-lg w-full md:w-auto shadow-md">
                  {isSubmitting ? '送信中...' : '送信する'}
                </button>
              </div>
            </form>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="mt-32 py-12 border-t border-slate-200 bg-white relative z-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="font-bold text-xl tracking-widest text-slate-900 mb-4 md:mb-0">K.HASEGAWA</div>
          <p className="text-sm font-medium text-slate-500">&copy; {new Date().getFullYear()} Keita Hasegawa. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
