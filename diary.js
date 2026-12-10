/* Calendar, journal editor, anniversaries and sticker placement. */
(function(){
  'use strict';
  const A=window.App,h=A.h,icon=A.icon,db=()=>A.db,today=A.today;
  const {addDays,dayDiff,dayNumber}=A.logic;
  let editor=null,saveTimer=null,savePromise=null,drag=null;
  window.addEventListener('diary-session-end',()=>{clearTimeout(saveTimer);if(editor)editor.pending=null;editor=null;drag=null;A.flushDraft=null;});
  const weekdays=['월','화','수','목','금','토','일'];
  function validDate(d){return /^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(dayNumber(d))&&new Date(dayNumber(d)*86400000).toISOString().slice(0,10)===d;}
  function selectedDate(){return validDate(A.params.date)?A.params.date:today();}
  const dayEntries=date=>db().list('entries').filter(e=>e.date===date&&(!e.period||e.period==='day')).sort((a,b)=>(b._updated||'').localeCompare(a._updated||''));
  function monday(date){const d=new Date(dayNumber(date)*86400000).getUTCDay();return addDays(date,-((d+6)%7));}
  function dayItems(date){
    const items=[];
    db().list('tasks').filter(t=>(t.scheduledDate||t.dueDate)===date&&t.status!=='cancelled').forEach(t=>items.push({title:t.title,type:'task',done:t.status==='done',id:t.id}));
    db().list('events').forEach(e=>{
      const ed=e.repeat==='yearly'?A.anniversaryInYear(e,Number(date.slice(0,4))):e.date;
      if(ed===date||e.repeat!=='yearly'&&e.endDate&&date>=ed&&date<=e.endDate)items.push({title:e.title,type:e.type||'event',time:e.time,id:e.id});
    });
    db().list('trips').filter(t=>t.startDate<=date&&(t.endDate||t.startDate)>=date).forEach(t=>items.push({title:t.title,type:'trip',id:t.id}));
    return items;
  }
  function monthGrid(date,mini=false){
    const year=Number(date.slice(0,4)),month=Number(date.slice(5,7));
    const first=`${year}-${String(month).padStart(2,'0')}-01`,start=monday(first),days=Array.from({length:42},(_,i)=>addDays(start,i));
    if(mini)return `<div class="mini-calendar-grid">${weekdays.map(w=>'<span>'+w+'</span>').join('')}${days.map(d=>d.slice(5,7)!==first.slice(5,7)?'<span></span>':`<button class="${d===today()?'is-today':''} ${dayEntries(d).length?'has-entry':''}" data-action="diary.day" data-date="${d}" title="${d}">${Number(d.slice(8))}</button>`).join('')}</div>`;
    return `<div class="calendar">${weekdays.map(w=>'<div class="weekday">'+w+'</div>').join('')}${days.map(d=>{const items=dayItems(d),en=dayEntries(d)[0],mood=A.MOODS.find(m=>m[0]===en?.mood);return `<button class="calendar-day ${d===today()?'today':''} ${d.slice(5,7)!==first.slice(5,7)?'outside':''}" data-action="diary.day" data-date="${d}" aria-label="${d} 일기 열기"><span class="day-number">${Number(d.slice(8))}</span><span style="float:right;font-size:11px">${mood?.[1]||''}</span>${items.slice(0,3).map(x=>`<div class="calendar-event ${h(x.type)}">${x.done?'✓ ':''}${h(x.title)}</div>`).join('')}${items.length>3?'<div class="calendar-more">+'+(items.length-3)+' 더보기</div>':''}${en&&!items.length?'<div class="calendar-event">✎ 나의 기록</div>':''}</button>`;}).join('')}</div>`;
  }
  function calendarToolbar(mode,date){
    const label=mode==='year'?date.slice(0,4)+'년':mode==='month'?date.slice(0,4)+'년 '+Number(date.slice(5,7))+'월':mode==='week'?A.fmtDate(monday(date))+' 주간':A.fmtDate(date);
    return `<div class="toolbar calendar-month-heading" style="justify-content:space-between"><div class="date-nav"><button class="icon-btn" data-action="diary.prev" aria-label="이전 기간">${icon('left')}</button><span class="date-label">${h(label)}</span><button class="icon-btn" data-action="diary.next" aria-label="다음 기간">${icon('chevron')}</button><button class="btn ghost small" data-action="diary.today">오늘</button></div><div class="tabs">${[['year','연간'],['month','월간'],['week','주간'],['day','일간']].map(([v,t])=>`<button class="tab ${v===mode?'active':''}" data-action="diary.mode" data-mode="${v}">${t}</button>`).join('')}</div></div>`;
  }
  function periodPanel(mode,date){
    const key=mode==='year'?date.slice(0,4):mode==='month'?date.slice(0,7):monday(date);
    const rec=db().list('entries').find(e=>e.period===mode&&e.periodKey===key);
    const label={year:'올해의 방향과 회고',month:'이번 달에 남기고 싶은 것',week:'이번 주의 중요한 일과 회고'}[mode];
    return `<section class="card"><header class="card-head"><h2>${icon('edit')} ${label}</h2><button class="btn secondary small" data-action="period.save" data-mode="${mode}" data-key="${key}" data-date="${date}" data-id="${rec?.id||''}">기록 저장</button></header><textarea id="period-note" class="period-note" placeholder="내가 중요하게 생각하는 것, 이루고 싶은 것, 배운 것을 적어보세요.">${h(rec?.body||'')}</textarea></section>`;
  }
  function daily(date){
    const candidates=dayEntries(date),entry=(A.params.entryId?db().get('entries',A.params.entryId):null)||candidates[0];
    editor={date,base:entry||{date,period:'day',title:'',body:'',mood:'',stickers:[],photoIds:[]},extra:{mood:entry?.mood||'',stickers:JSON.parse(JSON.stringify(entry?.stickers||[])),photoIds:[...(entry?.photoIds||[])]},pending:null,selected:-1,lastError:null};
    A.flushDraft=flushDraft;
    const tasks=db().list('tasks').filter(t=>(t.scheduledDate||t.dueDate)===date&&t.status!=='cancelled');
    const events=dayItems(date).filter(x=>x.type!=='task').sort((a,b)=>(a.time||'').localeCompare(b.time||''));
    return `<div class="diary-layout"><section class="paper-card"><header class="card-head"><span class="eyebrow">A PAGE JUST FOR ME</span><span id="diary-save-status" class="diary-save-status">${entry?'저장된 기록':'새로운 페이지'}</span></header><div class="toolbar" style="justify-content:space-between;margin-bottom:10px"><input type="date" value="${date}" data-change="diary.date" aria-label="일기 날짜" style="width:155px;font-size:12px"><div class="inline-actions"><button class="btn ghost small" data-action="entry.template">글감</button><button class="btn ghost small" data-action="entry.print" title="일기 인쇄 또는 PDF 저장">${icon('download')}</button></div></div>${candidates.length>1?`<div class="field"><label>이날의 다른 기록</label><select data-change="entry.select">${candidates.map(e=>`<option value="${e.id}" ${e.id===entry?.id?'selected':''}>${h(e.title||'제목 없는 기록')}</option>`).join('')}</select></div>`:''}<input id="entry-title" class="diary-title" placeholder="오늘의 제목을 붙여볼까요?" value="${h(entry?.title||'')}" data-input="entry.changed" maxlength="200" aria-label="일기 제목"><div class="mood-picker" aria-label="오늘의 기분">${A.MOODS.map(([id,symbol,label])=>`<button class="mood-option ${editor.extra.mood===id?'active':''}" data-action="entry.mood" data-mood="${id}" aria-pressed="${editor.extra.mood===id}"><span>${symbol}</span>${label}</button>`).join('')}</div><textarea id="entry-body" class="journal-body" data-input="entry.changed" placeholder="오늘은 어떤 하루였나요?&#10;마음에 남은 순간을 천천히 기록해보세요." aria-label="일기 본문">${h(entry?.body||'')}</textarea><div id="entry-sticker-stage" class="sticker-stage" aria-label="고양이 스티커 꾸미기"></div><div id="entry-sticker-controls" class="sticker-controls"></div><div id="entry-photo-grid" class="entry-photos"></div><div class="inline-actions" style="margin-top:22px"><button class="btn secondary small" data-action="entry.photos">${icon('image')} 사진 붙이기</button><button class="btn ghost small" data-action="entry.text-download">글 내려받기</button><span class="spacer"></span><button class="btn primary small" data-action="entry.save">${icon('check')} 저장</button></div><div id="diary-recovery"></div>${entry?`<div class="text-right" style="margin-top:15px"><button class="link-button" data-action="entry.delete" data-id="${entry.id}">이 일기 휴지통으로</button></div>`:''}</section><aside class="stack"><section class="card"><header class="card-head"><h3>${icon('check')} 이날의 할 일</h3><button class="icon-btn" data-action="task.add" aria-label="할 일 추가">${icon('plus')}</button></header>${A.taskRows(tasks,{compact:true})}</section><section class="card"><header class="card-head"><h3>${icon('clock')} 시간과 약속</h3><button class="icon-btn" data-action="event.add" data-date="${date}" aria-label="일정 추가">${icon('plus')}</button></header>${events.length?`<div class="timeline">${events.map(e=>`<div class="timeline-row"><span class="timeline-time">${h(e.time||'하루')}</span><span class="timeline-dot"></span><div class="timeline-label"><button class="link-button" style="padding:0;text-align:left" data-action="record.open" data-kind="${e.type==='trip'?'trips':'events'}" data-id="${e.id}">${h(e.title)}</button></div></div>`).join('')}</div>`:'<p class="small muted">아직 정해진 약속이 없어요.<br>나를 위한 시간도 적어보세요.</p>'}</section><section class="card"><header class="card-head"><h3>${icon('paw')} 마음을 붙여요</h3><span class="small muted">고양이 18종</span></header><div class="sticker-tray">${(window.STICKERS||[]).map(s=>`<button data-action="entry.sticker-add" data-id="${h(s.id)}" title="${h(s.label)}">${A.sticker(s.id,60)}<span>${h(s.label)}</span></button>`).join('')}</div><p class="small muted" style="margin-top:14px;line-height:1.8">스티커를 누르면 일기 아래에 붙어요.<br>끌어서 옮기거나 선택 후 크기와 각도를 바꿔보세요.</p></section></aside></div>`;
  }
  A.registerView('diary',{title:'다이어리',render:()=>{
    const mode=['year','month','week','day'].includes(A.params.mode)?A.params.mode:'day',date=selectedDate();
    if(mode!=='day'){editor=null;A.flushDraft=null;}
    let body='';
    if(mode==='day')body=daily(date);
    if(mode==='month')body=`<section class="card calendar-card">${monthGrid(date)}</section>${periodPanel(mode,date)}`;
    if(mode==='year'){
      const year=date.slice(0,4),entries=db().list('entries').filter(e=>(e.date||'').startsWith(year)&&(!e.period||e.period==='day'));
      body=`<div class="grid-3"><div class="stat-card"><div class="stat-top">나의 ${year}년</div><div class="stat-number">${entries.length}<small>페이지</small></div></div><div class="stat-card"><div class="stat-top">올해를 향한 목표</div><div class="stat-number">${db().list('plans').filter(p=>(p.targetDate||'').startsWith(year)).length}<small>개</small></div></div><div class="stat-card"><div class="stat-top">기록한 여행</div><div class="stat-number">${db().list('trips').filter(t=>(t.startDate||'').startsWith(year)).length}<small>번</small></div></div></div>${periodPanel(mode,date)}<div class="year-grid">${Array.from({length:12},(_,i)=>{const d=year+'-'+String(i+1).padStart(2,'0')+'-01';return `<section class="mini-calendar"><h3><span>${i+1}월</span><button class="link-button" data-action="diary.month" data-date="${d}" aria-label="${i+1}월 보기">↗</button></h3>${monthGrid(d,true)}</section>`;}).join('')}</div>`;
    }
    if(mode==='week'){
      const start=monday(date);body=`<div class="week-grid">${Array.from({length:7},(_,i)=>{const d=addDays(start,i),items=dayItems(d);return `<section class="week-day ${d===today()?'is-today':''}"><h3><button class="link-button" data-action="diary.day" data-date="${d}">${weekdays[i]}<span>${Number(d.slice(8))}</span></button></h3><div>${items.map(e=>`<div class="calendar-event ${h(e.type)}">${e.time?h(e.time)+' ':''}${e.done?'✓ ':''}${h(e.title)}</div>`).join('')}${dayEntries(d).length?'<p class="small muted">✎ 일기 '+dayEntries(d).length+'개</p>':''}<button class="link-button" data-action="diary.day" data-date="${d}">기록 열기</button></div></section>`;}).join('')}</div>${periodPanel(mode,date)}`;
    }
    return `<div class="page-stack">${A.heading('MY TIME, MY STORY','나의 시간을 담는 페이지','기록하고 싶은 날을 골라, 마음껏 채워보세요.',A.button('+ 일정·기념일','event.add',{date},'secondary'))}${calendarToolbar(mode,date)}${body}</div>`;
  },afterRender:()=>{
    if(editor){renderStickers();renderEntryPhotos();const stage=document.getElementById('entry-sticker-stage');stage?.addEventListener('pointerdown',startDrag);}
  }});
  function readDraft(){
    if(!editor)return null;
    return {...editor.base,date:editor.date,period:'day',title:document.getElementById('entry-title')?.value||'',body:document.getElementById('entry-body')?.value||'',...JSON.parse(JSON.stringify(editor.extra))};
  }
  function status(text,tone=''){const el=document.getElementById('diary-save-status');if(el){el.textContent=text;el.className='diary-save-status '+tone;}}
  function queueSave(){
    if(!editor)return;editor.pending=readDraft();status('입력 중…');clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>flushDraft().catch(()=>{}),900);
  }
  async function flushDraft(){
    clearTimeout(saveTimer);if(savePromise)return savePromise;if(!editor?.pending)return;
    const current=editor;
    savePromise=(async()=>{
      while(current.pending){
        const payload=current.pending;current.pending=null;status('저장 중…');
        try{
          const rec=await db().save('entries',{...payload,id:current.base.id,_rev:current.base._rev});
          current.base=rec;current.lastError=null;
          if(!current.pending)status('자동 저장됨','saved');
          const recovery=document.getElementById('diary-recovery');if(recovery)recovery.innerHTML='';
        }catch(e){
          current.pending=current.pending||payload;current.lastError=e;status('저장하지 못했어요','error');
          const el=document.getElementById('diary-recovery');if(el)el.innerHTML=`<div class="warning-panel" style="margin-top:15px">${h(A.friendlyError(e))}<div class="inline-actions" style="margin-top:10px"><button class="btn secondary small" data-action="entry.text-download">현재 글 내려받기</button><button class="btn secondary small" data-action="entry.reload">최신 기록 다시 불러오기</button></div></div>`;
          throw e;
        }
      }
    })().finally(()=>{savePromise=null;});
    return savePromise;
  }
  function renderStickers(){
    const stage=document.getElementById('entry-sticker-stage');if(!stage||!editor)return;
    stage.innerHTML=editor.extra.stickers.map((s,i)=>`<div class="placed-sticker ${editor.selected===i?'selected':''}" role="button" tabindex="0" aria-label="${h((window.STICKERS||[]).find(x=>x.id===s.id)?.label||'스티커')} 선택" data-index="${i}" style="left:${Number(s.x)||0}%;top:${Number(s.y)||0}%;width:${74*(Number(s.scale)||1)}px;height:${74*(Number(s.scale)||1)}px;transform:rotate(${Number(s.rotation)||0}deg)">${A.sticker(s.id,80)}</div>`).join('');
    const control=document.getElementById('entry-sticker-controls');if(control)control.innerHTML=editor.selected>=0?'<button class="btn ghost small" data-action="entry.sticker-smaller">작게</button><button class="btn ghost small" data-action="entry.sticker-larger">크게</button><button class="btn ghost small" data-action="entry.sticker-rotate">회전</button><button class="btn ghost small" data-action="entry.sticker-remove">떼기</button>':'';
  }
  function renderEntryPhotos(){
    const el=document.getElementById('entry-photo-grid');if(!el||!editor)return;
    el.innerHTML=editor.extra.photoIds.map(id=>`<div class="entry-photo">${A.photo(id)}<button data-action="entry.photo-remove" data-id="${h(id)}" aria-label="일기에서 사진 떼기">×</button></div>`).join('');A.hydrateMedia(el);
  }
  function startDrag(e){
    const element=e.target.closest('.placed-sticker');if(!element||!editor)return;
    e.preventDefault();const i=Number(element.dataset.index);editor.selected=i;
    const s=editor.extra.stickers[i],stage=e.currentTarget,rect=stage.getBoundingClientRect();
    drag={index:i,startX:e.clientX,startY:e.clientY,x:Number(s.x)||0,y:Number(s.y)||0,rect};
    element.setPointerCapture?.(e.pointerId);renderStickers();
  }
  document.addEventListener('pointermove',e=>{
    if(!drag||!editor)return;
    const s=editor.extra.stickers[drag.index];if(!s)return;
    const width=74*(s.scale||1),maxX=Math.max(0,100-width/drag.rect.width*100),maxY=Math.max(0,100-width/drag.rect.height*100);
    s.x=Math.min(maxX,Math.max(0,drag.x+(e.clientX-drag.startX)/drag.rect.width*100));s.y=Math.min(maxY,Math.max(0,drag.y+(e.clientY-drag.startY)/drag.rect.height*100));
    const el=document.querySelector(`.placed-sticker[data-index="${drag.index}"]`);if(el){el.style.left=s.x+'%';el.style.top=s.y+'%';}
  });
  document.addEventListener('pointerup',()=>{if(drag){drag=null;queueSave();}});
  document.addEventListener('keydown',e=>{
    const el=e.target.closest?.('.placed-sticker');if(!el||!editor)return;
    const i=Number(el.dataset.index);editor.selected=i;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();renderStickers();return;}
    const delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];
    if(delta){e.preventDefault();const s=editor.extra.stickers[i];s.x=Math.max(0,Math.min(85,(Number(s.x)||0)+delta[0]));s.y=Math.max(0,Math.min(45,(Number(s.y)||0)+delta[1]));renderStickers();document.querySelector(`.placed-sticker[data-index="${i}"]`)?.focus();queueSave();}
  });
  window.addEventListener('beforeunload',e=>{if(editor?.pending||savePromise){e.preventDefault();e.returnValue='';}});
  function movePeriod(direction){
    const date=selectedDate(),mode=A.params.mode||'day';let next=date;
    if(mode==='day')next=addDays(date,direction);
    if(mode==='week')next=addDays(date,7*direction);
    if(mode==='month'){const [y,m]=date.split('-').map(Number);next=new Date(Date.UTC(y,m-1+direction,1)).toISOString().slice(0,10);}
    if(mode==='year')next=(Number(date.slice(0,4))+direction)+'-01-01';
    return A.navigate('diary',{mode,date:next});
  }
  A.on('diary.prev',()=>movePeriod(-1));A.on('diary.next',()=>movePeriod(1));
  A.on('diary.today',()=>A.navigate('diary',{mode:A.params.mode||'day',date:today()}));
  A.on('diary.year2027',()=>A.navigate('diary',{mode:'year',date:'2027-01-01'}));
  A.on('diary.mode',el=>A.navigate('diary',{mode:el.dataset.mode,date:selectedDate()}));
  A.on('diary.day',el=>A.navigate('diary',{mode:'day',date:el.dataset.date}));
  A.on('diary.month',el=>A.navigate('diary',{mode:'month',date:el.dataset.date}));
  A.onChange('diary.date',el=>validDate(el.value)&&A.navigate('diary',{mode:'day',date:el.value}));
  A.onChange('entry.select',el=>A.navigate('diary',{mode:'day',date:selectedDate(),entryId:el.value}));
  A.onInput('entry.changed',()=>queueSave());
  A.on('entry.save',async()=>{queueSave();await flushDraft();A.toast('오늘의 기록을 저장했어요.');});
  A.on('entry.mood',el=>{if(!editor)return;editor.extra.mood=editor.extra.mood===el.dataset.mood?'':el.dataset.mood;document.querySelectorAll('.mood-option').forEach(b=>{b.classList.toggle('active',b.dataset.mood===editor.extra.mood);b.setAttribute('aria-pressed',b.dataset.mood===editor.extra.mood);});queueSave();});
  A.on('entry.sticker-add',el=>{if(!editor)return;if(editor.extra.stickers.length>=24){A.toast('한 페이지에는 스티커 24개까지 붙일 수 있어요.','info');return;}editor.extra.stickers.push({id:el.dataset.id,x:Math.min(75,editor.extra.stickers.length*15%80),y:10,rotation:0,scale:1});editor.selected=editor.extra.stickers.length-1;renderStickers();queueSave();});
  for(const [action,fn] of [['smaller',s=>s.scale=Math.max(.45,(Number(s.scale)||1)-.15)],['larger',s=>s.scale=Math.min(1.5,(Number(s.scale)||1)+.15)],['rotate',s=>s.rotation=((Number(s.rotation)||0)+15)%360]]){
    A.on('entry.sticker-'+action,()=>{const s=editor?.extra.stickers[editor.selected];if(s){fn(s);renderStickers();queueSave();}});
  }
  A.on('entry.sticker-remove',()=>{if(editor?.selected>=0){editor.extra.stickers.splice(editor.selected,1);editor.selected=-1;renderStickers();queueSave();}});
  A.on('entry.photo-remove',el=>{if(editor){editor.extra.photoIds=editor.extra.photoIds.filter(id=>id!==el.dataset.id);renderEntryPhotos();queueSave();}});
  A.on('entry.text-download',()=>{const r=readDraft();if(r)A.download(new Blob([r.date+'\n'+r.title+'\n\n'+r.body],{type:'text/plain;charset=utf-8'}),'나의_일기_'+r.date+'.txt');});
  A.on('entry.reload',async()=>{if(await A.confirm('저장되지 않은 화면의 수정 내용을 버리고 최신 기록을 불러올까요? 필요한 글은 먼저 내려받아 주세요.')){clearTimeout(saveTimer);if(editor)editor.pending=null;A.flushDraft=null;await db().refresh();await A.refresh();}});
  A.on('entry.delete',async el=>{if(await A.confirm('이 일기를 휴지통으로 옮길까요? 사진 원본은 갤러리에 남아요.')){await flushDraft();await db().remove('entries',el.dataset.id);editor=null;A.flushDraft=null;await A.navigate('diary',{date:selectedDate(),mode:'day'});}});
  A.on('entry.template',()=>A.openModal('오늘의 글감',`<p class="small muted" style="margin-bottom:15px">지금 쓴 글 아래에 질문을 덧붙여요.</p><div class="stack">${[['growth','오늘 배운 것과 성장'],['review','잘한 일과 내일의 한 걸음'],['travel','여행의 한 장면'],['memory','기억하고 싶은 날']].map(([id,t])=>`<button type="button" class="btn secondary" data-action="entry.template-insert" data-id="${id}">${t}</button>`).join('')}</div>`));
  A.on('entry.template-insert',el=>{
    const templates={growth:'오늘 새롭게 배운 것\n\n실제로 해본 것\n\n다음에 이어갈 것',review:'오늘 잘한 일\n\n어려웠던 순간\n\n내일의 작은 한 걸음',travel:'오늘 만난 풍경\n\n기억할 장소와 맛\n\n마음에 남은 순간',memory:'오늘이 특별한 이유\n\n함께한 사람과 순간\n\n미래의 나에게'};
    const area=document.getElementById('entry-body');if(area){area.value+=(area.value?'\n\n':'')+(templates[el.dataset.id]||'');queueSave();}A.closeModal();
  });
  A.on('entry.photos',()=>{
    const photos=db().list('photos');
    A.openModal('일기에 사진 붙이기',`<label class="field"><span>새 사진 올리기</span><input type="file" name="entryPhotos" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif"></label><p class="small muted" style="margin-bottom:16px">선택한 사진은 갤러리에도 원본으로 보관돼요. 한 파일은 최대 20MB.</p><div class="photo-grid" style="grid-template-columns:repeat(3,1fr)">${photos.map(p=>`<label class="photo-card"><div style="position:relative">${A.photo(p.id)}<input type="checkbox" name="photoIds" value="${p.id}" ${editor.extra.photoIds.includes(p.id)?'checked':''} style="position:absolute;left:8px;top:8px"></div><div class="photo-card-body"><p class="small">${h(p.title||p.date)}</p></div></label>`).join('')}</div>`,{wide:true,submitText:'선택한 사진 붙이기',onSubmit:async form=>{
      const ids=new FormData(form).getAll('photoIds'),files=[...form.elements.entryPhotos.files];
      for(const file of files){const asset=await db().putFile(file);const photo=await db().save('photos',{title:file.name,date:editor.date,caption:'',tags:[],asset});ids.push(photo.id);}
      editor.extra.photoIds=[...new Set(ids)];renderEntryPhotos();queueSave();await flushDraft();A.closeModal();A.toast('사진을 일기에 붙였어요.');
    }});
  });
  A.on('entry.print',async()=>{
    await flushDraft();if(!editor)return;
    const r=editor.base,popup=window.open('','_blank');if(!popup){A.toast('인쇄 창의 팝업을 허용해 주세요.','info');return;}
    const photos=await Promise.all((r.photoIds||[]).map(async id=>{const p=db().get('photos',id);return p?{url:await db().fileUrl(p.asset),caption:p.caption||p.title||''}:null;}));
    const base=new URL('.',location.href).href;
    popup.document.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${h(r.title||r.date)}</title><style>@page{size:A4;margin:20mm}body{font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#35204f;max-width:170mm;margin:20px auto;line-height:1.9}h1{font-size:26px;font-weight:400}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}.photos{display:grid;grid-template-columns:1fr 1fr;gap:15px}.photos img{width:100%;max-height:240px;object-fit:contain}.stickers img{width:80px;height:80px;object-fit:contain}button{padding:12px 20px;border:0;background:#7848a7;color:white;border-radius:10px;margin:20px 0}@media print{button{display:none}}</style></head><body><button id="print">인쇄 / PDF 저장</button><p>${h(r.date)} · ${h(A.MOODS.find(m=>m[0]===r.mood)?.[2]||'나의 기록')}</p><h1>${h(r.title||'오늘의 기록')}</h1><pre>${h(r.body||'')}</pre><div class="stickers">${(r.stickers||[]).map(s=>`<img src="${h(new URL('img/stickers/'+s.id+'.png',base).href)}" alt="">`).join('')}</div><div class="photos">${photos.filter(Boolean).map(p=>`<figure><img src="${h(p.url)}" alt="${h(p.caption)}"><figcaption>${h(p.caption)}</figcaption></figure>`).join('')}</div></body></html>`);
    popup.document.close();popup.document.getElementById('print').onclick=()=>popup.print();popup.focus();
  });
  A.on('period.save',async el=>{
    const previous=el.dataset.id?db().get('entries',el.dataset.id):null;
    await db().save('entries',{...(previous||{}),period:el.dataset.mode,periodKey:el.dataset.key,date:el.dataset.date,title:el.dataset.key+' 회고',body:document.getElementById('period-note').value,mood:'',photoIds:[],stickers:[]});A.toast('기간별 기록을 저장했어요.');await A.refresh();
  });
  function openEvent(event={}){
    const date=event.date||selectedDate();
    A.openModal(event.id?'일정·기념일 수정':'기억할 날 추가',`<div class="field"><label>이름</label><input name="title" required maxlength="160" value="${h(event.title||'')}" placeholder="무엇을 기억하고 싶나요?"></div><div class="form-grid"><div class="field"><label>종류</label><select name="type">${[['event','일정'],['anniversary','기념일'],['exam','시험·마감']].map(([v,l])=>`<option value="${v}" ${(event.type||'event')===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>기준 날짜</label><input name="date" type="date" required value="${h(date)}"></div><div class="field"><label>시작 시간 (선택)</label><input name="time" type="time" value="${h(event.time||'')}"></div><div class="field"><label>종료 시간 (선택)</label><input name="endTime" type="time" value="${h(event.endTime||'')}"></div><div class="field"><label>종료 날짜 (선택)</label><input name="endDate" type="date" value="${h(event.endDate||'')}"></div><div class="field"><label>반복</label><select name="repeat"><option value="none" ${event.repeat!=='yearly'?'selected':''}>반복 없음</option><option value="yearly" ${event.repeat==='yearly'?'selected':''}>매년 같은 날</option></select></div><div class="field span-2"><label>2월 29일을 비윤년에 기념할 날짜</label><select name="feb29"><option value="feb28" ${event.feb29!=='mar1'?'selected':''}>2월 28일</option><option value="mar1" ${event.feb29==='mar1'?'selected':''}>3월 1일</option></select></div></div><div class="field"><label>메모</label><textarea name="note">${h(event.note||'')}</textarea></div>${event.id?A.button('일정 삭제','event.delete',{id:event.id},'danger small'):''}`,{onSubmit:async form=>{
      const v=A.values(form);if(v.endDate&&v.endDate<v.date)throw Error('종료 날짜를 시작 날짜 이후로 정해 주세요.');
      await db().save('events',{...event,...v,title:v.title.trim()});A.closeModal();A.toast('기억할 날을 저장했어요.');await A.refresh();
    }});
  }
  A.openEvent=openEvent;
  A.on('event.add',el=>openEvent({date:el.dataset.date||today()}));
  A.on('event.delete',async el=>{if(await A.confirm('이 일정·기념일을 휴지통으로 옮길까요?')){await db().remove('events',el.dataset.id);A.closeModal();await A.refresh();}});
})();

