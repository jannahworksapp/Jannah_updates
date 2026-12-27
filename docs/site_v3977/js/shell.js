// SurveyCAD Pro v31 SHELL (additive): top app bar (File inside it), right bar, Commands toggle kept.
(function () {
    const css = document.createElement('style');
    css.textContent = `
#scAppBar{display:flex;gap:4px;padding:4px 6px;background:#010409;border-bottom:1px solid #30363d}
#scAppBar button{flex:1;min-height:44px;background:#21262d;border:1px solid #30363d;color:#e6edf3;border-radius:6px;font-size:10px;font-weight:bold;line-height:1.25;padding:2px}
#scAppBar button.on{background:#1f6feb;border-color:#58a6ff}
#scAppBar button b{display:block;font-size:15px;font-weight:normal}
.sc-shell .sys-btn.sc-hide{display:none}
/* v3512: the legacy system buttons (OPEN/IMPORT/EXPORT/DATA/SETTINGS/HELP/LAYERS/ALL/0.000m) are hidden by a rule
   scoped to .sc-shell, so on a device whose shell wrapper does not match they came back on top of the new toolbar
   (owner, 19 Dec: 'the top row overlaps old icons'). The rule is unscoped now: a button that carries sc-hide is
   hidden wherever it is, which is what the class already meant. Nothing that is visible today changes. */
.sys-btn.sc-hide{display:none!important}
/* v3513 (owner order 4: 'the drawing goes far away'): the ribbon container and the prompt text are display-only, but
   they carried pointer-events:auto, so a tap on them never reached the canvas: the point was dropped in silence and the
   NEXT tap became point 1, which is why a line could land hundreds of pixels from the finger. Measured at 412x891 on the
   50,430-item board: 3 of 10 taps were swallowed and the four finished lines landed 294.70 / 191.50 / 427.55 / 147.65 px
   from the finger, while the pair whose taps both landed measured 0.00 / 0.00 px. The container and the prompt text are
   transparent to touch now; every real control in them (buttons, inputs, the coordinate readout, the zone chip, the snap
   chip) keeps pointer-events:auto, so nothing that can be tapped today stops working. Nothing visible changes. */
.top-ribbon{pointer-events:none!important}
.top-ribbon button,.top-ribbon input,.top-ribbon select,.top-ribbon textarea,.top-ribbon .sys-btn,.top-ribbon #coordDisplay,.top-ribbon #scZoneChip,.top-ribbon #snapStatus,.top-ribbon #scAppBar{pointer-events:auto!important}
#scCmdBar{pointer-events:none!important}
#scCmdBar input,#scCmdBar button{pointer-events:auto!important}
.sc-shell .sys-btn{min-height:44px;padding:4px 10px;font-size:12px}
.sc-shell .app-title{display:none}
#scFileMenu{position:fixed;left:6px;right:6px;top:52px;z-index:120;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none}
#scFileMenu .it{display:flex;gap:10px;align-items:center;min-height:48px;padding:6px 10px;margin:4px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;color:#e6edf3}
#scFileMenu .ar{font-size:14px;direction:rtl}#scFileMenu .en{font-size:11px;color:#8b949e}
#scRight{position:fixed;right:4px;top:116px;z-index:52;display:flex;flex-direction:column;gap:6px}
#scRight button{width:50px;min-height:46px;background:#161b22;border:1px solid #58a6ff;color:#e6edf3;border-radius:8px;font-size:10px;line-height:1.2;padding:2px}
#scRight button b{display:block;font-size:17px;font-weight:normal}`;
    document.head.appendChild(css);
    function el(h) { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
    function init() {
        const rib = document.querySelector('.top-ribbon'); if (!rib || document.getElementById('scAppBar')) return;
        document.body.classList.add('sc-shell');
        document.querySelectorAll('.sys-group .sys-btn').forEach(b => { const o = b.getAttribute('onclick') || ''; if (/openDynamicModal|SC_openFile/.test(o)) b.classList.add('sc-hide'); });
        const bar = el('<div id="scAppBar">' +
            '<button id="scbFile"><b>'+(window.SC_ico||(()=>''))('folder')+'</b>ملف<br>File</button><button id="scbSet"><b>'+(window.SC_ico||(()=>''))('gear')+'</b>إعدادات<br>Settings</button>' +
            '<button id="scbHelp"><b>'+(window.SC_ico||(()=>''))('book')+'</b>ملاحظات<br>Notes</button></div>');
        const grp = rib.querySelector('.sys-group');
        const tt = { scbFile: 'ملف / File', scbSet: 'إعدادات / Settings', scbHelp: 'ملاحظات / Notes' };
        ['scbFile','scbHelp','scbSet'].forEach(id => { const b0 = bar.querySelector('#' + id); if (b0) bar.appendChild(b0); });
        bar.querySelectorAll('button').forEach(b => { b.title = tt[b.id] || ''; b.setAttribute('aria-label', b.title); grp.appendChild(b); });
        grp.querySelectorAll('.sys-btn').forEach(b => { if (/zoomExtents|cyclePrecision/.test(b.getAttribute('onclick') || '')) b.classList.add('sc-hide'); });
        rib.insertBefore(bar, rib.firstChild); bar.style.display = 'none';
        const items = [['📂', 'فتح ملف', 'Open File', () => SC_openFile()], ['⬇', 'استيراد', 'Import', () => openDynamicModal('import')], ['⬆', 'تصدير', 'Export', () => openDynamicModal('export')],
        ['💾', 'حفظ المشروع / البيانات', 'Save / Data', () => openDynamicModal('data')]];
        const menu = el('<div id="scFileMenu"></div>');
        items.forEach(i => { const d = el('<div class="it"><span style="width:28px;text-align:center;font-size:18px">' + i[0] + '</span><div><div class="ar">' + i[1] + '</div><div class="en">' + i[2] + '</div></div></div>'); d.onclick = () => { menu.style.display = 'none'; { const fb = document.getElementById('scbFile'); if (fb) fb.classList.remove('on'); }; i[3](); }; menu.appendChild(d); });
        document.body.appendChild(menu);
        const qq = id => grp.querySelector(id);
        qq('#scbFile').onclick = () => { const on = menu.style.display !== 'block'; menu.style.display = on ? 'block' : 'none'; qq('#scbFile').classList.toggle('on', on); const sm = document.getElementById('scSetMenu'); if (sm) { sm.style.display = 'none'; qq('#scbSet').classList.remove('on'); } };
        const smenu = el('<div id="scSetMenu" class="scm"></div>'); smenu.style.cssText = 'position:fixed;left:6px;right:6px;top:52px;z-index:120;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';
        const sitems = [['⚙', 'الإعدادات', 'Settings', () => (window.SC_openSettingsPage ? SC_openSettingsPage() : openDynamicModal('settings'))], ['⟳', 'تحديث التطبيق', 'Update app (v' + String(window.SC_VERSION || '').replace(/^v/, '') + ')', () => window.SC_openVersion && SC_openVersion()], ['📱', 'تطبيق أندرويد', 'Android App', () => { location.href = 'app.html'; }], ['⏻', 'خروج', 'Exit', () => window.SC_askExit && SC_askExit()]];
        sitems.forEach(i => { const d = el('<div class="it"><span style="width:28px;text-align:center;font-size:18px">' + i[0] + '</span><div><div class="ar">' + i[1] + '</div><div class="en">' + i[2] + '</div></div></div>'); d.style.cssText = 'display:flex;gap:10px;align-items:center;min-height:48px;padding:6px 10px;margin:4px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;color:#e6edf3'; d.querySelector('.ar').style.cssText = 'font-size:14px;direction:rtl'; d.querySelector('.en').style.cssText = 'font-size:11px;color:#8b949e'; d.onclick = () => { smenu.style.display = 'none'; qq('#scbSet').classList.remove('on'); i[3](); }; smenu.appendChild(d); });
        document.body.appendChild(smenu);
        qq('#scbSet').onclick = () => { const on = smenu.style.display !== 'block'; smenu.style.display = on ? 'block' : 'none'; qq('#scbSet').classList.toggle('on', on); menu.style.display = 'none'; qq('#scbFile').classList.remove('on'); };
        qq('#scbHelp').onclick = () => { if (window.SC_openNotes) SC_openNotes(); else openDynamicModal('help'); };
        const right = el('<div id="scRight"><button id="scrLay"><b>🗂</b>Layers</button><button id="scrView"><b>🔍</b>View all</button><button id="scrPrec"><b>0.0</b>Precision</button></div>');
        const lm = el('<div id="scLayMenu"></div>'); lm.style.cssText = 'position:fixed;right:60px;top:116px;z-index:121;width:210px;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';
        [['🗂', 'إدارة الطبقات', 'Layers', () => openDynamicModal('layers')], ['🏷', 'إظهار/إخفاء الأسماء', 'Show / hide names', () => { showLabels = !showLabels; try { window.SC_setPref('showLabels', showLabels); } catch (_) {} render(); }]].forEach(i => { const d = el('<div style="display:flex;gap:8px;align-items:center;min-height:48px;padding:4px 8px;margin:3px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;color:#e6edf3"><span style="font-size:18px">' + i[0] + '</span><div><div style="font-size:13px;direction:rtl">' + i[1] + '</div><div style="font-size:10px;color:#8b949e">' + i[2] + '</div></div></div>'); d.onclick = () => { lm.style.display = 'none'; i[3](); }; lm.appendChild(d); });
        document.body.appendChild(lm);
        right.querySelector('#scrLay').onclick = () => { lm.style.display = lm.style.display === 'block' ? 'none' : 'block'; };
        right.querySelector('#scrView').onclick = () => zoomExtents();
        right.querySelector('#scrPrec').onclick = () => { cyclePrecision(); const t = document.getElementById('btnPrec'); right.querySelector('#scrPrec b').textContent = t ? t.innerText : '0.0'; };
        document.body.appendChild(right);
        // keep the right bar off the drawing area while a command is running
        // v47: the right bar now STAYS visible while a command runs
        setInterval(() => { try { if (right.style.display !== 'flex') right.style.display = 'flex'; } catch (_) { } }, 250);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
(function(){const s=document.createElement('style');s.textContent='.fab-btn{min-height:46px!important}.sc-rail-btn.sc-rail-hide{min-height:44px!important}';document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent='.sc-shell .sys-group{gap:3px;flex:1;justify-content:space-between}.sc-shell .sys-group #scbFile,.sc-shell .sys-group #scbSet,.sc-shell .sys-group #scbHelp{flex:1 1 0;min-height:44px;background:#21262d;border:1px solid #30363d;color:#e6edf3;border-radius:6px;padding:0;font-size:9px;line-height:1.15}.sc-shell .sys-group #scbSet.on,.sc-shell .sys-group #scbFile.on{background:#1f6feb}.sc-shell .sys-group #scbFile.on{background:#1f6feb}.sc-shell .ribbon-row1{padding:3px 5px}#scRail{top:112px!important;max-height:calc(100% - 130px)!important}.sc-rail-btn{min-height:44px!important}.sc-shell #scFileMenu{top:52px}';document.head.appendChild(s);})();
(function(){const s=document.createElement('style');s.textContent='.sc-rep-btn{width:44px!important;height:44px!important;flex:0 0 44px!important;border-radius:10px!important;font-size:22px!important;font-weight:bold}.sc-shell .sys-group #scbHelp{background:#b45309!important;border-color:#f59e0b!important;color:#fff!important}';document.head.appendChild(s);})();

(function(){
  const s=document.createElement('style');
  s.textContent=[
  '.sc-rail-gps{display:none!important}',
  '#scRail{gap:8px!important}',
  '.sc-rail-btn{width:33px!important;min-height:30px!important;padding:0!important;border-radius:7px!important;position:relative}',
  '.sc-rail-btn::after,#scRight button::after,#btnLocate::after{content:"";position:absolute;top:-4px;right:-4px;bottom:-4px;left:-4px}',
  '.sc-rail-btn .sc-rail-ic{font-size:11px!important;line-height:1!important}.sc-rail-btn .sc-rail-lb{font-size:9.5px!important;font-weight:bold!important;max-width:36px!important;letter-spacing:0!important;line-height:1!important}',
  '.sc-rail-btn.sc-rail-hide{min-height:26px!important;font-size:11px!important}',
  '#scRight{gap:8px!important;right:4px!important}',
  '#scRight button{width:34px!important;min-height:34px!important;padding:1px!important;border-radius:7px!important;font-size:7.5px!important;line-height:1.1!important;position:relative}',
  '#scRight button b{font-size:13px!important}',
  '.fab-container{bottom:10vh!important;gap:8px!important;right:4px!important}',
  '.fab-container .fab-btn{min-height:34px!important;width:40px!important;padding:2px!important;font-size:8px!important;border-radius:7px!important;position:relative;line-height:1.1}',
  '#scFabGps{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:var(--sc-panel,#161b22)!important;border:1px solid var(--sc-border,#30363d)!important;color:#e6edf3!important;min-width:0}',
  '#scFabGps .ic{font-size:14px;line-height:1}#scFabGps .lb{font-size:8px;font-weight:bold}',
  '#btnLocate{width:30px!important;height:30px!important;font-size:14px!important;position:fixed;right:9px!important;bottom:calc(10vh + 34px*3 + 8px*3 + 6px)!important}',
  '.sc-shell .sys-group #scbSet{flex:0 0 58px!important;min-height:34px!important;align-self:center;font-size:8px!important}',
  '.sc-shell .sys-group #scbSet b{font-size:12px}',
  '.sc-shell .ribbon-row1 .sys-btn.blue[onclick*="SC_openCommands"]{flex:0 0 58px!important;min-height:36px!important;width:58px;padding:1px!important;font-size:8px!important;line-height:1.1;white-space:normal}',
  '.sc-shell .sys-group #scbFile,.sc-shell .sys-group #scbHelp{min-height:44px}'
  ].join('');
  document.head.appendChild(s);
  function add(){const c=document.querySelector('.fab-container');if(!c||document.getElementById('scFabGps'))return;
    const b=document.createElement('button');b.className='fab-btn';b.id='scFabGps';b.innerHTML='<span class="ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><g stroke="#3fb950"><circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></g><circle cx="12" cy="12" r="1.6" fill="#3fb950" stroke="none"/></svg></span><span class="lb">GPS POINT</span>';
    const isOn=()=>typeof gpsWatchId!=='undefined'&&gpsWatchId!==null;
    const hasFix=()=>isOn()&&typeof liveGpsPos!=='undefined'&&!!liveGpsPos;
    const upd=()=>{const on=isOn(),fix=hasFix();const lb=b.querySelector('.lb');const _enTxt=!on?'GPS: OFF':(fix?'GPS: ON':'GPS: WAIT');const _arTxt=!on?'GPS: \u0625\u064a\u0642\u0627\u0641':(fix?'GPS: \u062a\u0634\u063a\u064a\u0644':null);if(lb){const _en=lb.querySelector('.sc-en');if(_en){if(_en.textContent!==_enTxt)_en.textContent=_enTxt;}else if(lb.textContent!==_enTxt){lb.textContent=_enTxt;}if(_arTxt&&lb.getAttribute('data-ar')!==_arTxt){lb.setAttribute('data-ar',_arTxt);lb.dataset.ar0=_arTxt;}}const col=!on?'#6e7681':(fix?'#3fb950':'#d29922');const st=!on?'off':(fix?'on':'wait');if(b.dataset.gs!==st){b.dataset.gs=st;const P=(k,v)=>b.style.setProperty(k,v,'important');const C={off:['#080b10','#30363d','#6e7681','#ff8a8a'],on:['#1f7a3a','#3fb950','#ffffff','#ffffff'],wait:['#7a5a10','#d29922','#ffffff','#ffe9a8']}[st];P('background',C[0]);P('border-color',C[1]);P('color',C[2]);b.style.boxShadow=st==='on'?'0 0 10px rgba(63,185,80,.55)':'none';const g=b.querySelector('svg g');if(g)g.setAttribute('stroke',C[3]);const dot=b.querySelector('svg circle[fill]');if(dot)dot.setAttribute('fill',C[3]);}
    const ic=b.querySelector('.ic');if(ic&&ic.dataset.t!=='1'){ic.dataset.t='1';ic.style.setProperty('line-height','0','important');ic.style.setProperty('margin-bottom','2px','important');const sv=ic.querySelector('svg');if(sv){sv.setAttribute('width','18');sv.setAttribute('height','18');}}
    if(lb&&lb.dataset.t!=='1'){lb.dataset.t='1';lb.style.setProperty('font-size','9.5px','important');lb.style.setProperty('letter-spacing','-0.2px','important');lb.style.setProperty('white-space','nowrap','important');lb.style.setProperty('line-height','1.1','important');lb.style.setProperty('font-weight','700','important');lb.style.setProperty('letter-spacing','0','important');}};
    setInterval(upd,500);
    let menu=null;const closeMenu=()=>{if(menu){menu.remove();menu=null;}};
    const say2=m=>{try{cmdPrompt.innerText=m;}catch(e){}};
    const act={
      ON:()=>{if(isOn()){say2(hasFix()?'GPS already ON':'GPS ON: waiting for a fix');}else{toggleOfflineGPS();}},
      OFF:()=>{if(isOn())toggleOfflineGPS();else say2('GPS already OFF');},
      GO:()=>{if(!isOn()){say2('GPS is OFF: choose ON first');return;}if(!hasFix()){say2('GPS ON: waiting for a fix, nothing to go to yet');return;}centerOnPoint(liveGpsPos.e,liveGpsPos.n,2);render();say2('GO: view centered on your GPS position');}
    };
    b.onclick=ev=>{ev.stopPropagation();if(menu){closeMenu();return;}
      const r=b.getBoundingClientRect();menu=document.createElement('div');menu.id='scGpsMenu';
      menu.style.cssText='position:fixed;left:8px;top:'+(r.bottom+6)+'px;z-index:95;display:flex;flex-direction:column;gap:4px;padding:4px;background:#161b22;border:1px solid #3fb950;border-radius:8px;max-width:calc(100vw - 66px);box-sizing:border-box';
      [['ON','#4caf68','\u062A\u0634\u063A\u064A\u0644','<circle cx="12" cy="12" r="5"/><path d="M12 2.5v4.5M12 17v4.5M2.5 12H7M17 12h4.5"/><circle cx="12" cy="12" r="2.3" fill="#fff" stroke="none"/>'],['OFF','#d9605f','\u0625\u064A\u0642\u0627\u0641','<circle cx="12" cy="12" r="5"/><path d="M12 2.5v4.5M12 17v4.5M2.5 12H7M17 12h4.5"/>'],['GO','#5b9cf0','\u0627\u0630\u0647\u0628','<circle cx="10" cy="12" r="4.2"/><path d="M10 4.6v3M10 16.4v3M2.6 12h3"/><path d="M12.8 12h8M17.6 8.8 20.8 12l-3.2 3.2"/>']].forEach(([k,c,ar,ic])=>{const m=document.createElement('button');m.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;margin:0 auto 1px">'+ic+'</svg><span style="display:block;font:700 8.5px/1.1 system-ui">'+k+'</span><span class="sc-ar-only" style="display:block;font:600 7px/1.1 system-ui">'+ar+'</span>';m.setAttribute('aria-label',k);m.title=k;m.dataset.k=k;m.style.cssText='width:53px;min-height:40px;padding:3px 1px;border:1px solid rgba(255,255,255,.25);border-radius:6px;color:#fff;text-align:center;background:'+c;m.onclick=e2=>{e2.stopPropagation();closeMenu();act[k]();upd();};menu.appendChild(m);});
      document.body.appendChild(menu);{const w=menu.offsetWidth,l=Math.max(8,Math.min(r.left,innerWidth-w-58));menu.style.left=l+'px';const h=menu.offsetHeight;menu.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-h-8))+'px';}};
    document.addEventListener('touchstart',e=>{if(menu&&!menu.contains(e.target)&&!b.contains(e.target))closeMenu();},true);
    document.addEventListener('mousedown',e=>{if(menu&&!menu.contains(e.target)&&!b.contains(e.target))closeMenu();},true);
    c.insertBefore(b,c.firstChild);
    let n=0;const t=setInterval(()=>{const ic=document.querySelector('#scRail .sc-rail-gps .sc-rail-ic');if(ic){clearInterval(t);}else if(++n>40)clearInterval(t);},250);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();

(function(){const s=document.createElement('style');s.textContent=[
'#scOptBar{left:6px!important;right:6px!important;bottom:6px!important;padding:3px 4px!important;gap:4px!important;background:rgba(22,27,34,.94)!important;border-radius:8px!important}',
'#scOptBar .sc-opt-lbl{display:none!important}',
/* v3554b: the name block (command name + description + finish hint) is 2 lines in some commands and empty in others, so the bar's
   own height changed by 8.5 px between them; with its bottom pinned to the tab strip the whole bar moved up 8.5 px the moment a
   command with a description was armed. The name block now keeps the height it has when it is full (4.7727em = the measured 2-line
   block at 11 px), so the bar's box never changes height and never moves. The full (options-open) state is pixel-identical: same bar
   box, same name block, same button sizes, positions and texts. */ 
'#scOptBar{min-height:60.5px!important}',
'#scOptBar button,#scOptBar .sc-opt-btn{min-height:44px!important;min-width:44px!important;padding:2px 7px!important;font-size:10.5px!important;border-radius:6px!important}',
'#scOptBar .sc-opt-cancel{min-width:44px!important}#scOptBar .sc-opt-coll{min-width:44px!important}',
/* v3513 (reviewer matrix, 19 Dec): in the running-command state the option row's buttons were laid out past the row's
   box and painted over the collapse button - 'Point ID' x the arrow = 1,848 px2 at 320, 'Dist+Az' x the arrow = 1,760 px2
   at 360. The row is a scroller (4 x 44 px cannot fit in 90 px) but it was not clipping its own content, so the buttons
   showed outside it. The row clips now and the two fixed controls (cancel, collapse) sit above it in z-order; no size,
   no position and no gap of any button changes. */ 
'#scOptBar{overflow:hidden!important}',
'#scOptBar .sc-opt-row{overflow:auto!important;overflow-y:hidden!important;min-width:0!important;flex:1 1 0!important;position:relative;z-index:1}',
'#scOptBar .sc-opt-coll,#scOptBar .sc-opt-cancel,#scOptBar .sc-opt-fin{position:relative;z-index:3}',
/* v3513: the collapse arrow sat AFTER the scroller, so at 320/360 the scrolled-out 'Point ID' / 'Dist+Az' were laid out
   on top of it (1,848 / 1,760 px2). The arrow moves to the LEFT end, next to the cancel X (order only - same size, same
   style, same behaviour): the scroller then ends the bar and nothing can be laid out over it. */
'#scOptBar .sc-opt-coll{order:-3!important}',
'#scOptBar.collapsed{left:auto!important;right:6px!important}',
'.sc-opt-on #scKpChip{display:none!important}',
'.sc-opt-on .fab-container,.sc-opt-on #btnLocate{transition:none}'].join('');document.head.appendChild(s);})();

(function(){const s=document.createElement('style');s.textContent='body:has(#universalModal[style*="display: block"]) #scToastHost{display:none!important}#scToastHost{top:auto!important;bottom:70px!important;left:8px!important;right:8px!important}#scToastHost .sc-toast{max-width:none!important;font-size:12px!important;line-height:1.5!important;white-space:pre-line}#scGpsTest{background:#21262d!important;color:#e6edf3!important;border:1px solid #58a6ff!important}';document.head.appendChild(s);})();

// v40: standalone Snap button above Layers (tap = AUTO-SNAP on/off, long-press = snap types)
(function(){
  function init(){
    const right=document.getElementById('scRight'); if(!right||document.getElementById('scrSnap')||typeof snapConfig==='undefined')return;
    const b=document.createElement('button');b.id='scrSnap';b.innerHTML='<b>🧲</b>Snap';b.title='Snap / الالتقاط';right.insertBefore(b,right.firstChild);
    const menu=document.createElement('div');menu.id='scSnapMenu';menu.style.cssText='position:fixed;right:44px;top:116px;z-index:121;width:190px;background:#161b22;border:1px solid #30363d;border-radius:10px;padding:6px;box-shadow:0 8px 24px #000;display:none';document.body.appendChild(menu);
    const KS=[['node','Node / عقدة'],['end','Endpoint / نهاية'],['mid','Midpoint / منتصف'],['cen','Center / مركز'],['int','Intersection / تقاطع'],['quad','Quadrant / ربع'],['per','Perpendicular / عمودي'],['tan','Tangent / مماس'],['near','Nearest / أقرب']];
    function paint(){const on=snapConfig.enabled!==false;b.style.opacity=on?'1':'.55';b.style.borderColor=on?'#3fb950':'#6e7681';const st=document.getElementById('snapStatus');if(st)st.innerText=on?'AUTO-SNAP: ON':'AUTO-SNAP: OFF';
      menu.innerHTML='<div style="font-size:11px;color:#8b949e;margin:2px 4px 6px">AUTO-SNAP / الالتقاط التلقائي</div>'+KS.map(k=>'<div data-k="'+k[0]+'" style="display:flex;justify-content:space-between;align-items:center;min-height:40px;padding:2px 10px;margin:3px 0;background:#0d1117;border:1px solid #30363d;border-radius:8px;font-size:12px;color:#e6edf3"><span>'+k[1]+'</span><span>'+(snapConfig[k[0]]?'✔':'')+'</span></div>').join('');
      menu.querySelectorAll('[data-k]').forEach(d=>d.onclick=()=>{const k=d.dataset.k;snapConfig[k]=!snapConfig[k];if(typeof populateSnapMenu==='function')try{populateSnapMenu()}catch(_){ }paint();});}
    let lp=null,long=false;
    b.addEventListener('touchstart',()=>{long=false;lp=setTimeout(()=>{long=true;menu.style.display=menu.style.display==='block'?'none':'block';},500);},{passive:true});
    b.addEventListener('touchend',()=>{clearTimeout(lp);});
    b.addEventListener('touchmove',()=>{clearTimeout(lp);},{passive:true});
    b.onclick=()=>{if(long){long=false;return;}snapConfig.enabled=snapConfig.enabled===false;if(typeof populateSnapMenu==='function')try{populateSnapMenu()}catch(_){ }paint();};
    b.addEventListener('contextmenu',e=>{e.preventDefault();menu.style.display=menu.style.display==='block'?'none':'block';});
    paint();
  }
  const t=setInterval(()=>{if(document.getElementById('scRight')){clearInterval(t);init();}},300);setTimeout(()=>clearInterval(t),8000);
})();
(function(){const s=document.createElement('style');s.textContent='#scLayMenu{top:160px!important}#scrSnap{border-color:#3fb950!important}#scrSnap b{font-size:13px!important}';document.head.appendChild(s);})();

// v80: short snap-status labels so the status line never cuts text ("SNAP: SEARCHIN")
(function () {
    // v169: the label shows only the SNAP switch (ON/OFF). It no longer flips with the transient search result.
    const map = t => (typeof snapConfig !== 'undefined' && snapConfig.enabled === false) ? (window.SC_t ? SC_t('SNAP OFF') : 'SNAP OFF') : (window.SC_t ? SC_t('SNAP ON') : 'SNAP ON');
    const hook = () => {
        const el = document.getElementById('snapStatus'); if (!el) return setTimeout(hook, 300);
        let busy = false;
        const fix = () => { if (busy) return; const v = map(el.innerText); if (v !== el.innerText) { busy = true; el.innerText = v; busy = false; } const a = window.SC_arLabel ? SC_arLabel(el.innerText) : ''; if (a && el.getAttribute('data-ar') !== a) { el.setAttribute('data-ar', a); el.setAttribute('data-no-i18n', '1'); } };
        new MutationObserver(fix).observe(el, { childList: true, characterData: true, subtree: true }); fix(); setInterval(fix, 400);
    };
    hook();
})();
