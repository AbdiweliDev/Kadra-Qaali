(() => {
  const audioSrc = 'assets/audio/kadra-soundtrack.mp3';
  let audio = null;
  let audioStarted = false;
  let navLock = false;

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  function makeAudio(){
    audio = document.getElementById('siteAudio');
    if(!audio){
      audio = document.createElement('audio');
      audio.id='siteAudio'; audio.src=audioSrc; audio.loop=true; audio.preload='auto'; audio.setAttribute('playsinline','');
      document.body.appendChild(audio);
    }
    const saved = Number(localStorage.getItem('kadraAudioTime') || 0);
    if(saved > 0 && Number.isFinite(saved)) {
      try { audio.currentTime = saved; } catch(e){}
    }
    if(!audio.dataset.bound){ audio.dataset.bound='1'; audio.addEventListener('timeupdate',()=>localStorage.setItem('kadraAudioTime', String(audio.currentTime)), {passive:true});
    audio.addEventListener('loadedmetadata',()=>{
      const t=Number(localStorage.getItem('kadraAudioTime')||0);
      if(t>0 && t<audio.duration-1) { try{audio.currentTime=t;}catch(e){} }
      updatePlayer();
    }, {once:true});
    audio.addEventListener('play',()=>{localStorage.setItem('kadraAudioPlaying','1'); updatePlayer();});
    audio.addEventListener('pause',()=>{localStorage.setItem('kadraAudioPlaying','0'); updatePlayer();});
    audio.addEventListener('ended',()=>{audio.currentTime=0; audio.play().catch(()=>{});}); }
  }

  function attemptAutoplay(){
    if(!audio) return;
    const wants = localStorage.getItem('kadraAudioPlaying') !== '0';
    if(wants){ audio.play().then(()=>{audioStarted=true; hideGate();}).catch(()=>showGate()); }
  }
  function showGate(){ const g=$('#soundGate'); if(g) g.classList.add('show'); }
  function hideGate(){ const g=$('#soundGate'); if(g) g.classList.remove('show'); }

  function formatTime(sec){ if(!Number.isFinite(sec)) return '0:00'; const m=Math.floor(sec/60); const s=Math.floor(sec%60).toString().padStart(2,'0'); return `${m}:${s}`; }
  function updatePlayer(){
    const p=$('#musicPlayer'); if(!p || !audio) return;
    const play=$('#musicToggle'); if(play) play.textContent=audio.paused?'▶':'❚❚';
    const cur=$('#musicCurrent'); if(cur) cur.textContent=formatTime(audio.currentTime);
    const dur=$('#musicDuration'); if(dur) dur.textContent=formatTime(audio.duration);
    const bar=$('#musicProgress'); if(bar && audio.duration) bar.value=(audio.currentTime/audio.duration)*1000;
  }
  function bindPlayer(){
    const p=$('#musicPlayer'); if(!p || !audio) return;
    const toggle=$('#musicToggle'); toggle?.addEventListener('click',()=>{ if(audio.paused) audio.play().then(hideGate).catch(showGate); else audio.pause(); });
    const range=$('#musicProgress'); range?.addEventListener('input',()=>{ if(audio.duration) audio.currentTime=(Number(range.value)/1000)*audio.duration; });
    if(!p.dataset.boundClick){ p.dataset.boundClick='1'; $('#musicLyricsLink')?.addEventListener('click',()=>navigate('soundtrack.html')); $('#musicToggleLarge')?.addEventListener('click',()=>{ if(audio.paused) audio.play().catch(showGate); else audio.pause(); }); }
    if(!p.dataset.bound){ p.dataset.bound='1'; audio.addEventListener('timeupdate',updatePlayer,{passive:true}); audio.addEventListener('loadedmetadata',updatePlayer,{once:false}); }
    updatePlayer();
  }

  function startExperience(){
    document.addEventListener('click',(e)=>{
      const gate=e.target.closest('#enterUniverse');
      if(gate){ audio?.play().then(()=>{localStorage.setItem('kadraAudioPlaying','1'); hideGate();}).catch(()=>{}); }
    });
  }

  function initBackground(){
    const wrap=$('#photoAtmosphere'); if(!wrap) return;
    const imgs=['kadra-07-autumn-close.webp','kadra-01-bench.webp','kadra-02-car.webp','kadra-03-mirror.webp','kadra-04-roses.webp','kadra-05-dinner.webp','kadra-06-autumn.webp','kadra-08-russia.webp'];
    wrap.innerHTML=imgs.map((x,i)=>`<img class="bg-photo ${i===0?'active':''}" src="assets/images/${x}" alt="" aria-hidden="true" decoding="async" loading="${i<2?'eager':'lazy'}">`).join('');
    if(wrap.dataset.bound) return; wrap.dataset.bound='1'; let i=0; setInterval(()=>{const all=$$('.bg-photo',wrap); all[i]?.classList.remove('active'); i=(i+1)%all.length; all[i]?.classList.add('active');},6500);
  }

  function initPetals(){
    const layer=$('#petals'); if(!layer) return;
    if(!layer.dataset.petalsReady){
      const symbols=['rose','petal','petal','rose','petal'];
      const petalCount=window.matchMedia('(max-width: 780px)').matches ? 10 : 24;
      for(let i=0;i<petalCount;i++){
        const el=document.createElement('span'); el.className=`falling ${symbols[i%symbols.length]} tone-${i%3}`; el.style.left=(Math.random()*100)+'%'; el.style.animationDelay=(-Math.random()*14)+'s'; el.style.animationDuration=(9+Math.random()*9)+'s'; el.style.setProperty('--drift',(Math.random()*160-80)+'px'); el.style.setProperty('--spin',(Math.random()*720-360)+'deg'); layer.appendChild(el);
      }
      layer.dataset.petalsReady='1';
    }
    if(layer.dataset.flowersReady) return;
    const flowerCount=window.matchMedia('(max-width: 780px)').matches ? 4 : 14;
    for(let i=0;i<flowerCount;i++){
      const el=document.createElement('span');
      el.className='falling flower3d';
      el.style.left=(Math.random()*100)+'%';
      el.style.animationDelay=(-Math.random()*22)+'s';
      el.style.animationDuration=(18+Math.random()*14)+'s';
      el.style.setProperty('--drift',(Math.random()*260-130)+'px');
      el.style.setProperty('--scale',(0.55+Math.random()*0.85).toFixed(2));
      el.innerHTML='<span class="petal3d"></span><span class="petal3d"></span><span class="petal3d"></span><span class="petal3d"></span><span class="petal3d"></span><span class="core3d"></span>';
      layer.appendChild(el);
    }
    layer.dataset.flowersReady='1';
  }

  function initTilt(){
    // Pointermove-driven 3D transforms are expensive on phones.
    if(window.matchMedia('(max-width: 780px)').matches) return;
    $$('.tilt-card').forEach(card=>{
      if(card.dataset.tiltBound) return;
      card.dataset.tiltBound='1';
      card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-.5; const y=(e.clientY-r.top)/r.height-.5; card.style.transform=`perspective(900px) rotateX(${y*-5}deg) rotateY(${x*5}deg) translateY(-2px)`;},{passive:true});
      card.addEventListener('pointerleave',()=>card.style.transform='');
    });
  }

  function bindMobileNav(){
    const btn=$('#menuToggle'), nav=$('#mainNav');
    if(!btn || !nav) return;
    // The header survives SPA navigation, so never bind the same button more than once.
    if(!btn.dataset.navBound){
      btn.dataset.navBound='1';
      const syncMenu=()=>{
        const open=nav.classList.contains('open');
        btn.setAttribute('aria-expanded',String(open));
        btn.setAttribute('aria-label',open?'Close navigation':'Open navigation');
        btn.textContent=open?'✕':'☰';
      };
      btn.addEventListener('click',()=>{
        nav.classList.toggle('open');
        syncMenu();
      });
      $$('#mainNav a').forEach(a=>a.addEventListener('click',()=>{
        nav.classList.remove('open');
        syncMenu();
      }));
      syncMenu();
    } else {
      // Keep state correct after SPA navigation without adding another listener.
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded','false');
      btn.setAttribute('aria-label','Open navigation');
      btn.textContent='☰';
    }
  }

  async function navigate(url, push=true){
    if(navLock || !url) return; navLock=true;
    try{
      const target=new URL(url,location.href);
      if(target.origin!==location.origin){ location.href=url; return; }
      if(target.pathname.endsWith('.html') && target.pathname!==location.pathname){
        const res=await fetch(target.href); if(!res.ok) throw new Error('navigation');
        const html=await res.text(); const doc=new DOMParser().parseFromString(html,'text/html'); const main=doc.querySelector('#app-content');
        if(!main) throw new Error('no-main');
        const current=$('#app-content'); if(current){ current.classList.add('page-leave'); await new Promise(r=>setTimeout(r,180)); current.innerHTML=main.innerHTML; current.dataset.page=main.dataset.page||''; current.classList.remove('page-leave'); }
        document.title=doc.title; if(push) history.pushState({url:target.href},'',target.href);
        window.scrollTo({top:0,behavior:'auto'}); closeNav(); initPage();
      } else if(target.hash && target.pathname===location.pathname){ document.querySelector(target.hash)?.scrollIntoView({behavior:'smooth'}); }
    }catch(e){ location.href=url; }
    navLock=false;
  }
  function closeNav(){ $('#mainNav')?.classList.remove('open'); }
  function syncActive(){ const path=location.pathname.split('/').pop()||'index.html'; $$('#mainNav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===path)); }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-spa]'); if(a && a.origin===location.origin){ e.preventDefault(); navigate(a.href); }
  });
  window.addEventListener('popstate',()=>location.reload());

  function initCalendar(){
    const grid=$('#calendarGrid'); if(!grid || !window.LETTERS) return;
    const months=[...new Set(LETTERS.map(x=>x.month))];
    grid.innerHTML=months.map(month=>{
      const entries=LETTERS.filter(x=>x.month===month);
      return `<section class="month-card glass"><div class="month-head"><span>${month}</span><small>${entries.length} letters</small></div><div class="week-head">${['S','M','T','W','T','F','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="month-grid">${buildMonth(entries)}</div></section>`;
    }).join('');
    $$('.date-cell',grid).forEach(btn=>btn.addEventListener('click',()=>selectDate(Number(btn.dataset.n))));
    const random=LETTERS[Math.floor(Math.random()*LETTERS.length)]; selectDate(random.n,true);
  }
  function buildMonth(entries){
    const first=new Date(entries[0].date+'T12:00:00'); const offset=first.getDay(); let out='';
    for(let i=0;i<offset;i++) out+='<span class="empty-date"></span>';
    entries.forEach(x=>out+=`<button class="date-cell" data-n="${x.n}" title="${x.day}, ${x.month} ${x.dayNum}, 2026"><b>${x.dayNum}</b><em>${x.day.slice(0,3)}</em></button>`);
    return out;
  }
  function selectDate(n, silent=false){
    const l=LETTERS.find(x=>x.n===n); if(!l) return;
    const box=$('#selectedDate'); if(box) box.innerHTML=`<span>${l.day}</span><strong>${l.month} ${l.dayNum}, 2026</strong><small>Letter ${l.n} of 365</small>`;
    const env=$('#envelope'); if(env){ env.dataset.n=n; env.classList.remove('opened'); $('#letterModal')?.classList.remove('show'); }
    $$('.date-cell').forEach(x=>x.classList.toggle('selected',Number(x.dataset.n)===n));
    if(!silent) $('#envelopeStage')?.scrollIntoView({behavior:'smooth',block:'center'});
  }
  function bindEnvelope(){
    const env=$('#envelope'); if(!env) return;
    env.addEventListener('click',()=>{
      const n=Number(env.dataset.n); const l=LETTERS.find(x=>x.n===n); if(!l) return;
      env.classList.add('opened');
      setTimeout(()=>showLetter(l),520);
    });
    $('#closeLetter')?.addEventListener('click',()=>$('#letterModal')?.classList.remove('show'));
    $('#specialLetterBtn')?.addEventListener('click',()=>{
      $('#specialTitle').textContent=SPECIAL_LETTER.title; $('#specialBody').innerHTML=paragraphs(SPECIAL_LETTER.body); $('#specialModal').classList.add('show');
    });
    $('#closeSpecial')?.addEventListener('click',()=>$('#specialModal')?.classList.remove('show'));
  }
  function showLetter(l){
    $('#letterTitle').textContent=`Letter ${l.n}`; $('#letterDate').textContent=`${l.day}, ${l.month} ${l.dayNum}, 2026`; $('#letterBody').innerHTML=paragraphs(l.body); $('#letterModal').classList.add('show');
  }
  function paragraphs(t){return t.split(/\n\s*\n/).map(p=>`<p>${escapeHtml(p).replace(/\n/g,'<br>')}</p>`).join('');}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));}

  function initShenanigans(){
    const grid=$('#shenaniganGrid'); if(!grid || !window.SHENANIGANS) return;
    const items=[...SHENANIGANS].sort(()=>Math.random()-.5); grid.innerHTML=items.map((x,i)=>`<article class="shenanigan glass tilt-card"><span>✦ ${String(i+1).padStart(3,'0')} ✦</span><p>${escapeHtml(x.replace(/^Shenanigan #\d+:\s*/,'')).replace(/\n/g,'<br>')}</p><small>— Abdiweli 💜</small></article>`).join(''); initTilt();
  }

  function initLyrics(){
    const list=$('#lyricsList'); if(!list || !window.LYRICS || !audio) return;
    list.innerHTML=LYRICS.items.map((x,i)=>`<button class="lyric-line" data-i="${i}" type="button"><small>${escapeHtml(x.section)}</small><span>${escapeHtml(x.text)}</span></button>`).join('');
    const lines=$$('.lyric-line',list);
    lines.forEach((el,i)=>el.addEventListener('click',()=>{const x=LYRICS.items[i]; audio.currentTime=x.start; audio.play().catch(showGate);}));
    function tick(){
      const t=audio.currentTime; let idx=-1; for(let i=0;i<LYRICS.items.length;i++){const x=LYRICS.items[i]; if(t>=x.start && t<x.end){idx=i;break;}}
      lines.forEach((el,i)=>el.classList.toggle('active',i===idx)); if(idx>=0 && list.scrollHeight > list.clientHeight + 4){ const line=lines[idx]; const target=line.offsetTop - (list.clientHeight-line.offsetHeight)/2; list.scrollTo({top:Math.max(0,target),behavior:'smooth'}); }
    }
    audio.addEventListener('timeupdate',tick,{passive:true}); tick();
  }

  function initGallery(){
    const g=$('#galleryGrid'); if(!g) return;
    $$('.gallery-item',g).forEach(item=>item.addEventListener('click',()=>{const img=item.querySelector('img'); if(img){$('#lightboxImg').src=img.src; $('#lightbox')?.classList.add('show');}}));
    $('#closeLightbox')?.addEventListener('click',()=>$('#lightbox')?.classList.remove('show'));
  }

  function initPage(){
    makeAudio(); bindPlayer(); initBackground(); initPetals(); bindMobileNav();
    initCalendar(); bindEnvelope(); initShenanigans(); initLyrics(); initGallery(); initTilt();
    const page=$('#app-content')?.dataset.page; syncActive();
    if(page==='home') document.body.classList.add('home-page'); else document.body.classList.remove('home-page');
    updatePlayer();
  }

  document.addEventListener('DOMContentLoaded',()=>{initPage(); startExperience(); attemptAutoplay();});
  window.navigateKadra=navigate;
})();
