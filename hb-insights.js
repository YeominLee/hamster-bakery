/* Hamster Bakery — optional, first-party GA4 loader for the site and original game.
 * Does not read account, save, nickname, form or game-state objects. */
(() => {
  'use strict';
  const game = document.currentScript?.dataset.surface === 'game';
  const id = 'G-850VLYYNP5', pref = 'hb.analytics.v1';
  const disable = 'ga-disable-' + id, life = 180 * 86400000;
  const by = name => document.getElementById(name);
  const live = location.origin === 'https://yeominlee.github.io' && window.top === window.self &&
    (game ? /^\/hamster-bakery\/(?:index\.html)?$/.test(location.pathname) :
     /^\/(?:(?:index|guide|friends|bakers|recipes|journal|privacy|support|terms|playbook|contest|regulars|studio)\.html)?$/.test(location.pathname));
  if (window.__hbInsights) return;
  window.__hbInsights = true;
  const clock = () => performance.now();
  let permitted=false, installed=false, tagged=false, entered=false, playing=false, served=false;
  let focused=document.hasFocus(), lastAction=0, tick=null, pending=0, preference=null, expires=0;
  window[disable]=true;
  function readChoice() {
    try {
      const row=JSON.parse(localStorage.getItem(pref));
      if (row && typeof row.allow==='boolean' && Number.isFinite(row.until) && row.until>Date.now()) return row;
    } catch {}
    return null;
  }
  function forget() {
    for (const name of ['hb_ga','hb_ga_'+id.slice(2),'hb__ga','hb__ga_'+id.slice(2)]) {
      try {document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax; Secure';} catch {}
    }
  }
  // Keep only the referring host. Only public channel labels are forwarded.
  // No raw query, fragment, search string or arbitrary campaign values.
  function attribution() {
    let host='', ref='';
    try {
      const u=new URL(document.referrer);
      if (/^https?:$/.test(u.protocol) && u.origin!==location.origin) {
        host=u.hostname;
        if (!host.includes('@')) ref=u.origin+'/';
      }
    } catch {}
    const url=new URL(location.href);
    const known=new Map([['qa','qa'],['reddit','reddit'],['instagram','instagram'],['ig','instagram'],
      ['youtube','youtube'],['facebook','facebook'],['tiktok','tiktok'],['naver','naver'],
      ['threads','threads'],['discord','discord'],['x','x'],['kakao','kakao']]);
    let source=known.get((url.searchParams.get('utm_source')||'').toLowerCase());
    if (!source && /(^|\.)(reddit\.com|redd\.it|redditmedia\.com)$/.test(host)) source='reddit';
    if (!source && /(^|\.)(instagram\.com|instagr\.am)$/.test(host)) source='instagram';
    const clean=new URL(location.pathname.replace(/\/index\.html$/,'/'),location.origin);
    if (source) {
      clean.searchParams.set('utm_source',source);
      const medium=(url.searchParams.get('utm_medium')||'social').toLowerCase();
      clean.searchParams.set('utm_medium',['social','organic_social','referral','cpc','paid_social','video','test'].includes(medium)?medium:'social');
      const campaign=(url.searchParams.get('utm_campaign')||'').toLowerCase();
      if (['check','devlog','reels','profile','launch','post','bakery','v63'].includes(campaign)) clean.searchParams.set('utm_campaign',campaign);
    }
    return {page_location:clean.href, page_referrer:ref, page_title:game?'햄찌의 작은 빵집 | 게임':document.title};
  }
  function tag(){window.dataLayer.push(arguments);}
  function send(event,params={}) {
    if (!permitted || !live || window[disable] || Date.now()>=expires || navigator.onLine===false) return;
    try {tag('event',event,{send_to:id,...params});} catch {}
  }
  function setup() {
    if (!live || !permitted || navigator.onLine===false) return;
    if (!installed) {
      window.dataLayer=window.dataLayer||[];
      tag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      tag('set','ads_data_redaction',true);
      tag('js',new Date());
      installed=true;
    }
    if (!tagged) {
      tag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      tag('config',id,{...attribution(),send_page_view:false,allow_google_signals:false,
        allow_ad_personalization_signals:false,cookie_domain:'none',cookie_path:'/',cookie_prefix:'hb',
        cookie_flags:'SameSite=Lax;Secure',cookie_expires:life/1000,cookie_update:false});
      tagged=true;
      send('page_view');
      if (game) send('game_open',{hb_landings:1});
    }
    if (!by('hb-ga-script')) {
      const js=document.createElement('script');
      js.id='hb-ga-script'; js.async=true; js.referrerPolicy='origin';
      js.src='https://www.googletagmanager.com/gtag/js?id='+id;
      js.onerror=()=>js.remove();
      document.head.append(js);
    }
  }
  // Each start represents an entered bakery, not a click on an invitation.
  // Count only visible, focused time and pause after a minute of inactivity.
  function visible(){return focused && !document.hidden;}
  function sample(now=clock()){
    if (tick===null) return;
    pending+=Math.max(0,Math.min(now,lastAction+60000)-tick);
    tick=now;
  }
  function flush(){
    sample();
    const secs=Math.floor(pending/1000);
    if (!secs) return;
    pending-=secs*1000;
    send('play_time',{hb_play_seconds:secs,value:secs});
  }
  function resume(){
    if (!game || !permitted || !tagged || !entered || !visible() || navigator.onLine===false ||
        by('arrival')?.open || !by('bakeryLoad')?.hidden || document.querySelector('main')?.hidden) return;
    if (!playing) {
      playing=true; served=false;
      send('game_start',{hb_starts:1});
    }
    if (tick===null) tick=lastAction=clock();
  }
  function pause(){
    if (tick!==null) flush();
    tick=null;
  }
  function activity(){
    if (!playing || tick===null || !visible()) return;
    const now=clock();
    sample(now);lastAction=now;
  }
  function enable(value) {
    if (permitted===value) return;
    permitted=value;
    window[disable]=!value;
    if (!value) {
      playing=false; served=false; pending=0; tick=null; tagged=false;
      if (installed) tag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      forget();
    } else {
      setup();resume();
    }
  }
  function lifecycle(kind) {
    try {
      if (!game) return;
      if (kind==='entered') { entered=true;resume(); }
      if (kind==='signup') send('sign_up',{method:'email',hb_signups:1});
      if (kind==='served' && playing && !served) {
        served=true;send('first_order_done',{hb_completions:1});flush();
      }
    } catch {}
  }
  if (game) {
    window.hbGameMetric=lifecycle;
    entered=document.querySelector('main')?.hidden===false;
    by('arrival')?.addEventListener('close',resume);
    window.addEventListener('offline',pause);
    for(const event of ['pointerdown','keydown','touchstart','wheel']) document.addEventListener(event,activity,{capture:true,passive:true});
    window.addEventListener('blur',()=>{focused=false;pause();});
    window.addEventListener('focus',()=>{focused=true;resume();});
    window.addEventListener('pagehide',pause);
  } else {
    document.addEventListener('click',e=>{
      const link=e.target.closest?.('a[href]');
      if(link && link.origin===location.origin && link.pathname==='/hamster-bakery/') send('game_link_click');
    },true);
  }
  const copy={
    ko:['이용 통계에 참여할까요?', '선택하시면 Google Analytics 쿠키로 방문·유입 경로, 국가, 플레이 시간과 가입 여부를 분석해요. 거절해도 모든 기능을 쓸 수 있어요.',
        '자세히','거절','동의','이용 통계 설정','동의 중','거절 중','닫기','선택 전'],
    en:['Share usage statistics?', 'Optional Google Analytics cookies measure visits, traffic sources, country, play time and sign-ups. Declining changes no game features.',
        'Details','Decline','Allow','Analytics settings','Allowed','Declined','Close','Not selected'],
    ru:['Поделиться статистикой?', 'С вашего согласия Google Analytics использует cookie для учёта посещений, источника перехода, страны, времени игры и регистраций. Отказ не ограничит игру.',
        'Подробнее','Отказать','Разрешить','Настройки статистики','Разрешено','Отклонено','Закрыть','Нет выбора']
  };
  const make=(type,cl)=>{const el=document.createElement(type);el.className=cl;return el;};
  const style=make('style','hb-consent-style');
  style.textContent=`
   .hb-stat-box,.hb-stat-settings,.hb-stat-launch{font:500 14px/1.5 Bakery,var(--game-font,system-ui),sans-serif;letter-spacing:-.015em;word-break:keep-all;overflow-wrap:anywhere}
   .hb-stat-box[hidden],.hb-stat-launch[hidden]{display:none!important}
   .hb-stat-box{box-sizing:border-box;isolation:isolate;color:#5d4130;text-align:left}
   .hb-stat-box b{display:block;font-size:16px;color:#40291c;line-height:1.32;margin-bottom:4px}
   .hb-stat-box a{color:#893521;text-decoration:underline;text-underline-offset:2px;display:inline-block}
   .hb-stat-buttons{display:flex;gap:10px;margin:12px 0 0}
   body .hb-stat-box .hb-stat-buttons button,#arrival .hb-stat-box .hb-stat-buttons button{
    cursor:pointer;display:block;flex:1;border:1px solid #9a7250;font:700 15px/1.3 Bakery,var(--game-font,system-ui),sans-serif;
    border-radius:15px;min-width:0;min-height:44px;color:#573e2e;background:#fffaf1;margin:0;padding:8px 4px;width:auto;box-shadow:none}
   body .hb-stat-box .hb-stat-buttons button:hover,#arrival .hb-stat-box .hb-stat-buttons button:hover{background:#ffecd0}
   .hb-stat-web{position:fixed;bottom:max(env(safe-area-inset-bottom),16px);left:max(14px,env(safe-area-inset-left));width:min(382px,calc(100% - 28px));max-height:65dvh;overflow:auto;z-index:12;
    padding:18px 21px;background:#fffaf0;box-shadow:0 6px 24px #42241426;border:1px solid #d6b691;border-radius:22px}
   #arrival .hb-stat-box{padding-top:12px;border-top:1px dashed #d6b691;margin-top:12px;font-size:13px;line-height:1.42}
   #arrival .hb-stat-box b{font-size:14px}#arrival .hb-stat-buttons{margin-top:8px}
   .hb-stat-settings{box-sizing:border-box;background:#fff9ed;padding:20px;margin:auto;width:min(92vw,404px);border:1px solid #dec4a4;border-radius:22px;max-height:85dvh;text-align:left}
   .hb-stat-settings::backdrop{background:#36251680}
   body .hb-stat-launch,body .hb-stat-close{display:inline-block;cursor:pointer;padding:6px 2px;margin:0;background:transparent;box-shadow:none;border:none;text-decoration:underline;text-underline-offset:4px;color:#783925;font-size:14px;min-height:44px;line-height:1.4}
   #frontDoor>.hb-stat-launch{align-self:center}
   .hb-stat-settings .hb-stat-close{display:block;margin:7px auto 0}
   @media(max-height:740px){
     #arrival:has(.hb-stat-welcome:not([hidden])) #welcomeCast{max-height:22dvh;object-fit:cover;object-position:center}
   }
   @media(max-height:480px){.hb-stat-web{font-size:13px;padding:10px 14px}.hb-stat-buttons{margin-top:6px}}
   @media print{.hb-stat-box,.hb-stat-launch,.hb-stat-settings{display:none!important}}
  `;
  document.head.append(style);
  const launch=[];
  const lang=()=>game&&by('arrival')?.open ? by('arrival').lang : document.documentElement.lang;
  const words=()=>copy[lang()]||copy.en;
  const popup=make('dialog','hb-stat-settings');
  const close=make('button','hb-stat-close');
  close.type='button'; close.onclick=()=>popup.close();
  document.body.append(popup);
  function buildBox(css) {
    const box=make('section','hb-stat-box '+css), title=make('b',''), msg=make('span',''), details=make('a','');
    const actions=make('div','hb-stat-buttons'), deny=make('button',''), allow=make('button','');
    details.href=(game?'../':'')+'privacy.html#analytics';
    details.target='_blank';details.rel='noopener noreferrer';
    deny.type=allow.type='button';
    deny.onclick=()=>select(false);allow.onclick=()=>select(true);
    actions.append(deny,allow);box.append(title,msg,' ',details,actions);
    function render(t){
      title.textContent=css?t[0]:t[5]+' · '+t[preference===null?9:preference?6:7];
      msg.textContent=t[1];details.textContent=t[2];deny.textContent=t[3];allow.textContent=t[4];
      box.setAttribute('aria-label',title.textContent);
    }
    return {box,render};
  }
  const notice=buildBox(game?'hb-stat-welcome':'hb-stat-web'), editor=buildBox('');
  popup.append(editor.box,close);
  if (game) by('arrivalEnter')?.after(notice.box);
  else document.body.append(notice.box);
  function button(target) {
    if (!target) return;
    const b=make('button','hb-stat-launch');
    b.type='button';b.setAttribute('aria-haspopup','dialog');b.onclick=()=>{render();popup.showModal();};
    target.append(b);launch.push(b);
  }
  if(game){
    button(by('frontDoor'));
    button(by('settingsHelp')?.parentElement.parentElement);
  } else {
    button(document.querySelector('footer .footlinks'));
    button(by('hb-controls'));
  }
  function render() {
    const t=words();
    notice.box.hidden=preference!==null;
    notice.render(t); editor.render(t);
    for (const b of launch) b.textContent=t[5]+' · '+t[preference===null?9:preference?6:7];
    popup.setAttribute('aria-label',t[5]);close.textContent=t[8];
  }
  let temporary=null;
  function sync() {
    const row=temporary || readChoice();
    preference=row?.allow??null;
    expires=row?.until||0;
    if (permitted && !preference) enable(false);
    if (preference===true) enable(true);
    render();
  }
  function select(allow){
    const row={allow,until:Date.now()+life};
    try {localStorage.setItem(pref,JSON.stringify(row));temporary=null;} catch {temporary=row;}
    if (!allow && !permitted) forget();
    if (popup.open) popup.close();
    sync();
    if(game&&by('arrival')?.open) by('arrivalEnter').focus({preventScroll:true});
  }
  const refresh=()=>{
    if (expires && Date.now()>=expires) {temporary=null;sync();}
  };
  if (game) {
    const watcher=new MutationObserver(render);
    watcher.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    if(by('arrival'))watcher.observe(by('arrival'),{attributes:true,attributeFilter:['open','lang']});
  }
  window.addEventListener('storage',e=>{if(!e.key||e.key===pref){temporary=null;sync();}});
  window.addEventListener('online',()=>{refresh();setup();resume();});
  window.addEventListener('pageshow',e=>{
    if(e.persisted){focused=document.hasFocus();sync();resume();}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause();
    else {focused=document.hasFocus();sync();resume();}
  });
  setInterval(()=>{refresh();if(tick!==null)flush();},30000);
  sync();
})();
