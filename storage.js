/* Aebon's Purple Diary — local-first persistence and Supabase access.
 * SPDX-License-Identifier: MIT
 * No account credentials, session tokens or project secrets are exported.
 */
(function (global) {
  'use strict';
  const KINDS = Object.freeze(['plans','tasks','entries','events','boards','cards','trips','transactions','budgets','career','documents','albums','photos','settings','imports']);
  const MODES = ['local', 'demo', 'cloud'];
  const CFG_KEY = 'aebon-diary-public-config-v1';
  const MODE_KEY = 'aebon-diary-mode-v1';
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const MAX_FILE = 20 * 1024 * 1024;
  const MAX_BACKUP = 500 * 1024 * 1024;
  const MIME = Object.freeze({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',avif:'image/avif',heic:'image/heic',heif:'image/heif',pdf:'application/pdf',txt:'text/plain',csv:'text/csv',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const ALLOWED_MIME = Object.values(MIME);
  const ENCODER = new TextEncoder();
  const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
  const now = () => new Date().toISOString();
  function fail(message, code, extra) { const error = new Error(message); error.code = code || 'STORAGE_ERROR'; if (extra) Object.assign(error, extra); return error; }
  function uuid() {
    if (global.crypto && crypto.randomUUID) return crypto.randomUUID();
    const a = new Uint8Array(16); crypto.getRandomValues(a); a[6] = (a[6] & 15) | 64; a[8] = (a[8] & 63) | 128;
    const s = Array.from(a, n => n.toString(16).padStart(2, '0')).join('');
    return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`;
  }
  function readSetting(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function writeSetting(key, value) { try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch (_) {} }
  function plain(value) { return value && typeof value === 'object' && !Array.isArray(value); }
  function clean(value, depth) {
    if ((depth || 0) > 40) throw fail('기록의 중첩 단계가 너무 깊습니다.', 'VALIDATION');
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
    if (typeof value === 'number') { if (!Number.isFinite(value)) throw fail('숫자 항목을 확인해 주세요.', 'VALIDATION'); return value; }
    if (Array.isArray(value)) { if (value.length > 50000) throw fail('한 기록의 항목 수가 너무 많습니다.', 'VALIDATION'); return value.map(v => clean(v, (depth || 0) + 1)); }
    if (plain(value)) {
      const out = {};
      for (const key of Object.keys(value)) {
        if (['__proto__','constructor','prototype'].includes(key)) throw fail('지원하지 않는 기록 항목입니다.', 'VALIDATION');
        if (value[key] !== undefined) out[key] = clean(value[key], (depth || 0) + 1);
      }
      return out;
    }
    throw fail('저장할 수 없는 기록 형식입니다.', 'VALIDATION');
  }
  function goodDate(value) {
    if (!value) return true;
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const d = new Date(value + 'T12:00:00Z'); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0,10) === value;
  }
  function validate(kind, input) {
    if (!KINDS.includes(kind) || !plain(input)) throw fail('지원하지 않는 기록 종류입니다.', 'VALIDATION');
    const data = clean(input);
    if (ENCODER.encode(JSON.stringify(data)).length > 512 * 1024) throw fail('한 기록은 512KB 이하로 저장해 주세요. 사진은 첨부 기능을 이용해 주세요.', 'VALIDATION');
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.length > 500)) throw fail('제목은 500자 이내의 글자로 입력해 주세요.', 'VALIDATION');
    if (data.importKey == null || data.importKey === '') delete data.importKey;
    else if (typeof data.importKey !== 'string' || data.importKey.length > 200) throw fail('가져오기 식별값이 올바르지 않습니다.', 'VALIDATION');
    for (const key of ['date','startDate','endDate','dueDate','scheduledDate','targetDate','expectedDate','performedDate','expiresAt','repeatUntil']) {
      if (data[key] != null && !goodDate(data[key])) throw fail('날짜 형식을 확인해 주세요. 예: 2027-01-01', 'VALIDATION');
    }
    if (kind === 'transactions') {
      if (!data.date || !goodDate(data.date)) throw fail('거래 날짜를 입력해 주세요.', 'VALIDATION');
      if (typeof data.amount !== 'number' || data.amount < 0 || data.amount > 1e15) throw fail('거래 금액은 0 이상의 숫자로 입력해 주세요.', 'VALIDATION');
      if (!['income','expense','transfer','refund','settlement'].includes(data.type)) throw fail('거래 종류를 선택해 주세요.', 'VALIDATION');
      if (!['actual','planned'].includes(data.status)) throw fail('예정 또는 실제 거래 상태를 선택해 주세요.', 'VALIDATION');
    }
    if (kind === 'budgets') {
      if (typeof data.amount !== 'number' || data.amount < 0 || data.amount > 1e15) throw fail('예산은 0 이상의 숫자로 입력해 주세요.', 'VALIDATION');
      if (typeof data.month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month)) throw fail('예산을 적용할 월을 선택해 주세요.', 'VALIDATION');
    }
    if (kind === 'entries') {
      if (data.photoIds && !Array.isArray(data.photoIds)) throw fail('사진 연결 형식이 올바르지 않습니다.', 'VALIDATION');
      if (data.stickers && (!Array.isArray(data.stickers) || data.stickers.length > 200)) throw fail('스티커는 한 기록에 200개까지 사용할 수 있습니다.', 'VALIDATION');
    }
    if (kind === 'career' && data.verified != null && typeof data.verified !== 'boolean') throw fail('경력 확인 상태를 확인해 주세요.', 'VALIDATION');
    if (kind === 'cards' && data.fields != null && !plain(data.fields)) throw fail('게시판 항목 형식이 올바르지 않습니다.', 'VALIDATION');
    return data;
  }
  function payloadOf(record) {
    const data = {};
    for (const key of Object.keys(record || {})) {
      if (key !== 'id' && !key.startsWith('_') && !['owner_id','kind','revision','created_at','updated_at','deleted_at'].includes(key)) data[key] = record[key];
    }
    return data;
  }
  function flatten(row) { return Object.assign({}, row.data, {id:row.id,_rev:row.revision,_created:row.created_at,_updated:row.updated_at,_deleted:row.deleted_at || null}); }
  function normalizeConfig(input) {
    const c = input || {};
    return {url:String(c.url || c.supabaseUrl || c.SUPABASE_URL || '').trim().replace(/\/$/, ''),key:String(c.key || c.supabaseKey || c.SUPABASE_PUBLISHABLE_KEY || '').trim(),siteUrl:String(c.siteUrl || '').trim(),bucket:'days27_private',appName:c.appName || '애본의 보라 다이어리'};
  }
  function checkConfig(input) {
    const c = normalizeConfig(input);
    let u;
    try { u = new URL(c.url); } catch (_) { throw fail('Supabase 프로젝트 URL을 입력해 주세요.', 'CONFIG'); }
    if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash || u.pathname !== '/') throw fail('Supabase URL은 https://프로젝트.supabase.co 형식으로 입력해 주세요.', 'CONFIG');
    if (c.key.startsWith('sb_secret_')) throw fail('비밀키는 이 앱에 입력할 수 없습니다. Publishable key를 사용해 주세요.', 'SECRET_KEY');
    if (!c.key.startsWith('sb_publishable_')) {
      try {
        const part = c.key.split('.')[1]; const token = JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/')));
        if (token.role !== 'anon') throw new Error('not-anon');
      } catch (_) { throw fail('Publishable key 또는 기존 anon 키를 입력해 주세요. Secret/service_role 키는 사용할 수 없습니다.', 'CONFIG'); }
    }
    if (c.siteUrl) {
      let r; try { r = new URL(c.siteUrl); } catch (_) { throw fail('로그인 복귀 주소를 확인해 주세요.', 'CONFIG'); }
      if (!['https:','http:'].includes(r.protocol) || (r.protocol === 'http:' && !['localhost','127.0.0.1'].includes(r.hostname))) throw fail('로그인 복귀 주소에는 HTTPS 주소를 사용해 주세요.', 'CONFIG');
      r.hash = ''; r.search = ''; c.siteUrl = r.href;
    }
    return c;
  }
  function requestPromise(request) { return new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
  function transactionDone(tx) { return new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error || fail('저장 중 오류가 발생했습니다.')); tx.onabort = () => reject(tx.error || fail('저장이 취소되었습니다.')); }); }
  function safeName(name) { return String(name || 'file').normalize('NFC').replace(/[\\/\u0000-\u001f\u007f]/g, '_').replace(/\.{2,}/g,'_').replace(/^\.+/, '').slice(0,160) || 'file'; }
  function getMime(file) {
    const ext = String(file.name || '').split('.').pop().toLowerCase();
    const type = ALLOWED_MIME.includes(file.type) ? file.type : MIME[ext];
    if (!type) throw fail('JPG, PNG, WebP, GIF, AVIF, HEIC, PDF, Word, Excel, TXT, CSV 파일을 사용할 수 있습니다.', 'FILE_TYPE');
    return type;
  }
  async function digest(blob) {
    if (!global.crypto || !crypto.subtle) throw fail('이 브라우저에서는 파일 무결성 확인을 사용할 수 없습니다. 최신 Chrome/Edge 또는 HTTPS 주소에서 열어 주세요.', 'CRYPTO');
    const bytes = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2,'0')).join('');
  }
  function assetsIn(value, output) {
    const out = output || new Map();
    if (!value || typeof value !== 'object') return out;
    if (typeof value.id === 'string' && UUID.test(value.id) && typeof value.path === 'string' && typeof value.name === 'string' && typeof value.type === 'string' && typeof value.size === 'number') {
      if (out.has(value.id) && out.get(value.id).sha256 !== value.sha256) throw fail('같은 파일 ID에 서로 다른 파일이 연결되어 있습니다.', 'INTEGRITY');
      out.set(value.id, clone(value));
    } else for (const child of Object.values(value)) assetsIn(child, out);
    return out;
  }
  function rewriteAssets(value, replacements) {
    if (!value || typeof value !== 'object') return value;
    if (plain(value) && replacements.has(value.id) && typeof value.path === 'string' && typeof value.size === 'number') return clone(replacements.get(value.id));
    if (Array.isArray(value)) return value.map(v => rewriteAssets(v, replacements));
    const out = {}; for (const [k,v] of Object.entries(value)) out[k] = rewriteAssets(v, replacements); return out;
  }

  class DiaryStorage {
    constructor(config) {
      this.config = normalizeConfig(config); this._mode = 'welcome'; this.user = null; this.client = null; this.idb = null;
      this._records = new Map(); this._urls = new Map(); this._listeners = new Set(); this._channel = null; this._clientSubscription = null;
      this._refreshPromise = null; this._signingOut = false; this._generation = 0;
      // A complete config.js project takes precedence over old browser settings.
      // A blank deployment still supports configuration from the app's settings UI.
      const hasDeployedProject = !!(this.config.url && this.config.key);
      let saved; try { saved = JSON.parse(readSetting(CFG_KEY) || 'null'); } catch (_) {}
      if (saved && !hasDeployedProject) this.config = normalizeConfig(Object.assign({}, this.config, saved));
    }
    status() { return {mode:this._mode,user:this.user ? {id:this.user.id,email:this.user.email || ''} : null,configured:!!(this.config.url && this.config.key),online:global.navigator ? navigator.onLine : true}; }
    onChange(callback) { this._listeners.add(callback); return () => this._listeners.delete(callback); }
    _emit(detail) { for (const callback of this._listeners) { try { callback(detail || this.status()); } catch (_) {} } }
    async init() {
      const params = new URLSearchParams(global.location ? location.search : '');
      if (this.status().configured && (params.has('code') || params.has('error') || readSetting(MODE_KEY) === 'cloud')) {
        try { await this.connectCloud(); } finally {
          if (params.has('code') || params.has('error')) {
            for (const k of ['code','error','error_code','error_description']) params.delete(k);
            const search = params.toString();
            try { history.replaceState(null,'',location.pathname + (search ? '?' + search : '') + (location.hash || '#/today')); } catch (_) {}
          }
        }
      } else if (['local','demo'].includes(readSetting(MODE_KEY))) await this.startLocal({demo:readSetting(MODE_KEY) === 'demo'});
      return this.status();
    }
    async configure(input) {
      const c = checkConfig(Object.assign({}, this.config, input));
      if (this._mode === 'cloud') await this.signOut();
      this._releaseClient(); this.config = c; writeSetting(CFG_KEY, JSON.stringify(c)); return this.status();
    }
    _releaseClient() {
      if (this._clientSubscription) this._clientSubscription.unsubscribe();
      if (this.client && this.client.auth) { try { this.client.auth.stopAutoRefresh(); } catch (_) {} }
      this.client = null; this._clientSubscription = null;
    }
    async _getClient() {
      if (this.client) return this.client;
      this.config = checkConfig(this.config);
      if (!global.supabase || !global.supabase.createClient) throw fail('Supabase 라이브러리를 불러오지 못했습니다. vendor 폴더를 확인해 주세요.', 'DEPENDENCY');
      const host = new URL(this.config.url).hostname.replace(/[^a-zA-Z0-9.-]/g,'');
      this._authStorageKey = 'aebon-diary-auth-' + host;
      this.client = global.supabase.createClient(this.config.url, this.config.key, {auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:this._authStorageKey},global:{headers:{'X-Client-Info':'aebon-purple-diary/1.0'}}});
      const {data} = this.client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT' && this._mode === 'cloud' && !this._signingOut) {
          this._generation++; this._refreshPromise = null; this._mode = 'welcome'; this.user = null; this._records.clear(); this._clearUrls(); writeSetting(MODE_KEY,null); this._emit({type:'signed-out'});
        }
        if (event === 'TOKEN_REFRESHED' && session && this._mode === 'cloud') this.user = session.user;
      });
      this._clientSubscription = data.subscription;
      return this.client;
    }
    _redirect() {
      if (this.config.siteUrl) return this.config.siteUrl;
      if (!global.location || !['http:','https:'].includes(location.protocol)) throw fail('클라우드 로그인은 GitHub Pages 또는 로컬 웹서버 주소에서 실행해 주세요. 파일을 직접 열었을 때는 로컬 모드를 사용할 수 있습니다.', 'HTTP_REQUIRED');
      const u = new URL(location.href); u.search = ''; u.hash = ''; return u.href;
    }
    async signInGoogle() {
      const client = await this._getClient(); const redirectTo = this._redirect(); writeSetting(MODE_KEY,'cloud');
      const {error} = await client.auth.signInWithOAuth({provider:'google',options:{redirectTo,queryParams:{prompt:'select_account'}}});
      if (error) { writeSetting(MODE_KEY,MODES.includes(this._mode) ? this._mode : null); throw fail('Google 로그인을 시작하지 못했습니다. 프로젝트의 Google 로그인 설정을 확인해 주세요.', 'AUTH', {detail:error.message}); }
    }
    async sendEmailCode(email) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) throw fail('이메일 주소를 확인해 주세요.', 'VALIDATION');
      const client = await this._getClient(); this._redirect();
      const {error} = await client.auth.signInWithOtp({email:String(email).trim(),options:{shouldCreateUser:false}});
      if (error) throw fail('로그인 코드를 발송하지 못했습니다. 등록된 이메일과 Supabase 메일 설정을 확인해 주세요.', 'AUTH', {detail:error.message});
      return {sent:true};
    }
    async verifyEmailCode(email, code) {
      if (!/^\d{6,10}$/.test(String(code).trim())) throw fail('이메일에 표시된 인증 코드를 입력해 주세요.', 'VALIDATION');
      const client = await this._getClient();
      const {error} = await client.auth.verifyOtp({email:String(email).trim(),token:String(code).trim(),type:'email'});
      if (error) throw fail('코드가 만료되었거나 일치하지 않습니다. 새 코드를 받아 다시 시도해 주세요.', 'AUTH');
      return this.connectCloud();
    }
    async connectCloud() {
      const client = await this._getClient();
      const sessionResult = await client.auth.getSession();
      if (sessionResult.error) throw fail('로그인 상태를 확인하지 못했습니다.', 'AUTH');
      if (!sessionResult.data.session) { this._generation++; this._refreshPromise = null; this._leaveLocal(); this._clearUrls(); this._records.clear(); this._mode = 'welcome'; this.user = null; return false; }
      const {data:userData,error:userError} = await client.auth.getUser();
      if (userError || !userData.user) throw fail('로그인이 만료되었습니다. 다시 로그인해 주세요.', 'AUTH');
      const user = userData.user;
      const {data:owner,error:ownerError} = await client.from('days27_owners').select('owner_id,active').eq('owner_id',user.id).eq('active',true).maybeSingle();
      if (ownerError) throw fail('Supabase 초기 설정이 필요합니다. supabase/schema.sql 실행 후 본인 UUID를 허용 목록에 등록해 주세요.', 'SETUP_REQUIRED', {detail:ownerError.message});
      if (!owner) throw fail('이 계정은 다이어리 소유자로 등록되어 있지 않습니다. Auth의 본인 UUID를 days27_owners에 등록해 주세요.', 'OWNER_NOT_ALLOWED', {ownerId:user.id});
      this._generation++; this._refreshPromise = null; this._leaveLocal(); this._clearUrls(); this._records.clear(); this._mode = 'cloud'; this.user = user; writeSetting(MODE_KEY,'cloud');
      try { await this.refresh(); } catch (error) { this._mode = 'welcome'; this.user = null; throw error; }
      this._emit({type:'connected',mode:'cloud'}); return this.status();
    }
    async startLocal(options) {
      const demo = !!(options && options.demo); const name = demo ? 'aebon-purple-diary-demo-v1' : 'aebon-purple-diary-personal-v1';
      this._generation++; this._refreshPromise = null; this._leaveLocal(); this._clearUrls(); this._records.clear(); this.user = null;
      if (!global.indexedDB) throw fail('이 브라우저에서는 로컬 저장을 사용할 수 없습니다. 일반 브라우저 창에서 다시 열어 주세요.', 'INDEXEDDB');
      this.idb = await new Promise((resolve,reject) => {
        const request = indexedDB.open(name,2);
        request.onupgradeneeded = () => {
          const db = request.result;
          const records = db.objectStoreNames.contains('records') ? request.transaction.objectStore('records') : db.createObjectStore('records',{keyPath:'id'});
          if (!records.indexNames.contains('kind')) records.createIndex('kind','kind',{unique:false});
          if (!records.indexNames.contains('kind_import_key')) records.createIndex('kind_import_key',['kind','data.importKey'],{unique:true});
          if (!db.objectStoreNames.contains('files')) db.createObjectStore('files',{keyPath:'id'});
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(fail('로컬 저장 공간을 열지 못했습니다. 브라우저의 저장 공간 허용 여부를 확인해 주세요.', 'INDEXEDDB'));
        request.onblocked = () => reject(fail('다른 탭이 저장 공간을 사용 중입니다. 다른 다이어리 탭을 닫고 다시 시도해 주세요.', 'BLOCKED'));
      });
      this.idb.onversionchange = () => this.idb && this.idb.close();
      this._mode = demo ? 'demo' : 'local'; writeSetting(MODE_KEY,this._mode);
      if (global.BroadcastChannel) {
        this._channel = new BroadcastChannel(name);
        this._channel.onmessage = () => { this.refresh().then(() => this._emit({type:'external-change'})).catch(() => {}); };
      }
      await this.refresh(); this._emit({type:'connected',mode:this._mode}); return this.status();
    }
    _leaveLocal() { if (this._channel) this._channel.close(); this._channel = null; if (this.idb) this.idb.close(); this.idb = null; }
    _clearUrls() { for (const item of this._urls.values()) if (item.url.startsWith('blob:')) URL.revokeObjectURL(item.url); this._urls.clear(); }
    _requireReady() { if (!MODES.includes(this._mode)) throw fail('먼저 로컬 모드로 시작하거나 로그인해 주세요.', 'NOT_READY'); }
    async signOut() {
      this._signingOut = true;
      let remoteRevokeConfirmed = true;
      try { if (this.client) { const {error} = await this.client.auth.signOut({scope:'local'}); if (error && error.status !== 403 && error.status !== 401) remoteRevokeConfirmed = false; } }
      catch (_) { remoteRevokeConfirmed = false; }
      finally {
        this._generation++; this._refreshPromise = null; this._signingOut = false; this._leaveLocal(); this._clearUrls(); this._records.clear(); this.user = null; this._mode = 'welcome';
        if (this._authStorageKey) for (const key of [this._authStorageKey,this._authStorageKey+'-code-verifier']) { writeSetting(key,null); try { sessionStorage.removeItem(key); } catch (_) {} }
        this._releaseClient(); writeSetting(MODE_KEY,null); this._emit({type:'signed-out'});
      }
      return Object.assign(this.status(),{remoteRevokeConfirmed});
    }
    list(kind, options) {
      const includeDeleted = !!(options && options.includeDeleted);
      return Array.from(this._records.values()).filter(r => r.kind === kind && (includeDeleted || !r.deleted_at)).sort((a,b) => b.updated_at.localeCompare(a.updated_at)).map(r => flatten(clone(r)));
    }
    get(kind, id, options) { const row = this._records.get(id); return row && row.kind === kind && (!row.deleted_at || (options && options.includeDeleted)) ? flatten(clone(row)) : null; }
    async refresh() {
      this._requireReady();
      if (this._refreshPromise) return this._refreshPromise;
      const promise = this._loadRecords(this._generation); this._refreshPromise = promise;
      try { return await promise; } finally { if (this._refreshPromise === promise) this._refreshPromise = null; }
    }
    async _loadRecords(generation) {
      let rows = [];
      if (this._mode === 'cloud') {
        for (let offset = 0;;offset += 1000) {
          const {data,error} = await this.client.from('days27_records').select('*').eq('owner_id',this.user.id).order('id').range(offset,offset+999);
          if (error) throw fail('기록을 불러오지 못했습니다. 인터넷 연결과 권한 설정을 확인해 주세요.', 'CLOUD_READ', {detail:error.message});
          rows.push(...data); if (data.length < 1000) break;
        }
      } else {
        const tx = this.idb.transaction('records','readonly'); rows = await requestPromise(tx.objectStore('records').getAll());
      }
      if (generation === this._generation) this._records = new Map(rows.map(r => [r.id,r])); return this.status();
    }
    async save(kind, record) { return this._save(kind, record); }
    async _save(kind, input, deleted) {
      this._requireReady();
      const record = clone(input || {}); const id = record.id || uuid();
      if (!UUID.test(id)) throw fail('기록 ID가 올바르지 않습니다.', 'VALIDATION');
      const data = validate(kind,payloadOf(record)); const current = this._records.get(id); const stamp = now();
      if (current && current.kind !== kind) throw fail('다른 종류의 기록과 ID가 겹칩니다.', 'CONFLICT');
      let row;
      if (this._mode === 'cloud') {
        if (current || Number.isInteger(record._rev)) {
          if (!Number.isInteger(record._rev)) throw fail('기록을 다시 불러온 후 수정해 주세요.', 'CONFLICT');
          const update = {data}; if (deleted !== undefined) update.deleted_at = deleted;
          const {data:saved,error} = await this.client.from('days27_records').update(update).eq('owner_id',this.user.id).eq('id',id).eq('kind',kind).eq('revision',record._rev).select().maybeSingle();
          if (error) throw this._cloudError(error);
          if (!saved) {
            const {data:latest} = await this.client.from('days27_records').select('*').eq('owner_id',this.user.id).eq('id',id).maybeSingle();
            if (latest) this._records.set(id,latest);
            throw fail('다른 탭이나 기기에서 이 기록이 변경되었습니다. 입력 내용을 보관하고 최신 기록을 확인해 주세요.', 'CONFLICT', {latest:latest ? flatten(latest) : null});
          }
          row = saved;
        } else {
          const insert = {id,owner_id:this.user.id,kind,data,created_at:record._created && !Number.isNaN(Date.parse(record._created)) ? record._created : stamp,deleted_at:deleted || null};
          const {data:saved,error} = await this.client.from('days27_records').insert(insert).select().single();
          if (error) throw this._cloudError(error); row = saved;
        }
      } else {
        row = await new Promise((resolve,reject) => {
          const tx = this.idb.transaction('records','readwrite'); const store = tx.objectStore('records'); let result; let ownError;
          const storageFailure = error => ownError || ((error || tx.error)?.name === 'ConstraintError' ? fail('이미 저장된 가져오기 항목입니다. 휴지통을 포함한 기존 기록을 확인해 주세요.', 'CONFLICT') : fail('저장 공간이 부족하거나 기록을 저장하지 못했습니다.', 'LOCAL_WRITE'));
          tx.oncomplete = () => resolve(result); tx.onerror = event => reject(storageFailure(event.target.error)); tx.onabort = () => reject(storageFailure());
          const req = store.get(id);
          req.onsuccess = () => {
            const old = req.result;
            if ((old && (old.kind !== kind || record._rev !== old.revision)) || (!old && Number.isInteger(record._rev))) {
              ownError = fail('다른 탭에서 이 기록이 변경되었습니다. 입력 내용을 보관하고 최신 기록을 확인해 주세요.', 'CONFLICT', {latest:old ? flatten(old) : null}); tx.abort(); return;
            }
            result = {id,kind,data,revision:old ? old.revision+1 : 1,created_at:old ? old.created_at : (record._created && !Number.isNaN(Date.parse(record._created)) ? record._created : stamp),updated_at:stamp,deleted_at:deleted !== undefined ? deleted : (old ? old.deleted_at : null)};
            store.put(result);
          };
        });
      }
      this._records.set(id,row); if (this._channel) this._channel.postMessage({changed:true}); this._emit({type:'saved',kind,id}); return flatten(clone(row));
    }
    _cloudError(error) {
      if (error.code === '23505') return fail('같은 기록 또는 가져오기 항목이 이미 있습니다. 휴지통을 포함한 최신 기록을 확인해 주세요.', 'CONFLICT');
      if (['42501','PGRST301','PGRST302'].includes(error.code)) return fail('기록을 저장할 권한이 없거나 로그인이 만료되었습니다. 본인 계정으로 다시 로그인해 주세요.', 'PERMISSION');
      if (['23514','22023','22P02'].includes(error.code)) return fail('입력 내용이 데이터 검증 기준에 맞지 않습니다. 금액과 날짜를 확인해 주세요.', 'VALIDATION', {detail:error.message});
      return fail('클라우드 저장에 실패했습니다. 입력 내용은 유지되므로 연결을 확인한 뒤 다시 시도해 주세요.', 'CLOUD_WRITE', {detail:error.message});
    }
    async remove(kind,id) { const r = this.get(kind,id,{includeDeleted:true}); if (!r) return null; return this._save(kind,r,now()); }
    async restore(kind,id) { const r = this.get(kind,id,{includeDeleted:true}); if (!r) throw fail('복구할 기록을 찾을 수 없습니다.', 'NOT_FOUND'); return this._save(kind,r,null); }
    async clearLocal() {
      if (!['local','demo'].includes(this._mode)) throw fail('클라우드 기록은 이 기능으로 삭제할 수 없습니다.', 'MODE');
      const tx = this.idb.transaction(['records','files'],'readwrite'); const done = transactionDone(tx); tx.objectStore('records').clear(); tx.objectStore('files').clear(); await done;
      this._records.clear(); this._clearUrls(); if (this._channel) this._channel.postMessage({changed:true}); this._emit({type:'cleared'});
    }
    async putFile(file) {
      this._requireReady();
      if (!(file instanceof Blob) || !file.size) throw fail('비어 있지 않은 파일을 선택해 주세요.', 'FILE');
      if (file.size > MAX_FILE) throw fail('파일 한 개는 20MB 이하로 올려 주세요.', 'FILE_SIZE');
      const type = getMime(file); const id = uuid(); const name = safeName(file.name); const sha256 = await digest(file);
      const asset = {id,path:(this._mode === 'cloud' ? this.user.id : 'local') + '/' + id + '/' + name,name,type,size:file.size,sha256,createdAt:now()};
      await this._storeFile(file,asset); return asset;
    }
    async _storeFile(blob,asset) {
      if (this._mode === 'cloud') {
        const {error} = await this.client.storage.from(this.config.bucket).upload(asset.path,blob,{contentType:asset.type,cacheControl:'3600',upsert:false});
        if (error) throw fail('파일을 저장하지 못했습니다. 비공개 버킷 권한과 사용 용량을 확인해 주세요.', 'FILE_UPLOAD', {detail:error.message});
      } else {
        const tx = this.idb.transaction('files','readwrite'); const done = transactionDone(tx); tx.objectStore('files').put({id:asset.id,descriptor:clone(asset),blob});
        try { await done; } catch (_) { throw fail('파일을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.', 'FILE_UPLOAD'); }
      }
    }
    async readFile(asset) {
      this._requireReady();
      if (!asset || !UUID.test(asset.id || '')) throw fail('파일 정보가 올바르지 않습니다.', 'FILE');
      if (this._mode === 'cloud') {
        if (typeof asset.path !== 'string' || asset.path.split('/')[0] !== this.user.id || asset.path.includes('..')) throw fail('이 계정의 파일 경로가 아닙니다.', 'PERMISSION');
        const {data,error} = await this.client.storage.from(this.config.bucket).download(asset.path);
        if (error) throw fail('파일 원본을 불러오지 못했습니다. 연결과 파일 권한을 확인해 주세요.', 'FILE_READ', {detail:error.message});
        return data;
      }
      const tx = this.idb.transaction('files','readonly'); const stored = await requestPromise(tx.objectStore('files').get(asset.id));
      if (!stored || !stored.blob) throw fail('이 브라우저에서 파일 원본을 찾을 수 없습니다. 원본을 포함한 백업으로 복원해 주세요.', 'FILE_NOT_FOUND');
      return stored.blob;
    }
    async fileUrl(asset) {
      this._requireReady();
      if (!asset || !UUID.test(asset.id || '')) throw fail('사진 정보를 찾을 수 없습니다.', 'FILE');
      const cached = this._urls.get(asset.id); if (cached && cached.until > Date.now()) return cached.url;
      if (this._mode === 'cloud') {
        if (asset.path.split('/')[0] !== this.user.id || asset.path.includes('..')) throw fail('이 계정의 파일 경로가 아닙니다.', 'PERMISSION');
        const {data,error} = await this.client.storage.from(this.config.bucket).createSignedUrl(asset.path,120);
        if (error) throw fail('사진을 표시하지 못했습니다. 파일 권한을 확인해 주세요.', 'FILE_READ');
        this._urls.set(asset.id,{url:data.signedUrl,until:Date.now()+90000}); return data.signedUrl;
      }
      const blob = await this.readFile(asset); const url = URL.createObjectURL(blob); this._urls.set(asset.id,{url,until:Infinity}); return url;
    }
    async exportBackup() {
      this._requireReady(); if (!global.JSZip) throw fail('백업 라이브러리를 불러오지 못했습니다.', 'DEPENDENCY');
      await this.refresh(); const rows = Array.from(this._records.values()); const assets = new Map();
      if (rows.length > 50000) throw fail('브라우저 전체 백업은 50,000개 기록까지 지원합니다. 서버 측 데이터 백업을 이용해 주세요.', 'BACKUP_SIZE');
      for (const row of rows) assetsIn(row.data,assets);
      const total = Array.from(assets.values()).reduce((n,a) => n+a.size,0);
      if (total > MAX_BACKUP) throw fail('원본 파일 합계가 500MB를 넘었습니다. 대용량 원본은 Supabase에서 별도로 내려받은 뒤 백업해 주세요.', 'BACKUP_SIZE');
      const zip = new global.JSZip(); const files = [];
      for (const asset of assets.values()) {
        const blob = await this.readFile(asset); const hash = await digest(blob);
        if (asset.sha256 && hash !== asset.sha256) throw fail('파일 무결성 확인에 실패했습니다: ' + asset.name, 'INTEGRITY');
        const entry = 'files/' + asset.id + '/' + safeName(asset.name); zip.file(entry,await blob.arrayBuffer(),{compression:'STORE'});
        files.push({id:asset.id,name:safeName(asset.name),type:asset.type,size:blob.size,sha256:hash,entry,createdAt:asset.createdAt || now()});
      }
      const manifest = {format:'aebon-purple-diary',schemaVersion:1,createdAt:now(),records:rows.map(r => ({id:r.id,kind:r.kind,data:clone(r.data),revision:r.revision,createdAt:r.created_at,updatedAt:r.updated_at,deletedAt:r.deleted_at || null})),files};
      zip.file('manifest.json',JSON.stringify(manifest,null,2));
      zip.file('읽어주세요.txt','애본의 보라 다이어리 전체 백업\n앱 설정의 백업 가져오기에서 이 ZIP 파일을 선택하세요.\n기록과 첨부파일이 포함되며 로그인 계정, 비밀번호, Supabase 프로젝트 설정은 포함되지 않습니다.\n개인 자료이므로 안전한 위치에 보관하세요.\n');
      return zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:3}});
    }
    async _openBackup(file) {
      if (!global.JSZip) throw fail('백업 라이브러리를 불러오지 못했습니다.', 'DEPENDENCY');
      if (!(file instanceof Blob) || file.size > MAX_BACKUP + 20*1024*1024) throw fail('500MB 이하의 다이어리 백업 ZIP을 선택해 주세요.', 'BACKUP_SIZE');
      let zip; try { zip = await global.JSZip.loadAsync(await file.arrayBuffer(),{checkCRC32:false}); } catch (_) { throw fail('ZIP 파일을 읽을 수 없습니다. 원본 백업 파일을 선택해 주세요.', 'BACKUP_INVALID'); }
      let archiveTotal = 0;
      for (const item of Object.values(zip.files)) {
        if (item.dir) continue;
        const size = item._data && item._data.uncompressedSize;
        if (!Number.isSafeInteger(size) || size < 0 || size > (item.name === 'manifest.json' ? 30*1024*1024 : MAX_FILE)) throw fail('백업 파일의 압축 해제 크기가 허용 범위를 넘습니다.', 'BACKUP_SIZE');
        archiveTotal += size;
        if (archiveTotal > MAX_BACKUP + 30*1024*1024) throw fail('백업의 압축 해제 크기가 너무 큽니다.', 'BACKUP_SIZE');
      }
      const entry = zip.file('manifest.json'); if (!entry) throw fail('다이어리 백업 manifest.json을 찾지 못했습니다.', 'BACKUP_INVALID');
      const metaSize = entry._data && entry._data.uncompressedSize; if (metaSize > 30*1024*1024) throw fail('백업 기록 목록이 너무 큽니다.', 'BACKUP_SIZE');
      let manifest; try { manifest = clean(JSON.parse(await entry.async('string'))); } catch (_) { throw fail('백업 기록 형식이 손상되었습니다.', 'BACKUP_INVALID'); }
      if (manifest.format !== 'aebon-purple-diary' || manifest.schemaVersion !== 1 || !Array.isArray(manifest.records) || !Array.isArray(manifest.files)) throw fail('지원하는 다이어리 백업 형식이 아닙니다.', 'BACKUP_VERSION');
      if (manifest.records.length > 50000 || manifest.files.length > 50000) throw fail('한 번에 복원할 수 있는 항목 수를 초과했습니다.', 'BACKUP_SIZE');
      const ids = new Set(); const fileIds = new Set(); let total=0;
      for (const record of manifest.records) {
        if (!UUID.test(record.id || '') || ids.has(record.id)) throw fail('백업에 중복되거나 잘못된 기록 ID가 있습니다.', 'BACKUP_INVALID');
        ids.add(record.id); record.data = validate(record.kind,record.data);
        if (record.createdAt && Number.isNaN(Date.parse(record.createdAt))) throw fail('백업 생성일 형식이 올바르지 않습니다.', 'BACKUP_INVALID');
        if (record.deletedAt && Number.isNaN(Date.parse(record.deletedAt))) throw fail('백업 삭제일 형식이 올바르지 않습니다.', 'BACKUP_INVALID');
      }
      for (const f of manifest.files) {
        if (!UUID.test(f.id || '') || fileIds.has(f.id) || !ALLOWED_MIME.includes(f.type) || !Number.isSafeInteger(f.size) || f.size < 1 || f.size > MAX_FILE || !/^[a-f0-9]{64}$/.test(f.sha256 || '') || typeof f.entry !== 'string' || f.entry !== 'files/'+f.id+'/'+safeName(f.name) || f.entry.includes('..') || !zip.file(f.entry)) throw fail('백업의 파일 목록이 손상되었거나 지원하지 않는 형식입니다.', 'BACKUP_INVALID');
        fileIds.add(f.id); total += f.size;
      }
      if (total > MAX_BACKUP) throw fail('압축 해제 후 원본 파일 합계는 500MB 이하여야 합니다.', 'BACKUP_SIZE');
      const refs = new Map(); for (const r of manifest.records) assetsIn(r.data,refs);
      for (const id of refs.keys()) if (!fileIds.has(id)) throw fail('기록에 연결된 원본 파일이 백업에서 누락되었습니다.', 'BACKUP_INCOMPLETE');
      return {zip,manifest};
    }
    async inspectBackup(file) {
      const {manifest} = await this._openBackup(file); const counts = {};
      for (const r of manifest.records) counts[r.kind] = (counts[r.kind] || 0) + 1;
      return {counts,files:manifest.files.length,version:manifest.schemaVersion,createdAt:manifest.createdAt,totalRecords:manifest.records.length,totalBytes:manifest.files.reduce((n,f)=>n+f.size,0)};
    }
    async importBackup(file) {
      this._requireReady(); const {zip,manifest} = await this._openBackup(file); await this.refresh();
      const newRecords = manifest.records.filter(r => !this._records.has(r.id)); const skipped = manifest.records.length-newRecords.length;
      const needed = new Map(); for (const r of newRecords) assetsIn(r.data,needed);
      const replacements = new Map(); const blobs = new Map();
      // Validate every needed file before making any persistent changes.
      for (const f of manifest.files.filter(f => needed.has(f.id))) {
        const blob = new Blob([await zip.file(f.entry).async('arraybuffer')],{type:f.type});
        if (blob.size !== f.size || await digest(blob) !== f.sha256) throw fail('백업 파일의 크기 또는 검증값이 일치하지 않습니다: ' + f.name, 'INTEGRITY');
        const asset = {id:f.id,path:(this._mode === 'cloud' ? this.user.id : 'local')+'/'+f.id+'/'+safeName(f.name),name:safeName(f.name),type:f.type,size:f.size,sha256:f.sha256,createdAt:f.createdAt || now()};
        replacements.set(f.id,asset); blobs.set(f.id,blob);
      }
      if (this._mode !== 'cloud') {
        const stamp = now();
        const rows = newRecords.map(r => ({id:r.id,kind:r.kind,data:rewriteAssets(r.data,replacements),revision:1,created_at:r.createdAt || stamp,updated_at:stamp,deleted_at:r.deletedAt || null}));
        await new Promise((resolve,reject) => {
          const tx = this.idb.transaction(['records','files'],'readwrite');
          let ownError;
          tx.oncomplete = resolve; tx.onerror = () => reject(ownError || fail('복원할 저장 공간이 부족하거나 복원에 실패했습니다.', 'IMPORT_FAILED')); tx.onabort = () => reject(ownError || fail('복원이 취소되었습니다.', 'IMPORT_FAILED'));
          const rs = tx.objectStore('records'); const fs = tx.objectStore('files');
          for (const row of rows) {
            const req = rs.get(row.id); req.onsuccess = () => { if (req.result) { ownError=fail('복원 중 다른 탭이 같은 기록을 저장했습니다. 다시 불러온 후 복원해 주세요.', 'CONFLICT'); tx.abort(); } else rs.add(row); };
          }
          for (const [id,blob] of blobs) {
            const req = fs.get(id); req.onsuccess = () => {
              const old=req.result; const asset=replacements.get(id);
              if (old && old.descriptor.sha256 !== asset.sha256) { ownError=fail('기존 파일과 백업 파일의 ID가 겹칩니다.', 'INTEGRITY'); tx.abort(); }
              else if (!old) fs.add({id,descriptor:asset,blob});
            };
          }
        });
      } else {
        let uploaded=0, imported=0;
        try {
          for (const [id,blob] of blobs) {
            const asset=replacements.get(id);
            const {data:existing,error:readError} = await this.client.storage.from(this.config.bucket).download(asset.path);
            if (!readError && existing) { if (await digest(existing) !== asset.sha256) throw fail('기존 클라우드 파일과 백업 파일이 다릅니다.', 'INTEGRITY'); }
            else { await this._storeFile(blob,asset); uploaded++; }
          }
          for (const r of newRecords) { await this._save(r.kind,Object.assign({},rewriteAssets(r.data,replacements),{id:r.id,_created:r.createdAt}),r.deletedAt || null); imported++; }
        } catch (error) {
          await this.refresh().catch(()=>{});
          throw fail(`클라우드 복원이 중단되었습니다. 기록 ${imported}개, 파일 ${uploaded}개까지 반영되었습니다. 같은 백업으로 다시 실행하면 기존 기록을 건너뜁니다. ${error.message}`, 'IMPORT_PARTIAL', {imported,uploaded,skipped});
        }
      }
      this._clearUrls(); await this.refresh(); if (this._channel) this._channel.postMessage({changed:true}); this._emit({type:'imported'});
      return {imported:newRecords.length,skipped,files:blobs.size};
    }
  }
  DiaryStorage.KINDS = KINDS;
  DiaryStorage.MAX_FILE_BYTES = MAX_FILE;
  DiaryStorage.MAX_BACKUP_BYTES = MAX_BACKUP;
  DiaryStorage.validate = validate;
  DiaryStorage.uuid = uuid;
  DiaryStorage.validateConfig = checkConfig;
  global.DiaryStorage = DiaryStorage;
})(window);
