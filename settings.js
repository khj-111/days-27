/* Personal preferences, whole-data backup and restore. */
(function(){
  'use strict';
  const A=window.App,h=A.h,db=()=>A.db;
  const labels={plans:'플랜',tasks:'할 일',entries:'다이어리',events:'일정·기념일',boards:'게시판',cards:'게시글',trips:'여행',transactions:'거래',budgets:'예산',career:'경력',documents:'문서',albums:'앨범',photos:'사진',settings:'설정',imports:'가져오기 이력'};
  const kinds=Object.keys(labels);
  let backupFile=null,backupInfo=null;
  A.registerView('settings',{title:'설정',render:()=>{
    const profile=A.profiles(),pref=A.preferences(),status=db().status(),vision=db().list('settings').find(s=>s.key==='vision')||{};
    const counts=kinds.map(k=>[k,db().list(k).length]).filter(([,n])=>n);
    const trash=kinds.flatMap(kind=>db().list(kind,{includeDeleted:true}).filter(r=>r._deleted).map(r=>({kind,r}))).sort((a,b)=>(b.r._deleted||'').localeCompare(a.r._deleted||''));
    return `<div class="page-stack">${A.heading('MAKE THIS SPACE YOURS','나에게 맞추는 공간','기록의 방향부터 보관 방법까지, 내 방식으로 정해요.')}<div class="settings-grid"><div class="stack"><section class="card"><header class="card-head"><h2>${A.icon('heart')} 나의 기본 정보</h2>${A.button('수정','settings.profile',{},'secondary small')}</header><h3>${h(profile.displayName||'애본')}</h3><p class="muted" style="margin-top:8px;font-size:13px">${h(profile.headline||'오늘을 기록하고, 내일을 준비해요.')}</p><p class="small muted" style="margin-top:15px">${h(profile.email||'이메일 미등록')}${profile.phone?' · '+h(profile.phone):''}</p><p class="small muted" style="margin-top:8px">연락처는 이력서 생성 시 선택해서 사용해요.</p></section><section class="card"><header class="card-head"><h2>${A.icon('target')} 내가 가고 싶은 방향</h2>${A.button('기록하기','settings.vision',{},'secondary small')}</header><span class="eyebrow">MY NEXT TWENTY YEARS</span><p style="white-space:pre-wrap;font-size:14px;margin-top:13px">${h(vision.direction||'어떤 일을 하며, 어떤 사람으로 살아가고 싶나요?')}</p>${vision.roles?'<p class="small muted" style="margin-top:15px">나의 역할 · '+h(vision.roles)+'</p>':''}${vision.values?'<p class="small muted" style="margin-top:8px">중요한 가치 · '+h(vision.values)+'</p>':''}<div class="chips" style="margin-top:22px">${Array.from({length:20},(_,i)=>2027+i).map(y=>`<button class="chip" style="border:0;cursor:pointer" data-action="settings.year" data-year="${y}">${y}</button>`).join('')}</div><p class="small muted" style="margin-top:12px">연도를 누르면 그해의 계획과 회고로 이동해요.</p></section><section class="card"><header class="card-head"><h2>${A.icon('sun')} 화면과 기록</h2></header><div class="grid-2"><button class="theme-option" data-action="settings.theme" data-theme="light"><span class="theme-swatch"></span>라벤더 페이퍼 ${pref.theme!=='night'?A.icon('check'):''}</button><button class="theme-option" data-action="settings.theme" data-theme="night"><span class="theme-swatch night"></span>미드나잇 퍼플 ${pref.theme==='night'?A.icon('check'):''}</button></div><div class="settings-row"><div><h3>시간대</h3><p>Asia/Seoul · 기기 시간대가 바뀌어도 기록 날짜를 유지해요.</p></div></div><div class="settings-row"><div><h3>날짜와 연도</h3><p>오늘은 실제 날짜, 첫 계획 연도는 2027년이에요. 연도 제한 없이 기록할 수 있어요.</p></div></div><div class="settings-row"><div><h3>고양이 스티커</h3><p>흰 고양이와 턱시도 고양이 18종</p></div><span class="badge purple">내장 이미지</span></div></section></div><aside class="stack"><section class="card"><header class="card-head"><h2>${A.icon('cloud')} 저장 공간</h2>${A.badge(status.mode==='cloud'?'Supabase':status.mode==='demo'?'샘플':'로컬',status.mode==='cloud'?'green':'purple')}</header><p class="small muted">${status.mode==='cloud'?'로그인한 본인 계정의 데이터베이스와 비공개 파일 저장소에 기록합니다.':status.mode==='demo'?'샘플용 브라우저 저장소예요. 내 개인 기록과 분리돼 있어요.':'이 브라우저의 IndexedDB에 기록과 사진을 저장해요. 브라우저 데이터를 지우기 전에는 전체 백업을 받아두세요.'}</p><div class="chips" style="margin:20px 0">${counts.map(([k,n])=>'<span class="chip">'+labels[k]+' '+n+'</span>').join('')||'<span class="chip">첫 기록을 기다리고 있어요</span>'}</div><div class="inline-actions">${A.button('연결 설정','config.open',{},'secondary small')}${status.mode!=='cloud'&&status.configured?A.button('클라우드 로그인','settings.cloud',{},'primary small'):''}${A.button('사용 안내','settings.help',{},'ghost small')}</div>${status.mode!=='cloud'?'<p class="small muted" style="margin-top:12px">클라우드로 옮길 때는 전체 백업을 만든 뒤 로그인한 공간에서 가져오면 돼요.</p>':''}</section><section class="card"><header class="card-head"><h2>${A.icon('download')} 내 기록 보관하기</h2></header><p class="small muted">전체 기록, 사진 원본, 증빙 파일과 연결 관계를 ZIP으로 보관해요. 로그인 정보와 비밀키는 포함하지 않아요.</p><button class="btn primary" data-action="backup.export" style="width:100%;margin-top:18px">${A.icon('download')} 전체 백업 내려받기</button><button class="btn secondary" data-action="backup.import" style="width:100%;margin-top:10px">${A.icon('upload')} 백업 가져오기</button><p class="small muted" style="margin-top:12px">브라우저 메모리를 고려해 한 백업의 원본 파일 합계는 500MB까지 지원해요. 같은 ID의 기록은 복원 시 건너뛰어요.</p></section><section class="card"><header class="card-head"><h2>${A.icon('folder')} 휴지통</h2>${A.badge(trash.length+'개','slate')}</header>${trash.length?`<div style="max-height:300px;overflow:auto">${trash.map(({kind,r})=>`<div class="list-row"><div class="spacer"><p class="record-title">${h(r.title||r.name||r.key||'기록')}</p><p class="record-meta">${h(labels[kind])} · ${h(r._deleted?.slice(0,10))}</p></div><button class="btn ghost small" data-action="trash.restore" data-kind="${kind}" data-id="${r.id}">복원</button></div>`).join('')}</div>`:'<p class="small muted">휴지통이 비어 있어요.</p>'}</section>${status.mode!=='cloud'?'<section class="card"><h3 style="font-size:13px">이 공간 초기화</h3><p class="small muted" style="margin:10px 0">현재 '+(status.mode==='demo'?'샘플':'로컬 개인')+' 공간의 모든 기록과 사진을 지워요.</p><button class="btn danger small" data-action="settings.reset">초기화 설정</button></section>':''}</aside></div></div>`;
  }});
  A.on('settings.profile',()=>{
    const r=A.profiles();
    A.openModal('나의 기본 정보',`<div class="field"><label>부를 이름</label><input name="displayName" required maxlength="40" value="${h(r.displayName||'애본')}"></div><div class="field"><label>나를 소개하는 한 문장</label><input name="headline" maxlength="200" value="${h(r.headline||'')}"></div><div class="form-grid"><div class="field"><label>이메일 (문서용)</label><input name="email" type="email" value="${h(r.email||'')}"></div><div class="field"><label>연락처 (선택)</label><input name="phone" type="tel" value="${h(r.phone||'')}"></div></div>`,{onSubmit:async form=>{
      await db().save('settings',{...r,...A.values(form),key:'profile'});A.closeModal();A.toast('나의 정보를 저장했어요.');await A.refresh();
    }});
  });
  A.on('settings.vision',()=>{
    const r=db().list('settings').find(s=>s.key==='vision')||{};
    A.openModal('내가 가고 싶은 방향',`<div class="field"><label>앞으로 어떤 일을 하며 살아가고 싶나요?</label><textarea name="direction" rows="5" placeholder="오래 이어가고 싶은 일, 새롭게 도전할 분야, 내가 원하는 일하는 방식">${h(r.direction||'')}</textarea></div><div class="field"><label>나의 역할</label><input name="roles" placeholder="예: 교육자, 개발자, 연구자, 나 자신" value="${h(r.roles||'')}"></div><div class="field"><label>중요하게 생각하는 가치</label><input name="values" placeholder="예: 배움, 꾸준함, 자유, 관계" value="${h(r.values||'')}"></div><div class="field"><label>2027년에 집중할 것</label><textarea name="focus2027">${h(r.focus2027||'')}</textarea></div>`,{onSubmit:async form=>{await db().save('settings',{...r,...A.values(form),key:'vision'});A.closeModal();A.toast('나의 방향을 기록했어요.');await A.refresh();}});
  });
  A.on('settings.year',el=>A.navigate('diary',{mode:'year',date:el.dataset.year+'-01-01'}));
  A.on('settings.theme',async el=>{const r=A.preferences();await db().save('settings',{...r,key:'preferences',theme:el.dataset.theme});await A.refresh();});
  A.on('settings.help',()=>window.open('START_HERE.html','_blank','noopener'));
  A.on('settings.cloud',async()=>{if(A.flushDraft)await A.flushDraft();await db().signInGoogle();});
  A.on('trash.restore',async el=>{await db().restore(el.dataset.kind,el.dataset.id);A.toast('기록을 복원했어요.');await A.refresh();});
  A.on('backup.export',async el=>{
    if(A.flushDraft)await A.flushDraft();el.disabled=true;const old=el.innerHTML;el.textContent='원본 파일과 기록을 모으는 중…';
    try{const blob=await db().exportBackup();A.download(blob,'Aebon_Diary_Backup_'+A.today()+'.zip');A.toast('전체 백업을 만들었어요. 안전한 곳에 보관해 주세요.');}
    finally{if(el.isConnected){el.innerHTML=old;el.disabled=false;}}
  });
  A.on('backup.import',()=>{
    backupFile=null;backupInfo=null;
    A.openModal('백업에서 기록 가져오기',`<div class="field"><label>이 앱에서 내려받은 백업 ZIP</label><input name="backup" type="file" accept=".zip,application/zip" data-change="backup.inspect" required></div><div id="backup-preview" class="help-panel">백업을 선택하면 포함된 기록과 사진 수를 먼저 확인해요.</div><p class="small muted" style="margin-top:15px">새 기록을 현재 공간에 병합해요. 이미 있는 ID는 덮어쓰지 않으며, 사진 연결은 새 공간의 소유자로 옮겨요. 클라우드 복원이 중단되면 같은 파일로 다시 시도할 수 있어요.</p>`,{wide:true,submitText:'확인한 백업 가져오기',onSubmit:async()=>{
      if(!backupFile||!backupInfo)throw Error('확인된 백업 파일을 먼저 선택해 주세요.');
      if(!(await A.confirm('새로운 기록을 현재 공간에 병합할까요? 기존 ID의 기록은 그대로 유지합니다.')))return false;
      const result=await db().importBackup(backupFile);A.closeModal();A.toast('기록 '+result.imported+'개 복원 · 기존 '+result.skipped+'개 유지 · 파일 '+result.files+'개');
      backupFile=null;backupInfo=null;await A.refresh();
    }});
  });
  A.onChange('backup.inspect',async el=>{
    backupFile=el.files[0]||null;backupInfo=null;const target=document.getElementById('backup-preview');if(!backupFile)return;
    target.textContent='백업의 구성과 파일 목록을 확인하는 중…';
    try{backupInfo=await db().inspectBackup(backupFile);target.innerHTML=`<p>백업 생성: ${h(backupInfo.createdAt?.slice(0,16).replace('T',' '))}</p><p>기록 ${backupInfo.totalRecords}개 · 파일 ${backupInfo.files}개 · ${(backupInfo.totalBytes/1048576).toFixed(1)}MB</p><div class="chips" style="margin-top:12px">${Object.entries(backupInfo.counts).map(([k,n])=>'<span class="chip">'+h(labels[k]||k)+' '+n+'</span>').join('')}</div>`;}
    catch(e){backupFile=null;target.textContent=A.friendlyError(e);throw e;}
  });
  A.on('settings.reset',()=>{
    if(db().status().mode==='cloud')throw Error('클라우드에서는 전체 초기화를 제공하지 않습니다.');
    A.openModal('현재 브라우저 공간 초기화',`<div class="warning-panel">현재 ${db().status().mode==='demo'?'샘플':'로컬 개인'} 공간의 기록과 사진이 모두 삭제돼요. 먼저 전체 백업을 내려받아 주세요.</div><div class="field" style="margin-top:18px"><label>계속하려면 ‘초기화’를 입력해 주세요.</label><input name="confirmation" required autocomplete="off"></div>`,{submitText:'이 공간 초기화',onSubmit:async form=>{
      if(A.values(form).confirmation!=='초기화')throw Error('확인란에 ‘초기화’를 정확하게 입력해 주세요.');
      await db().clearLocal();A.closeModal();A.toast('현재 공간을 비웠어요.');await A.navigate('today');
    }});
  });
})();

