/* Aebon's Purple Diary — application shell and planning tools. */
(function () {
  'use strict';
  const views = new Map(), actions = new Map(), changes = new Map(), inputs = new Map();
  let renderToken = 0, modalSerial = 0, currentModal = 0;
  const navItems = [
    ['today','오늘','home'],['diary','다이어리','book'],['plans','목표와 플랜','target'],
    ['career','커리어','briefcase'],['trips','여행','suitcase'],['finance','수입과 지출','wallet'],
    ['gallery','갤러리','image'],['boards','내 게시판','grid']
  ];
  const svgPaths = {
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    book:'<path d="M12 5v16M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 1z"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 8-8m0 0h-4m4 0v4"/>',
    briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c6 3 12 3 18 0m-9 0v4"/>',
    suitcase:'<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M9 6V3h6v3M8 6v15m8-15v15"/>',
    wallet:'<path d="M20 7V4H5a2 2 0 0 0 0 4h16v12H5a2 2 0 0 1-2-2V6"/><path d="M21 12h-6v4h6"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 16 5-5 4 4 3-3 6 6"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    check:'<path d="m5 12 4 4L19 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    settings:'<path d="m9 3-1 3-3 1v3l-2 2 2 2v3l3 1 1 3h6l1-3 3-1v-3l2-2-2-2V7l-3-1-1-3z"/><circle cx="12" cy="12" r="3"/>',
    logout:'<path d="M9 4H4v16h5M10 12h11m-4-4 4 4-4 4"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    edit:'<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z"/>',
    heart:'<path d="M12 21S2 14 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 6-10 13-10 13z"/>',
    cloud:'<path d="M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 0 11z"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload:'<path d="M12 16V3M7 8l5-5 5 5M4 16v5h16v-5"/>',
    refresh:'<path d="M20 7V2m0 5h-5M4 17v5m0-5h5M4 8a8 8 0 0 1 13-5l3 4M4 17l3 4a8 8 0 0 0 13-5"/>',
    folder:'<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10H3z"/>',
    bell:'<path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9M9 21h6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
    moon:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10z"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    paw:'<ellipse cx="12" cy="16" rx="5" ry="4"/><ellipse cx="5" cy="9" rx="2" ry="2.6"/><ellipse cx="10" cy="5" rx="2" ry="2.6"/><ellipse cx="16" cy="6" rx="2" ry="2.6"/><ellipse cx="20" cy="11" rx="2" ry="2.6"/>',
    sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5zM20 2v4m-2-2h4"/>',
    flag:'<path d="M4 22V3c5-3 10 3 16 0v11c-6 3-11-3-16 0"/>',
    link:'<path d="m10 13 4-4M7 15l-2 2a3 3 0 0 0 4 4l4-4a3 3 0 0 0 0-4M17 9l2-2a3 3 0 0 0-4-4l-4 4a3 3 0 0 0 0 4"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',
    file:'<path d="M14 2H4v20h16V8zM14 2v6h6M8 13h8m-8 4h6"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>'
  };
  const h = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => {
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
  };
  const uid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=Math.random()*16|0;return(c==='x'?n:(n&3|8)).toString(16);});
  const dayNumber = d => {if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return NaN;const [y,m,n]=d.split('-').map(Number);return Date.UTC(y,m-1,n)/86400000;};
  const addDays=(d,n)=>new Date((dayNumber(d)+n)*86400000).toISOString().slice(0,10);
  const dayDiff=(d,base=today())=>Math.round(dayNumber(d)-dayNumber(base));
  const money=n=>'₩'+new Intl.NumberFormat('ko-KR',{maximumFractionDigits:0}).format(Number(n)||0);
  const fmtDate=d=>d?String(d).slice(0,10).replace(/-/g,'. '):'날짜 미정';
  const icon=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svgPaths[name]||svgPaths.file}</svg>`;
  const profiles=()=>App.db.list('settings').find(r=>r.key==='profile')||{displayName:'애본',headline:'오늘을 기록하고, 내일을 준비해요.'};
  const preferences=()=>App.db.list('settings').find(r=>r.key==='preferences')||{theme:'light',planYear:2027};
  const labelForKind={plans:'목표',tasks:'할 일',entries:'일기',events:'일정',boards:'게시판',cards:'게시글',trips:'여행',transactions:'수입·지출',career:'경력',documents:'문서',albums:'앨범',photos:'사진'};
  const MOODS=[['happy','☺','기쁨'],['proud','✧','뿌듯함'],['excited','♡','설렘'],['calm','☁','평온함'],['tired','☾','지침'],['sad','☂','속상함']];
  const AREAS={'전문성':'✦','자격':'◇','학력':'▱','연구·출판':'✎','프로젝트':'▦','생활·여행':'☁','경제적 계획':'₩'};
  const safeURL=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
  const ddayLabel=d=>{const n=dayDiff(d);return !Number.isFinite(n)?'날짜 미정':n===0?'D-DAY':n>0?'D-'+n:'D+'+Math.abs(n);};
  const progress=plan=>{
    if(plan.progressMode==='manual')return Math.min(100,Math.max(0,Number(plan.manualProgress)||0));
    if(plan.progressMode==='metric')return Number(plan.metricTarget)>0?Math.min(100,Math.max(0,(Number(plan.metricCurrent)||0)/Number(plan.metricTarget)*100)):null;
    const tasks=App.db.list('tasks').filter(t=>t.planId===plan.id && t.status!=='cancelled');
    const parents=new Set(tasks.map(t=>t.parentId).filter(Boolean));
    const leaves=tasks.filter(t=>!parents.has(t.id));
    if(!leaves.length)return null;
    const weight=t=>plan.useWeights?Math.max(.1,Number(t.weight)||1):1;
    return leaves.reduce((s,t)=>s+(t.status==='done'?weight(t):0),0)/leaves.reduce((s,t)=>s+weight(t),0)*100;
  };
  const cashTotals=(month,scope='all')=>{
    let income=0,expense=0,plannedIncome=0,plannedExpense=0;
    for(const t of App.db.list('transactions')){
      if(!(t.date||'').startsWith(month)||scope!=='all'&&t.scope!==scope)continue;
      const amount=Number(t.amount)||0;
      if(t.status==='planned'){if(t.type==='income')plannedIncome+=amount;if(t.type==='expense')plannedExpense+=amount;continue;}
      if(t.type==='income')income+=amount;
      else if(t.type==='expense')expense+=amount;
      else if(t.type==='refund')expense-=amount;
    }
    return {income,expense,net:income-expense,plannedIncome,plannedExpense};
  };
  const App=window.App={
    db:null,params:{},currentView:'today',renderToken:0,navItems,MOODS,AREAS,
    h,uid,today,month:()=>today().slice(0,7),money,fmtDate,icon,safeURL,
    logic:{dayNumber,addDays,dayDiff,ddayLabel,progress,cashTotals},profiles,preferences,
    registerView:(name,view)=>views.set(name,view),
    on:(name,fn)=>actions.set(name,fn),
    onChange:(name,fn)=>changes.set(name,fn),
    onInput:(name,fn)=>inputs.set(name,fn),
    values:form=>Object.fromEntries(new FormData(form).entries()),
    badge:(text,tone='purple')=>`<span class="badge ${h(tone)}">${h(text)}</span>`,
    button:(text,action,attrs={},variant='primary')=>`<button type="button" class="btn ${h(variant)}" data-action="${h(action)}" ${Object.entries(attrs).map(([k,v])=>`data-${h(k.replace(/^data-/,'').replace(/[A-Z]/g,c=>'-'+c.toLowerCase()))}="${h(v)}"`).join(' ')}>${h(text)}</button>`,
    empty:(title,description,action,label)=>`<div class="empty-state"><div class="empty-symbol">✦</div><h3>${h(title)}</h3><p>${h(description)}</p>${action?App.button(label||'추가하기',action,{},'secondary small'):''}</div>`,
    sticker:(id,size=80)=>{const s=(window.STICKERS||[]).find(x=>x.id===id);return `<img src="${h(s?.src||'img/stickers/'+id+'.png')}" class="sticker-img" width="${Number(size)}" height="${Number(size)}" alt="${h(s?.label||id)}" loading="lazy" draggable="false">`;},
    photo:(id,className='')=>`<img class="${h(className)}" data-photo-id="${h(id)}" src="img/ui/photo-placeholder.svg" alt="사진" loading="lazy">`,
    download:(blob,filename)=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);},
    confirm:async message=>window.confirm(message),
    toast:(message,type='success')=>{
      const t=document.createElement('div');t.className='toast '+type;t.innerHTML=icon(type==='error'?'bell':type==='info'?'cloud':'check')+'<span>'+h(message)+'</span>';
      const root=document.getElementById('toast-root');root.append(t);while(root.children.length>3)root.firstElementChild.remove();setTimeout(()=>t.remove(),type==='error'?9000:4200);
    },
    openModal:(title,body,options={})=>{
      const id=++modalSerial;currentModal=id;
      document.getElementById('modal-root').innerHTML=`<div class="modal-backdrop" data-modal-backdrop><section class="modal ${options.wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><h2 id="modal-title">${h(title)}</h2><button type="button" class="icon-btn" data-action="modal.close" aria-label="닫기">${icon('close')}</button></header><form id="modal-form"><div class="modal-body">${body}</div><footer class="modal-footer"><button type="button" class="btn secondary" data-action="modal.close">${h(options.cancelText||'닫기')}</button>${options.onSubmit?`<button class="btn primary" type="submit">${h(options.submitText||'저장하기')}</button>`:''}</footer></form></section></div>`;
      const form=document.getElementById('modal-form');
      form.addEventListener('submit',async e=>{
        e.preventDefault();if(!options.onSubmit)return;
        const btn=form.querySelector('button[type=submit]');if(btn.disabled)return;btn.disabled=true;
        try{await options.onSubmit(form);}
        catch(err){App.toast(friendlyError(err),'error');}
        finally{if(btn.isConnected)btn.disabled=false;}
      });
      document.body.style.overflow='hidden';
      setTimeout(()=>form.querySelector('input:not([type=checkbox]):not([type=file]),textarea,select,button')?.focus(),50);
      App.hydrateMedia(document.getElementById('modal-root'));
    },
    closeModal:()=>{document.getElementById('modal-root').innerHTML='';currentModal=0;document.body.style.overflow='';},
    hydrateMedia:async(scope=document)=>{
      const images=[...scope.querySelectorAll('[data-photo-id]')];
      await Promise.allSettled(images.map(async img=>{
        const photo=App.db?.get('photos',img.dataset.photoId);if(!photo)return;
        const url=await App.db.fileUrl(photo.thumbnail||photo.asset);
        if(img.isConnected){img.src=url;img.alt=photo.caption||photo.title||'나의 사진';}
      }));
    },
    navigate:async(view,params={})=>{
      if(App.flushDraft)await App.flushDraft();
      App.closeModal();closeSidebar();
      const qs=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==null&&v!==undefined&&v!=='')).toString();
      const hash='#/'+view+(qs?'?'+qs:'');
      if(location.hash===hash)await App.refresh();else location.hash=hash;
    },
    refresh:async()=>{
      if(App.flushDraft)await App.flushDraft();
      if(!App.db||!isActive())return renderWelcome();
      const token=++renderToken;
      const [route,qs='']=(location.hash.replace(/^#\/?/,'')||'today').split('?');
      const name=views.has(route)?route:'today';App.currentView=name;App.params=Object.fromEntries(new URLSearchParams(qs));
      applyTheme();
      const view=views.get(name);
      const content=await view.render();
      if(token!==renderToken)return;
      const app=document.getElementById('app');
      if(!document.getElementById('main-content'))app.innerHTML=shellHTML();
      updateShell();
      document.getElementById('main-content').innerHTML=content;
      document.title=(view.title||'오늘')+' · 애본의 보라 다이어리';
      if(view.afterRender)await view.afterRender();
      await App.hydrateMedia(document.getElementById('main-content'));
    },
    taskRows,planCard,upcomingItems
  };
  function friendlyError(err){
    if(err?.code==='CONFLICT')return '다른 창에서 기록이 변경되었습니다. 새로 불러온 뒤 다시 저장해 주세요. 현재 입력은 유지됩니다.';
    if(err?.name==='QuotaExceededError')return '이 브라우저의 저장 공간이 부족합니다. 백업 후 저장 공간을 정리해 주세요.';
    return err?.message||'처리하지 못했어요. 입력 내용과 연결 상태를 확인해 주세요.';
  }
  App.friendlyError=friendlyError;
  function isActive(){return !!App.db&&['local','demo','cloud'].includes(App.db.status().mode);}
  function applyTheme(){document.documentElement.dataset.theme=preferences().theme==='night'?'night':'light';}
  function closeSidebar(){document.querySelector('.sidebar')?.classList.remove('is-open');document.querySelector('.sidebar-overlay')?.remove();}
  function modeLabel(){const mode=App.db.status().mode;return mode==='cloud'?'클라우드 저장':mode==='demo'?'샘플 모드':'이 브라우저에 저장';}
  function shellHTML(){
    return `<div class="app-shell"><aside class="sidebar"><a class="brand" href="#/today"><div class="brand-logo">${icon('paw')}</div><div><div class="brand-title">애본의 보라 다이어리</div><div class="brand-subtitle">MY PURPLE CHAPTER</div></div></a><div class="sidebar-label">MY LITTLE UNIVERSE</div><nav class="nav-group" aria-label="주 메뉴">${navItems.map(([name,label,ic])=>`<button type="button" class="nav-item" data-action="nav" data-view="${name}">${icon(ic)}<span>${label}</span><i class="nav-dot" hidden></i></button>`).join('')}</nav><div class="sidebar-bottom"><div class="sidebar-cat"><p>작게 기록하고<br>길게 성장해요.</p><span>ONE DAY, ONE PAGE</span><img src="img/stickers/read.png" alt="책 읽는 고양이"></div><div class="sidebar-footer"><button data-action="nav" data-view="settings">${icon('settings')} 설정</button><button data-action="auth.signout" title="공간 나가기">${icon('logout')} 나가기</button></div></div></aside><div class="main-panel"><header class="topbar"><button class="icon-btn mobile-menu-toggle" data-action="sidebar.toggle" aria-label="메뉴 열기">${icon('menu')}</button><div class="breadcrumb"><span>나의 공간</span>${icon('chevron')}<strong id="breadcrumb-current">오늘</strong></div><div class="topbar-right"><button class="search-trigger" data-action="search.open"><span>${icon('search')} 기록 검색</span><kbd>⌘ K</kbd></button><span class="mode-indicator" id="mode-indicator"><i class="mode-dot"></i><span></span></span><button class="icon-btn" data-action="data.refresh" aria-label="최신 기록 불러오기" title="최신 기록 불러오기">${icon('refresh')}</button><button class="btn primary" data-action="quick.open">${icon('plus')} 새 기록</button><button class="avatar" data-action="nav" data-view="settings" aria-label="내 설정">애</button></div></header><div id="demo-banner"></div><main id="main-content" class="main-content" tabindex="-1"></main></div><nav class="mobile-bottom" aria-label="모바일 메뉴"><button data-action="nav" data-view="today">${icon('home')}오늘</button><button data-action="nav" data-view="diary">${icon('book')}다이어리</button><button class="mobile-add" data-action="quick.open" aria-label="새 기록">${icon('plus')}</button><button data-action="nav" data-view="plans">${icon('target')}계획</button><button data-action="sidebar.toggle">${icon('grid')}전체</button></nav></div>`;
  }
  function updateShell(){
    document.querySelectorAll('[data-view]').forEach(el=>{el.classList.toggle('active',el.dataset.view===App.currentView);const dot=el.querySelector('.nav-dot');if(dot)dot.hidden=el.dataset.view!==App.currentView;});
    document.getElementById('breadcrumb-current').textContent=views.get(App.currentView)?.title||'오늘';
    const indicator=document.getElementById('mode-indicator');indicator.classList.toggle('cloud',App.db.status().mode==='cloud');indicator.querySelector('span').textContent=modeLabel();
    document.querySelector('.avatar').textContent=(profiles().displayName||'나').slice(0,1);
    document.getElementById('demo-banner').innerHTML=App.db.status().mode==='demo'?'<div class="demo-banner"><span>샘플 기록으로 둘러보는 공간이에요. 개인 기록과 별도로 저장됩니다.</span><button data-action="auth.local">내 빈 다이어리 시작</button></div>':'';
  }
  function renderWelcome(){
    document.documentElement.dataset.theme='light';
    const configured=App.db?.status().configured;
    document.getElementById('app').innerHTML=`<div class="welcome"><section class="welcome-art"><img class="welcome-bg" src="img/backgrounds/night-garden.png" alt=""><a class="brand" href="#"><div class="brand-logo">${icon('paw')}</div><div><div class="brand-title">애본의 보라 다이어리</div><div class="brand-subtitle">MY PURPLE CHAPTER</div></div></a><div class="welcome-copy"><div class="eyebrow">A LITTLE RECORD, A BIG TOMORROW</div><h1>오늘의 기록이<br>내일의 나를 만듭니다.</h1><p>목표를 향한 작은 한 걸음부터<br>오래 간직하고 싶은 순간까지.<br>나만을 위한 페이지를 펼쳐보세요.</p><img class="welcome-cat" src="img/stickers/happy.png" alt="웃는 흰 고양이"></div><div class="welcome-bottom">PLAN · GROW · REMEMBER</div></section><section class="welcome-auth"><div class="login-card"><div class="login-eyebrow">WELCOME TO YOUR SPACE</div><h2>나의 공간으로</h2><p>매일 조금씩, 나답게 채워가는 기록.<br>당신의 새로운 챕터가 여기서 시작돼요.</p>${configured?`<button class="btn primary" data-action="auth.google">${icon('lock')} Google로 로그인</button><button class="btn secondary" data-action="auth.email">이메일 코드로 로그인</button><div class="login-divider">또는 이 기기에서</div><button class="btn secondary" data-action="auth.local">로컬 개인 다이어리 열기</button>`:`<span class="login-local-tag">설치 없이 바로 시작</span><button class="btn primary" data-action="auth.local">${icon('book')} 이 브라우저에서 시작</button><button class="btn secondary" data-action="auth.demo">${icon('sparkles')} 샘플 다이어리 둘러보기</button>`}<p class="login-note">${configured?'클라우드 로그인은 허용된 본인 계정만 사용할 수 있어요.':'로컬 기록은 현재 브라우저에만 저장돼요. 설정에서 전체 백업을 내려받거나 Supabase를 연결할 수 있어요.'}</p><div class="login-tools"><button data-action="config.open">${configured?'연결 설정':'Supabase 연결하기'}</button><a href="START_HERE.html" target="_blank" rel="noopener">사용 안내</a>${configured?'<button data-action="auth.demo">샘플 보기</button>':''}</div></div></section></div>`;
  }
  function heading(eyebrow,title,subtitle,buttons=''){return `<div class="page-heading"><div><span class="eyebrow">${h(eyebrow)}</span><h1>${h(title)}</h1><p>${h(subtitle)}</p></div><div class="toolbar">${buttons}</div></div>`;}
  App.heading=heading;
  function taskRows(tasks,{compact=false}={}){
    if(!tasks.length)return '<p class="muted small" style="padding:20px 0">여유로운 자리예요. 작은 할 일부터 적어보세요.</p>';
    return `<div class="task-list">${tasks.map(t=>`<div class="task-row ${t.status==='done'?'done':''}"><button class="check-button ${t.status==='done'?'done':''}" data-action="task.toggle" data-id="${h(t.id)}" aria-label="${h(t.title)} ${t.status==='done'?'완료 해제':'완료'}">${t.status==='done'?icon('check'):''}</button><span class="priority ${h(t.priority||'B')}">${h(t.priority||'B')}</span><div class="task-content"><a href="#" class="task-title" data-action="task.edit" data-id="${h(t.id)}">${h(t.title)}</a><div class="task-meta">${t.dueDate?`<span style="${dayDiff(t.dueDate)<0&&t.status!=='done'?'color:#bb718f':''}">${h(fmtDate(t.dueDate))}${dayDiff(t.dueDate)<0&&t.status!=='done'?' · 기한 지남':''}</span>`:''}${t.planId?'<span>'+h(App.db.get('plans',t.planId)?.title||'연결된 플랜')+'</span>':''}${t.repeat&&t.repeat!=='none'?'<span>↻ 반복</span>':''}${t.status==='deferred'?'<span>이월</span>':''}</div></div><div class="row-actions"><button data-action="task.defer" data-id="${h(t.id)}" title="내일로 이월">${icon('clock')}</button>${compact?'':`<button data-action="task.delete" data-id="${h(t.id)}" title="삭제">${icon('trash')}</button>`}</div></div>`).join('')}</div>`;
  }
  function planCard(plan){
    const pct=progress(plan);return `<article class="card plan-card"><div class="inline-actions"><div class="plan-icon">${h(AREAS[plan.area]||'✦')}</div><span class="spacer"></span>${App.badge(plan.status==='complete'?'목표 완료':plan.status==='paused'?'잠시 쉬는 중':plan.area||'성장')}${App.button('열기','plan.open',{id:plan.id},'ghost small')}</div><h3>${h(plan.title)}</h3><p class="plan-description">${h(plan.description||plan.successCriteria||'나를 위한 다음 한 걸음')}</p><div class="plan-meta">${plan.targetDate?icon('calendar')+' '+h(fmtDate(plan.targetDate)):'목표일을 자유롭게 정해보세요.'}</div><div class="progress"><div class="progress-bar" style="width:${pct||0}%"></div></div><div class="plan-footer"><span>${plan.progressMode==='manual'?'직접 입력':plan.progressMode==='metric'?h((plan.metricCurrent||0)+' / '+(plan.metricTarget||0)+' '+(plan.unit||'')):'할 일 기준'}</span><span>${pct===null?'진행 기준 미설정':Math.round(pct)+'%'}</span></div></article>`;
  }
  function anniversaryInYear(e,year){
    const monthDay=(e.date||'').slice(5);let d=year+'-'+monthDay;
    if(monthDay==='02-29'&&new Date(Date.UTC(year,1,29)).getUTCMonth()!==1)d=year+(e.feb29==='mar1'?'-03-01':'-02-28');
    return d;
  }
  App.anniversaryInYear=anniversaryInYear;
  function upcomingItems(){
    const out=[];
    App.db.list('events').forEach(e=>{
      let date=e.date;
      if(e.repeat==='yearly'){date=anniversaryInYear(e,Number(today().slice(0,4)));if(dayDiff(date)<0)date=anniversaryInYear(e,Number(today().slice(0,4))+1);}
      if(date)out.push({id:e.id,title:e.title,date,kind:'events',icon:e.type==='anniversary'?'heart':'calendar'});
    });
    App.db.list('plans').filter(p=>p.targetDate&&p.status!=='complete').forEach(p=>out.push({id:p.id,title:p.title,date:p.targetDate,kind:'plans',icon:'target'}));
    App.db.list('trips').filter(t=>t.startDate).forEach(t=>out.push({id:t.id,title:t.title,date:t.startDate,kind:'trips',icon:'suitcase'}));
    App.db.list('career').filter(c=>c.expiresAt).forEach(c=>out.push({id:c.id,title:c.title+' 갱신',date:c.expiresAt,kind:'career',icon:'briefcase'}));
    return out.filter(x=>dayDiff(x.date)>=-30).sort((a,b)=>a.date.localeCompare(b.date));
  }
  App.registerView('today',{title:'오늘',render:()=>{
    const date=today(), tasks=App.db.list('tasks'), pending=tasks.filter(t=>!['done','cancelled'].includes(t.status));
    const due=pending.filter(t=>(t.scheduledDate||t.dueDate||date)<=date).sort((a,b)=>(a.priority||'B').localeCompare(b.priority||'B')).slice(0,4);
    const done=tasks.filter(t=>t.status==='done'&&(t.completedAt||'').slice(0,10)===date).length;
    const entry=App.db.list('entries').filter(e=>e.date===date&&(!e.period||e.period==='day')).sort((a,b)=>(b._updated||'').localeCompare(a._updated||''))[0];
    const plans=App.db.list('plans').filter(p=>p.status!=='complete').slice(0,3), upcoming=upcomingItems().filter(e=>dayDiff(e.date)>=0).slice(0,3), total=cashTotals(date.slice(0,7));
    const weekly=[...Array(7)].map((_,i)=>addDays(date,i-6));
    const dayTitle=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',weekday:'long'}).format(new Date(date+'T12:00:00+09:00'));
    return `<div class="page-stack">${heading('MY EVERYDAY CHAPTER','오늘도, 나답게',dayTitle,App.button('오늘의 일기','nav',{view:'diary'},'secondary'))}<section class="hero-card"><img class="hero-background" src="img/backgrounds/lavender-desk.png" alt=""><span class="eyebrow">MAKE A LITTLE ROOM FOR YOURSELF</span><h2>${h(profiles().displayName||'나')}님, 오늘은 어떤<br>페이지를 채워볼까요?</h2><p>배운 것 하나, 해낸 것 하나.<br>오늘의 작은 기록이 내일의 나를 만들어요.</p><div class="hero-actions"><button class="btn primary" data-action="nav" data-view="diary">${icon('edit')} 오늘 기록하기</button><button class="btn secondary" data-action="diary.year2027">2027년 계획</button></div><img class="hero-cat" src="img/stickers/study.png" alt="공부하는 고양이"><span class="hero-date">MY PURPLE DIARY · ${date.slice(0,4)}</span></section><div class="grid-4"><div class="stat-card"><div class="stat-top">오늘 완료한 일<span class="stat-icon">${icon('check')}</span></div><div class="stat-number">${done}<small>개</small></div><p class="stat-foot">작은 완료도 소중한 한 걸음</p></div><div class="stat-card"><div class="stat-top">진행 중인 플랜<span class="stat-icon">${icon('target')}</span></div><div class="stat-number">${App.db.list('plans').filter(p=>p.status==='active').length}<small>개</small></div><p class="stat-foot">차근차근, 나의 속도로</p></div><div class="stat-card"><div class="stat-top">이번 달의 기록<span class="stat-icon">${icon('book')}</span></div><div class="stat-number">${App.db.list('entries').filter(e=>(e.date||'').startsWith(date.slice(0,7))&&(!e.period||e.period==='day')).length}<small>페이지</small></div><p class="stat-foot">나를 알아가는 시간</p></div><div class="stat-card"><div class="stat-top">쌓아온 성과<span class="stat-icon">${icon('star')}</span></div><div class="stat-number">${App.db.list('career').filter(c=>c.verified).length}<small>개</small></div><p class="stat-foot">확인한 경력과 성취 기록</p></div></div><div class="today-main"><div class="stack"><section class="card"><header class="card-head"><h2>${icon('edit')} 오늘의 기록</h2><span class="muted">${date.slice(5).replace('-',' / ')}</span></header><div class="journal-preview ${entry?.body?'':'empty'}">${h(entry?.body||'오늘 나에게 어떤 일이 있었나요?\\n기억하고 싶은 작은 순간부터 적어보세요.').replace(/\\n/g,'\n')}</div><footer class="journal-preview-footer"><div class="mini-stickers">${(entry?.stickers?.slice(0,3)||[{id:'calm'}]).map(s=>App.sticker(s.id,60)).join('')}</div><button class="btn ghost small" data-action="nav" data-view="diary">일기 펼치기 ${icon('arrow')}</button></footer></section><section class="card"><header class="card-head"><h2>${icon('check')} 오늘의 중요한 일</h2><button class="link-button" data-action="nav" data-view="tasks">모두 보기 →</button></header>${taskRows(due,{compact:true})}<button class="link-button" data-action="task.add" style="margin-top:10px">+ 작은 할 일 추가하기</button></section></div><div class="today-side stack"><section class="card"><header class="card-head"><h3>${icon('flag')} 다가오는 날</h3><button class="icon-btn" data-action="event.add" aria-label="일정 추가">${icon('plus')}</button></header><div class="dday-list">${upcoming.length?upcoming.map(e=>`<button class="dday-item" style="border:0;text-align:left;width:100%" data-action="record.open" data-kind="${e.kind}" data-id="${e.id}"><span class="dday-number">${ddayLabel(e.date)}</span><div><p class="dday-title">${h(e.title)}</p><p class="dday-date">${h(fmtDate(e.date))}</p></div>${icon(e.icon)}</button>`).join(''):App.empty('기다리는 날을 적어보세요','시험, 여행, 기념일을 함께 기억해요.','event.add','D-day 추가')}</div></section><section class="card"><header class="card-head"><h3>${icon('wallet')} 이번 달의 흐름</h3><button class="link-button" data-action="nav" data-view="finance">보기 →</button></header><div class="balance-summary"><div class="balance-item"><span>수입</span><p class="amount-income" style="font-size:18px">${money(total.income)}</p></div><div class="balance-item"><span>지출</span><p class="amount-expense" style="font-size:18px">${money(total.expense)}</p></div></div><div class="money-track"><span style="width:${total.income?Math.min(100,Math.max(0,total.expense/total.income*100)):0}%"></span></div><p class="small muted" style="margin-top:10px">확정 거래 기준 · 예정 거래 별도</p></section><section class="card"><header class="card-head"><h3>${icon('heart')} 일주일의 마음</h3></header><div class="mood-week">${weekly.map(d=>{const en=App.db.list('entries').find(e=>e.date===d&&e.mood&&(!e.period||e.period==='day'));const mood=MOODS.find(m=>m[0]===en?.mood);return `<div class="mood-day"><div class="mood-symbol" title="${h(mood?.[2]||'기록 없음')}">${mood?.[1]||'·'}</div><span>${d.slice(8)}</span></div>`;}).join('')}</div></section></div></div><section><header class="card-head"><h2>조금씩 자라는 나의 목표</h2><button class="link-button" data-action="nav" data-view="plans">플랜 모두 보기 →</button></header>${plans.length?`<div class="grid-3">${plans.map(planCard).join('')}</div>`:App.empty('나를 위한 첫 목표','새로운 배움, 자격, 여행까지. 이루고 싶은 일을 적어보세요.','plan.add','목표 만들기')}</section></div>`;
  }});
  App.registerView('tasks',{title:'할 일 모아보기',render:()=>{
    const filter=App.params.filter||'open',search=App.params.q||'',planId=App.params.plan||'';
    let items=App.db.list('tasks').filter(t=>!planId||t.planId===planId);
    items=items.filter(t=>(t.title||'').toLowerCase().includes(search.toLowerCase()));
    if(filter==='open')items=items.filter(t=>!['done','cancelled'].includes(t.status));
    if(filter==='today')items=items.filter(t=>(t.scheduledDate||t.dueDate)===today());
    if(filter==='overdue')items=items.filter(t=>t.dueDate&&dayDiff(t.dueDate)<0&&!['done','cancelled'].includes(t.status));
    if(filter==='done')items=items.filter(t=>t.status==='done');
    items.sort((a,b)=>(a.dueDate||'9999').localeCompare(b.dueDate||'9999')||(a.priority||'B').localeCompare(b.priority||'B'));
    return `<div class="page-stack">${heading('ONE SMALL STEP','할 일 모아보기','한 번에 하나씩. 오늘 할 수 있는 일부터.',App.button('+ 할 일','task.add'))}<div class="toolbar"><div class="tabs">${[['open','진행할 일'],['today','오늘'],['overdue','기한 지남'],['done','완료'],['all','전체']].map(([v,l])=>`<button class="tab ${filter===v?'active':''}" data-action="tasks.filter" data-filter="${v}">${l}</button>`).join('')}</div><select data-change="tasks.plan" aria-label="플랜별 보기"><option value="">모든 플랜</option>${App.db.list('plans').map(p=>`<option value="${p.id}" ${p.id===planId?'selected':''}>${h(p.title)}</option>`).join('')}</select><input class="search-field" placeholder="할 일 검색" value="${h(search)}" data-change="tasks.search" aria-label="할 일 검색"></div><section class="card">${items.length?taskRows(items):App.empty('이 목록은 비어 있어요','다른 필터를 선택하거나 새로운 할 일을 추가해보세요.','task.add','할 일 추가')}</section></div>`;
  }});
  function taskForm(task={}){
    return `<div class="field"><label for="task-title">할 일</label><input id="task-title" name="title" required maxlength="180" value="${h(task.title||'')}" placeholder="어떤 한 걸음을 내디딜까요?"></div><div class="form-grid"><div class="field"><label>실행일</label><input type="date" name="scheduledDate" value="${h(task.scheduledDate||today())}"></div><div class="field"><label>마감일</label><input type="date" name="dueDate" value="${h(task.dueDate||'')}"></div><div class="field"><label>우선순위</label><select name="priority">${[['A','A · 꼭 할 일'],['B','B · 중요한 일'],['C','C · 여유가 있으면']].map(([v,l])=>`<option value="${v}" ${(task.priority||'B')===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>상태</label><select name="status">${[['todo','미시작'],['doing','진행 중'],['done','완료'],['deferred','연기'],['cancelled','취소']].map(([v,l])=>`<option value="${v}" ${(task.status||'todo')===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field span-2"><label>연결할 플랜</label><select name="planId"><option value="">연결하지 않음</option>${App.db.list('plans').map(p=>`<option value="${p.id}" ${task.planId===p.id?'selected':''}>${h(p.title)}</option>`).join('')}</select></div><div class="field"><label>반복</label><select name="repeat">${[['none','반복 없음'],['daily','완료하면 다음 날'],['weekly','완료하면 다음 주'],['monthly','완료하면 다음 달']].map(([v,l])=>`<option value="${v}" ${(task.repeat||'none')===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>반복 종료일</label><input type="date" name="repeatUntil" value="${h(task.repeatUntil||'')}"></div><div class="field"><label>가중치 (플랜에서 사용 시)</label><input type="number" min="0.1" max="1000" step="0.1" name="weight" value="${Number(task.weight)||1}"></div></div><div class="field"><label>메모</label><textarea name="notes">${h(task.notes||'')}</textarea></div>`;
  }
  function openTask(task={}){
    App.openModal(task.id?'할 일 수정':'작은 할 일 추가',taskForm(task),{onSubmit:async form=>{
      const v=App.values(form);if(!v.title.trim())throw Error('할 일을 입력해 주세요.');
      const rec={...task,...v,title:v.title.trim(),weight:Number(v.weight)||1};
      if(v.dueDate!==task.dueDate&&task.dueDate)rec.originalDueDate=task.originalDueDate||task.dueDate;
      if(v.status==='done'&&task.status!=='done')rec.completedAt=today()+'T12:00:00+09:00';else if(v.status!=='done')rec.completedAt='';
      const saved=await App.db.save('tasks',rec);
      if(v.status==='done'&&task.status!=='done')await createNextTask(saved);
      App.closeModal();App.toast('할 일을 저장했어요.');await App.refresh();
    }});
  }
  async function deterministicId(text){
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));digest[6]=(digest[6]&15)|64;digest[8]=(digest[8]&63)|128;
    const hex=[...digest.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('');return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  async function createNextTask(task){
    if(!task.repeat||task.repeat==='none')return;
    const base=task.scheduledDate||task.dueDate||today();let next;
    if(task.repeat==='daily')next=addDays(base,1);else if(task.repeat==='weekly')next=addDays(base,7);else{
      const [y,m,d]=base.split('-').map(Number),end=new Date(Date.UTC(y,m+1,0)).getUTCDate();next=new Date(Date.UTC(y,m,Math.min(d,end))).toISOString().slice(0,10);
    }
    if(task.repeatUntil&&next>task.repeatUntil)return;
    const root=task.recurrenceRoot||task.id,key=root+':'+next,id=await deterministicId(key);
    if(App.db.get('tasks',id))return;
    const nextTask={...task,id,status:'todo',scheduledDate:next,dueDate:task.dueDate?addDays(task.dueDate,dayDiff(next,base)):'',completedAt:'',recurrenceRoot:root,recurrenceKey:key};
    delete nextTask._rev;delete nextTask._created;delete nextTask._updated;delete nextTask._deleted;
    await App.db.save('tasks',nextTask);
  }
  App.registerView('plans',{title:'목표와 플랜',render:()=>{
    const filter=App.params.filter||'all';let plans=App.db.list('plans');if(filter!=='all')plans=plans.filter(p=>p.status===filter);
    const id=App.params.planId,plan=id?App.db.get('plans',id):null;
    if(plan){const pct=progress(plan),tasks=App.db.list('tasks').filter(t=>t.planId===id);return `<div class="page-stack">${heading('MY GROWTH PLAN',plan.title,plan.area||'성장',App.button('목록','nav',{view:'plans'},'secondary')+App.button('수정','plan.edit',{id},'primary'))}<section class="card"><div class="grid-2"><div><span class="eyebrow">WHY THIS MATTERS</span><p style="margin-top:12px">${h(plan.description||'이 목표가 나에게 중요한 이유를 적어보세요.')}</p><p class="small muted" style="margin-top:12px">성공 기준: ${h(plan.successCriteria||'아직 정하지 않았어요.')}</p></div><div><div class="inline-actions" style="justify-content:space-between"><span class="muted small">${plan.progressMode==='manual'?'직접 입력한 진행률':plan.progressMode==='metric'?'수치형 목표':'할 일 기준 진행률'}</span><h2>${pct===null?'미설정':Math.round(pct)+'%'}</h2></div><div class="progress" style="margin:20px 0"><div class="progress-bar" style="width:${pct||0}%"></div></div><div class="inline-actions"><span class="small muted">${fmtDate(plan.startDate)} — ${fmtDate(plan.targetDate)}</span><span class="spacer"></span>${App.badge(plan.targetDate?ddayLabel(plan.targetDate):'목표일 미정')}</div></div></div></section><section class="card"><header class="card-head"><h2>목표를 향한 한 걸음</h2>${App.button('+ 할 일','task.add',{plan:id},'secondary small')}</header>${taskRows(tasks)}<p class="small muted" style="margin-top:18px">실행률과 실제 성과는 별도예요. 자격 취득이나 수료는 커리어에서 확인해 주세요.</p></section><div class="inline-actions">${App.button(plan.status==='complete'?'목표 다시 열기':'목표 달성 확인','plan.complete',{id},'primary')}${App.button('목표 삭제','plan.delete',{id},'danger small')}</div></div>`;}
    return `<div class="page-stack">${heading('GROW AT YOUR OWN PACE','조금씩, 더 넓은 나로','오늘의 배움과 앞으로의 가능성을 연결해요.',App.button('+ 새 플랜','plan.add'))}<div class="toolbar"><div class="tabs">${[['all','모든 플랜'],['active','진행 중'],['complete','목표 완료'],['paused','쉬는 중']].map(([v,l])=>`<button class="tab ${filter===v?'active':''}" data-action="plans.filter" data-filter="${v}">${l}</button>`).join('')}</div><span class="muted small">경력 · 자격 · 학력 · 연구 · 프로젝트 · 생활</span></div>${plans.length?`<div class="grid-3">${plans.map(planCard).join('')}</div>`:App.empty('나의 다음 챕터를 그려보세요','언제까지, 무엇을 이루고 싶은지 적고 작은 할 일로 나눠보세요.','plan.add','첫 플랜 만들기')}</div>`;
  }});
  function openPlan(plan={}){
    App.openModal(plan.id?'플랜 수정':'나를 위한 새 플랜',`<div class="field"><label>플랜 이름</label><input name="title" required maxlength="160" placeholder="이루고 싶은 나의 목표" value="${h(plan.title||'')}"></div><div class="form-grid"><div class="field"><label>영역</label><select name="area">${Object.keys(AREAS).map(a=>`<option ${plan.area===a?'selected':''}>${h(a)}</option>`).join('')}</select></div><div class="field"><label>상태</label><select name="status">${[['active','진행 중'],['paused','잠시 쉬는 중'],['complete','목표 완료']].map(([v,l])=>`<option value="${v}" ${(plan.status||'active')===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>시작일</label><input name="startDate" type="date" value="${h(plan.startDate||today())}"></div><div class="field"><label>목표일</label><input name="targetDate" type="date" value="${h(plan.targetDate||'')}"></div></div><div class="field"><label>이 목표가 나에게 중요한 이유</label><textarea name="description">${h(plan.description||'')}</textarea></div><div class="field"><label>성공했다고 판단할 기준</label><input name="successCriteria" placeholder="예: 수료증을 받고 결과물을 완성한다" value="${h(plan.successCriteria||'')}"></div><div class="form-grid"><div class="field"><label>진행률 계산</label><select name="progressMode">${[['tasks','할 일 완료 기준'],['manual','직접 입력'],['metric','시간·금액·수량 기준']].map(([v,l])=>`<option value="${v}" ${(plan.progressMode||'tasks')===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>직접 입력 진행률 (%)</label><input type="number" name="manualProgress" min="0" max="100" value="${Number(plan.manualProgress)||0}"></div><div class="field"><label>수치 목표</label><input name="metricTarget" type="number" min="0" step="any" value="${Number(plan.metricTarget)||0}"></div><div class="field"><label>현재 달성 수치</label><input name="metricCurrent" type="number" min="0" step="any" value="${Number(plan.metricCurrent)||0}"></div><div class="field"><label>단위</label><input name="unit" value="${h(plan.unit||'')}" placeholder="시간, 권, 원"></div><div class="field"><label>가중치</label><label class="check-label"><input type="checkbox" name="useWeights" ${plan.useWeights?'checked':''}> 할 일별 가중치 적용</label></div></div>`,{wide:true,onSubmit:async form=>{
      const v=App.values(form);if(v.targetDate&&v.startDate&&v.targetDate<v.startDate)throw Error('목표일은 시작일 이후로 정해 주세요.');
      if(v.progressMode==='metric'&&Number(v.metricTarget)<=0)throw Error('수치 목표를 0보다 크게 입력해 주세요.');
      const rec=await App.db.save('plans',{...plan,...v,title:v.title.trim(),manualProgress:Number(v.manualProgress)||0,metricTarget:Number(v.metricTarget)||0,metricCurrent:Number(v.metricCurrent)||0,useWeights:!!form.elements.useWeights.checked});
      App.closeModal();App.toast('플랜을 저장했어요.');await App.navigate('plans',{planId:rec.id});
    }});
  }
  App.on('nav',el=>App.navigate(el.dataset.view,el.dataset.date?{date:el.dataset.date}:{}));
  App.on('modal.close',()=>App.closeModal());
  App.on('sidebar.toggle',()=>{
    const side=document.querySelector('.sidebar');if(!side)return;
    if(side.classList.contains('is-open'))closeSidebar();else{side.classList.add('is-open');const o=document.createElement('div');o.className='sidebar-overlay';o.addEventListener('click',closeSidebar);document.body.append(o);}
  });
  App.on('quick.open',()=>App.openModal('어떤 기록을 남길까요?',`<div class="quick-grid">${[['task.add','check','할 일'],['quick.diary','book','오늘의 일기'],['event.add','calendar','일정·기념일'],['plan.add','target','성장 플랜'],['quick.expense','wallet','지출'],['quick.photo','image','사진'],['quick.career','briefcase','경력·성과'],['quick.trip','suitcase','여행'],['quick.board','grid','내 게시판']].map(([a,i,t])=>`<button type="button" data-action="${a}">${icon(i)}${t}</button>`).join('')}</div>`));
  App.on('quick.diary',()=>App.navigate('diary'));
  App.on('quick.expense',async()=>{await App.navigate('finance');await actions.get('finance.add')?.({dataset:{type:'expense'}});});
  App.on('quick.photo',()=>App.navigate('gallery'));
  App.on('quick.career',()=>App.navigate('career'));
  App.on('quick.trip',()=>App.navigate('trips'));
  App.on('quick.board',()=>App.navigate('boards'));
  App.on('task.add',el=>openTask({planId:el.dataset.plan||'',tripId:el.dataset.trip||'',scheduledDate:el.dataset.date||(App.currentView==='diary'?App.params.date:'')||today()}));
  App.on('task.edit',el=>{const t=App.db.get('tasks',el.dataset.id);if(t)openTask(t);});
  App.on('task.toggle',async el=>{const t=App.db.get('tasks',el.dataset.id);if(!t)return;const done=t.status!=='done';const saved=await App.db.save('tasks',{...t,status:done?'done':'todo',completedAt:done?today()+'T12:00:00+09:00':''});if(done)await createNextTask(saved);App.toast(done?'한 걸음을 마쳤어요. 잘했어요!':'다시 할 일로 옮겼어요.');await App.refresh();});
  App.on('task.defer',async el=>{const t=App.db.get('tasks',el.dataset.id);await App.db.save('tasks',{...t,status:'deferred',scheduledDate:addDays(today(),1)});App.toast('마감일은 유지하고 내일로 이월했어요.');await App.refresh();});
  App.on('task.delete',async el=>{if(await App.confirm('이 할 일을 휴지통으로 옮길까요?')){await App.db.remove('tasks',el.dataset.id);await App.refresh();}});
  App.on('tasks.filter',el=>App.navigate('tasks',{...App.params,filter:el.dataset.filter}));
  App.onChange('tasks.plan',el=>App.navigate('tasks',{...App.params,plan:el.value}));
  App.onChange('tasks.search',el=>App.navigate('tasks',{...App.params,q:el.value}));
  App.on('plan.add',()=>openPlan());
  App.on('plan.open',el=>App.navigate('plans',{planId:el.dataset.id}));
  App.on('plan.edit',el=>openPlan(App.db.get('plans',el.dataset.id)||{}));
  App.on('plans.filter',el=>App.navigate('plans',{filter:el.dataset.filter}));
  App.on('plan.complete',async el=>{const p=App.db.get('plans',el.dataset.id);if(p.status!=='complete'&&!(await App.confirm('목표의 성공 기준을 달성했나요? 달성을 확인하면 완료로 기록합니다.')))return;await App.db.save('plans',{...p,status:p.status==='complete'?'active':'complete',achievedAt:today()});App.toast('목표 상태를 기록했어요.');await App.refresh();});
  App.on('plan.delete',async el=>{if(await App.confirm('플랜을 휴지통으로 옮길까요? 연결된 할 일은 남겨둡니다.')){await App.db.remove('plans',el.dataset.id);await App.navigate('plans');}});
  App.on('data.refresh',async()=>{if(App.flushDraft)await App.flushDraft();await App.db.refresh();await App.refresh();App.toast('최신 기록을 불러왔어요.');});
  App.on('auth.local',async()=>{App.closeModal();await App.db.startLocal({demo:false});location.hash='#/today';await App.refresh();});
  App.on('auth.demo',async()=>{App.closeModal();await App.db.startLocal({demo:true});await seedDemo();location.hash='#/today';await App.refresh();});
  App.on('auth.google',async()=>{await App.db.signInGoogle();});
  App.on('auth.signout',async()=>{if(App.flushDraft)await App.flushDraft();await App.db.signOut();window.dispatchEvent(new Event('diary-session-end'));App.flushDraft=null;renderWelcome();location.hash='';});
  App.on('auth.email',()=>{
    App.openModal('이메일로 로그인',`<div class="field"><label>등록한 이메일</label><input name="email" type="email" autocomplete="email" required placeholder="name@example.com"></div><p class="small muted">이메일로 받은 로그인 코드를 다음 화면에 입력해 주세요. Supabase 이메일 템플릿과 본인 계정 등록이 필요합니다.</p>`,{submitText:'로그인 코드 받기',onSubmit:async form=>{
      const email=App.values(form).email.trim();await App.db.sendEmailCode(email);
      App.openModal('로그인 코드 확인',`<p class="muted small" style="margin-bottom:18px">${h(email)}로 보낸 코드를 입력해 주세요.</p><div class="field"><label>이메일 인증 코드</label><input name="code" required autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6,8}" minlength="6" maxlength="8"></div>`,{submitText:'로그인',onSubmit:async codeForm=>{
        await App.db.verifyEmailCode(email,App.values(codeForm).code.trim());App.closeModal();location.hash='#/today';await App.refresh();
      }});return false;
    }});
  });
  App.on('config.open',()=>{
    const c=App.db.config||window.DIARY_CONFIG||{};
    App.openModal('Supabase 연결 설정',`<p class="help-panel" style="margin-bottom:18px">프로젝트 URL과 공개용 Publishable 키를 확인할 수 있어요. 데이터베이스와 본인 계정은 설정 안내에 따라 준비해 주세요.</p><div class="field"><label>프로젝트 URL</label><input type="url" name="url" required placeholder="https://your-project.supabase.co" value="${h(c.url||c.supabaseUrl||'')}"></div><div class="field"><label>Publishable key</label><textarea name="key" required rows="3" placeholder="sb_publishable_...">${h(c.key||c.supabaseKey||'')}</textarea><small>secret / service_role 키는 입력하지 마세요.</small></div><div class="field"><label>로그인 복귀 주소</label><input name="siteUrl" type="url" placeholder="https://yourname.github.io/your-repo/" value="${h(c.siteUrl||(location.protocol==='file:'?'':location.origin+location.pathname))}"><small>Google 로그인은 GitHub Pages 또는 localhost 웹 주소에서 사용합니다.</small></div><p class="small muted" style="margin:12px 0">${window.DIARY_CONFIG?.url&&window.DIARY_CONFIG?.key?'새로고침하면 config.js의 프로젝트 설정이 적용돼요. 영구적으로 바꾸려면 아래에서 설정 파일을 내려받아 교체해 주세요.':'입력한 설정은 이 브라우저에 저장돼요. 모든 기기에 적용하려면 아래 설정 파일을 내려받아 배포해 주세요.'}</p><div class="inline-actions"><a href="START_HERE.html" target="_blank" rel="noopener" class="btn secondary small">설정 안내 열기</a><button type="button" class="btn ghost small" data-action="config.download">현재 설정 파일 내려받기</button></div>`,{onSubmit:async form=>{
      await App.db.configure(App.values(form));App.closeModal();App.toast(window.DIARY_CONFIG?.url&&window.DIARY_CONFIG?.key?'이 탭에 연결 설정을 적용했어요. 변경을 유지하려면 설정 파일도 교체해 주세요.':'연결 설정을 저장했어요. 로그인해서 시작해 주세요.');
      if(!isActive())renderWelcome();else await App.refresh();
    }});
  });
  App.on('config.download',()=>{
    const form=document.getElementById('modal-form'),data=form?App.values(form):App.db.config;
    if(form&&!form.reportValidity())return;
    window.DiaryStorage.validateConfig(data);
    const cfg={url:data.url||'',key:data.key||'',siteUrl:data.siteUrl||'',bucket:'days27_private',appName:'애본의 보라 다이어리'};
    App.download(new Blob(['window.DIARY_CONFIG = '+JSON.stringify(cfg,null,2)+';\n'],{type:'text/javascript'}),'config.js');
    App.toast('압축을 푼 폴더의 config.js를 이 파일로 교체하면 돼요.');
  });
  App.on('search.open',()=>{
    App.openModal('나의 기록 찾기','<div class="field"><input id="global-search" data-input="search.query" placeholder="제목, 내용, 기관, 태그 검색" aria-label="전체 기록 검색" autocomplete="off"></div><div id="global-search-results" class="search-results"><p class="muted small">두 글자 이상 입력해 주세요.</p></div>',{wide:true});
  });
  App.onInput('search.query',el=>{
    const q=el.value.trim().toLowerCase(),target=document.getElementById('global-search-results');if(q.length<2){target.innerHTML='<p class="muted small">두 글자 이상 입력해 주세요.</p>';return;}
    const results=[];for(const kind of Object.keys(labelForKind))for(const r of App.db.list(kind)){const text=[r.title,r.body,r.summary,r.description,r.institution,r.destination,r.caption,(r.tags||[]).join?.(' ')||r.tags].join(' ').toLowerCase();if(text.includes(q))results.push({kind,r});}
    target.innerHTML=results.length?results.slice(0,50).map(({kind,r})=>`<button type="button" class="search-result" data-action="record.open" data-kind="${kind}" data-id="${r.id}"><p>${h(r.title||r.name||'제목 없는 기록')}</p><span>${h(labelForKind[kind])} · ${h(r.date||r.startDate||r._created?.slice(0,10)||'')}</span></button>`).join(''):'<p class="muted small">일치하는 기록이 없어요.</p>';
  });
  App.on('record.open',async el=>{
    const {kind,id}=el.dataset,r=App.db.get(kind,id);if(!r)return;
    if(kind==='tasks'){openTask(r);return;}
    if(kind==='events'){App.openEvent?.(r);return;}
    if(kind==='entries'){await App.navigate('diary',{date:r.date,mode:r.period==='year'?'year':r.period==='month'?'month':r.period==='week'?'week':'day',entryId:id});return;}
    const map={plans:['plans',{planId:id}],trips:['trips',{tripId:id}],boards:['boards',{boardId:id}],cards:['boards',{boardId:r.boardId}],photos:['gallery',{}],albums:['gallery',{albumId:id}],transactions:['finance',{month:(r.date||today()).slice(0,7)}],career:['career',{}],documents:['career',{tab:'documents'}]};
    const dest=map[kind];if(dest)await App.navigate(dest[0],dest[1]);
  });
  async function seedDemo(){
    if(App.db.list('plans').length||App.db.list('entries').length)return;
    const d=today(),future=n=>addDays(d,n);
    const plans=[
      {title:'나의 전문성을 한 단계 더',area:'전문성',description:'새로운 도구를 익히고 작은 결과물을 완성하기',startDate:d,targetDate:future(60),successCriteria:'직접 만든 결과물과 학습 기록 남기기',status:'active',progressMode:'tasks'},
      {title:'자격 도전 준비',area:'자격',description:'나에게 필요한 자격을 살펴보고 차근차근 준비하기',startDate:d,targetDate:future(90),successCriteria:'응시 계획과 학습 과정 완성',status:'active',progressMode:'tasks'},
      {title:'나를 위한 쉼과 여행',area:'생활·여행',description:'새로운 풍경을 만나고 일상에 여백 만들기',startDate:d,targetDate:future(30),status:'active',progressMode:'tasks'}
    ];
    const ps=[];for(const p of plans)ps.push(await App.db.save('plans',p));
    for(const [title,planId,status,priority] of [['오늘 배운 내용 정리하기',ps[0].id,'todo','A'],['공부할 자료 살펴보기',ps[1].id,'todo','B'],['나를 위한 시간 30분',ps[2].id,'todo','B'],['작은 실습 하나 완성하기',ps[0].id,'done','A']])await App.db.save('tasks',{title,planId,status,priority,scheduledDate:d,dueDate:d,weight:1,repeat:'none',completedAt:status==='done'?d+'T12:00:00+09:00':''});
    await App.db.save('entries',{date:d,period:'day',title:'나를 위한 새로운 챕터',body:'오늘은 앞으로의 나를 위한 작은 계획을 세웠다.\n크게 시작하지 않아도 괜찮다. 꾸준히 배우고, 해낸 일을 기록하기.\n이 공간에는 내가 좋아하는 순간과 성장의 흔적을 함께 남겨야지.',mood:'proud',stickers:[{id:'proud',x:8,y:15,rotation:-6,scale:1},{id:'study',x:37,y:15,rotation:5,scale:1},{id:'star',x:67,y:22,rotation:0,scale:.7}],photoIds:[]});
    for(let i=1;i<7;i++)await App.db.save('entries',{date:future(-i),period:'day',title:'하루의 작은 기록',body:'오늘의 배움과 기억할 순간을 적어두었다.',mood:MOODS[(i+2)%6][0],stickers:[],photoIds:[]});
    await App.db.save('events',{title:'나의 성장 돌아보기',date:future(14),type:'event',repeat:'none'});
    await App.db.save('events',{title:'새로운 여행의 시작',date:future(30),type:'event',repeat:'none'});
    await App.db.save('transactions',{title:'샘플 수입',date:d,amount:1800000,type:'income',status:'actual',scope:'work',category:'업무 수입',method:'bank'});
    await App.db.save('transactions',{title:'샘플 학습비',date:d,amount:120000,type:'expense',status:'actual',scope:'personal',category:'학습',method:'card'});
    await App.db.save('transactions',{title:'샘플 생활비',date:d,amount:420000,type:'expense',status:'actual',scope:'personal',category:'생활',method:'bank'});
    await App.db.save('boards',{title:'아이디어 노트',description:'떠오르는 생각과 만들어보고 싶은 것',icon:'✦',color:'#7848a7',view:'cards',fields:[]});
    await App.db.save('settings',{key:'profile',displayName:'애본',headline:'이 화면의 기록과 금액은 사용법을 보여주는 샘플입니다.'});
  }
  async function runAction(map,key,el,event){
    const fn=map.get(key);if(!fn)return;
    try{await fn(el,event);}catch(err){App.toast(friendlyError(err),'error');}
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('.skip-link')){e.preventDefault();document.getElementById('main-content')?.focus();return;}
    const el=e.target.closest('[data-action]');if(el){if(el.tagName==='A')e.preventDefault();if(!el.disabled)runAction(actions,el.dataset.action,el,e);}
    if(e.target.hasAttribute('data-modal-backdrop'))App.closeModal();
  });
  document.addEventListener('change',e=>{const el=e.target.closest('[data-change]');if(el)runAction(changes,el.dataset.change,el,e);});
  document.addEventListener('input',e=>{const el=e.target.closest('[data-input]');if(el)runAction(inputs,el.dataset.input,el,e);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){App.closeModal();closeSidebar();}
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&isActive()){e.preventDefault();runAction(actions,'search.open',e.target,e);}
    if(e.key==='Tab'&&currentModal){const focus=[...document.querySelectorAll('.modal button:not(:disabled),.modal input:not(:disabled),.modal textarea,.modal select,.modal a[href]')].filter(el=>el.offsetParent!==null);if(focus.length){const first=focus[0],last=focus[focus.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}
  });
  window.addEventListener('hashchange',()=>{if(App.db&&isActive())App.refresh().catch(e=>App.toast(friendlyError(e),'error'));});
  window.addEventListener('online',()=>App.toast('인터넷이 다시 연결되었어요.','info'));
  window.addEventListener('offline',()=>App.toast(App.db?.status().mode==='cloud'?'연결이 끊어졌어요. 저장 상태를 확인해 주세요.':'인터넷 없이도 이 브라우저에 기록할 수 있어요.','info'));
  document.addEventListener('DOMContentLoaded',async()=>{
    try{App.db=new window.DiaryStorage(window.DIARY_CONFIG||{});App.db.onChange(detail=>{if(detail.type==='signed-out'){window.dispatchEvent(new Event('diary-session-end'));App.flushDraft=null;App.closeModal();renderWelcome();App.toast('로그인이 종료되었어요. 다시 로그인해 주세요.','info');}});await App.db.init();if(isActive())await App.refresh();else renderWelcome();}
    catch(err){renderWelcome();App.toast(friendlyError(err),'error');}
  });
})();

