const $=s=>document.querySelector(s);function abAttr(n,v){return ' '+n+'="'+String(v==null?'':v)+'"'};
const eur=n=>n===0?'Kostenlos':(typeof uiLang!=='undefined'&&uiLang!=='de'?new Intl.NumberFormat(uiLoc(),{style:'currency',currency:'EUR'}).format(n):n.toFixed(2).replace('.',',')+' €');
const GCP_PID='zeta-dock-512508-b2',GCP_KEY='AIzaSyDKdeT7Sagy7JjqIHbI6KOjymZm18olFqk';
const AUTH_URL='https://identitytoolkit.googleapis.com/v1',TOKEN_URL='https://securetoken.googleapis.com/v1/token?key='+GCP_KEY;
const FS_URL=`https://firestore.googleapis.com/v1/projects/${GCP_PID}/databases/(default)/documents`;

const products=[];
const copilot={};
const CK={kabel:'Kabel & Elektronik',kaffee:'Kaffee & Getränke',papier:'Büro & Papier',handschuhe:'Arbeitsschutz'};Object.keys(copilot).forEach(k=>copilot[k].forEach(it=>it.k=CK[k]));
const catKW=[['Kabel & Elektronik',['kabel','usb','ladekabel','adapter','ladegerät','hdmi','kopfhörer','smartwatch','elektronik']],['Büro & Papier',['papier','drucker','ordner','kopierpapier','büro','stift']],['Kaffee & Getränke',['kaffee','espresso','bohnen','tee','getränk']],['Arbeitsschutz',['handschuhe','nitril','schutz','maske']],['Spiele & Apps',['games','game','spiel','app']],['Geschenke',['geschenk','kerze','tasse']]];
function catFor(q,top){q=q.toLowerCase();if(newsWords.some(w=>q.includes(w)))return'News';for(const[c,ws]of catKW)if(ws.some(w=>q.includes(w)))return c;return top&&top.k||'Alle'}
function setCat(c){const e=$('#cat');if(c&&![...e.options].some(o=>o.value===c))c='';e.value=c;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
const newsWords=['palästina','israel','ukraine','wahl','politik','krieg','news','nachrichten','gaza','bundestag','wetter','börse','trump'];
let cart=JSON.parse(localStorage.getItem('mb_cart')||'[]'),tab='Marktplatz';const LS=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}};let liked=LS('mb_liked'),disliked=LS('mb_disliked'),merk=LS('mb_merk'),mSort='new';
const saveM=()=>{localStorage.setItem('mb_merk',JSON.stringify(merk));syncUserPrefs()};
const inMerk=it=>merk.some(x=>ik(x)==ik(it));
function toggleMerk(it){if(inMerk(it)){merk=merk.filter(x=>ik(x)!=ik(it));toast('Aus den Favoriten entfernt')}else{const o={n:it.n,s:it.s||'',o:it.o||'',p:it.p,col:it.col,t:Date.now()};if(it.eid)o.eid=it.eid;merk.push(o);toast('⭐ Zu den Favoriten hinzugefügt')}saveM();document.querySelectorAll('[data-lv=merk]').forEach(l=>{l.textContent='⭐ Favoriten ('+merk.length+')'});if(window._abRepaint)window._abRepaint()}
const save=()=>{localStorage.setItem('mb_cart',JSON.stringify(cart));syncUserPrefs();try{if(typeof renderTabs==='function'&&document.getElementById('tabs'))renderTabs()}catch(_){}};
function toast(t,opt){opt=opt||{};const e=$('#toast');e.textContent=t;e.classList.toggle('abtoast-login',!!opt.login);e.style.display='block';clearTimeout(e.t);e.t=setTimeout(()=>{e.style.display='none';e.classList.remove('abtoast-login')},opt.ms||2200)}
function cartItem(it){if(!it)return it;let eid=it.eid;if(!eid){let p=null;try{p=abProdOf(it)}catch(_){}if(!p||!p.eid){try{const U=userProds().filter(y=>y.n==it.n&&(+y.p||0)==(+it.p||0));if(U.length==1)p=U[0]}catch(_){}}if(p&&p.eid)eid=p.eid}const o=eid?{n:it.n,p:it.p,eid:String(eid)}:{n:it.n,p:it.p};if(it&&it.disc>0&&it.op>0){o.op=it.op;o.disc=it.disc}const q=parseInt(it&&it.q,10);o.q=Number.isFinite(q)&&q>0?Math.min(CART_MAX,q):1;return o}
const CART_MAX=1000000;
function cartQty(x){const q=parseInt(x&&x.q,10);return Number.isFinite(q)&&q>0?Math.min(CART_MAX,q):1}
function cartCount(){return cart.reduce((n,x)=>n+cartQty(x),0)}
function abStock(it){try{const e=it&&it.eid?getE().find(y=>String(y.id)==String(it.eid)):null;const f=(e&&e.f)||(it&&it.f)||{};const raw=f.bestand!=null?f.bestand:(f.anzahl!=null?f.anzahl:(f.menge!=null?f.menge:(f.stock!=null?f.stock:(it.bestand!=null?it.bestand:it.stock))));const n=parseInt(raw,10);if(Number.isFinite(n)&&n>=0)return n}catch(_){}return null}
function abQtyMax(it){const s=abStock(it),cap=CART_MAX;if(it&&typeof abBuyable==='function'&&!abBuyable(it))return 0;if(s==null)return cap;return Math.max(0,Math.min(cap,s))}
function cartKey(x){x=cartItem(x);return x.eid?('e:'+x.eid):('n:'+String(x.n||'')+'|'+String(x.p||''))}
function cartLineTotal(x){return (+(x&&x.p)||0)*cartQty(x)}
function abQtyBox(opt){opt=opt||{};const v=Math.max(1,parseInt(opt.v,10)||1),max=opt.max!=null?+opt.max:CART_MAX,p=opt.price,id=opt.id||'',cls=opt.cls||'';return `<div class="abqty${cls?' '+cls:''}" data-max="${max}"${p!=null?' data-p="'+p+'"':''}${opt.i!=null?' data-i="'+opt.i+'"':''}><button type="button" class="abqty-b" data-abqty="-" aria-label="Weniger">−</button><input type="text" inputmode="numeric" pattern="[0-9]*" min="1"${max?' max="'+max+'"':''} value="${v}" class="abqty-i" aria-label="Menge"${id?' id="'+id+'"':''} autocomplete="off" enterkeyhint="done"><button type="button" class="abqty-b" data-abqty="+" aria-label="Mehr">+</button></div>`}
function abQtyApply(box){if(!box)return{v:1,max:CART_MAX,hint:''};const inp=box.querySelector('.abqty-i');const max=Math.max(0,+box.dataset.max||CART_MAX);let v=parseInt(String(inp&&inp.value||'').replace(/\D/g,''),10),hint='';if(!Number.isFinite(v)||v<1)v=1;if(v>max){v=max;hint=max<=0?'Nicht verfügbar':(max<CART_MAX?('Nur '+max+' verfügbar'):'')}if(inp)inp.value=String(max<=0?1:v);const host=box.closest('.abcart-li,.abcartrow,.row')||box.parentElement;const tot=host&&host.querySelector('.abqty-tot');if(tot&&box.dataset.p!=null){try{tot.textContent=eur((+box.dataset.p||0)*(max<=0?0:v))}catch(_){}}const h=host&&host.querySelector('.abqty-hint');if(h)h.textContent=hint;const minus=box.querySelector('[data-abqty="-"]'),plus=box.querySelector('[data-abqty="+"]');if(minus)minus.disabled=v<=1||max<=0;if(plus)plus.disabled=v>=max||max<=0;return{v:max<=0?0:v,max,hint}}
function abQtyBind(scope,onChange){if(!scope)return;(scope.querySelectorAll?scope.querySelectorAll('.abqty'):[]).forEach(box=>{if(box.dataset.abqtyBound==='1')return;box.dataset.abqtyBound='1';box.addEventListener('click',ev=>ev.stopPropagation());box.addEventListener('pointerdown',ev=>ev.stopPropagation());const inp=box.querySelector('.abqty-i');const commit=kind=>{const r=abQtyApply(box);if(onChange)onChange(box,r.v,r,kind)};const step=dir=>{let v=parseInt(inp&&inp.value,10)||1;v+=dir;if(inp)inp.value=String(v);commit('step')};box.querySelectorAll('[data-abqty]').forEach(b=>{let hold=null,rep=null;const dir=b.getAttribute('data-abqty')==='+'?1:-1;const stop=()=>{if(hold)clearTimeout(hold);if(rep)clearInterval(rep);hold=rep=null};b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation()});b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();step(dir);stop();hold=setTimeout(()=>{rep=setInterval(()=>step(dir),80)},400)});['pointerup','pointerleave','pointercancel','blur'].forEach(ev=>b.addEventListener(ev,stop))});if(inp){inp.addEventListener('change',()=>commit('change'));inp.addEventListener('blur',()=>commit('blur'));inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();commit('enter')}})}abQtyApply(box)})}
function add(it,qty,opt){opt=opt||{};if(!curUser){if(!opt.quiet&&typeof abCartNeedLogin==='function')abCartNeedLogin();return 0}if(!it)return 0;if(typeof abBuyable==='function'&&!abBuyable(it)){if(!opt.quiet)toast('Nicht verfügbar');return 0}const item=cartItem(it);const max=abQtyMax(item);if(max<=0){if(!opt.quiet)toast('Nicht verfügbar');return 0}const want=Math.max(1,parseInt(qty,10)||1);const i=cart.findIndex(x=>cartKey(x)===cartKey(item));let have=0,next,added,hint='';if(i>=0){have=cartQty(cart[i]);next=Math.min(max,have+want);added=next-have;if(!added){if(!opt.quiet){const msg=max<=0?'Nicht verfügbar':(max<CART_MAX?('Nur '+max+' verfügbar'):'');if(msg)toast(msg)}return 0}cart[i]=Object.assign({},cartItem(cart[i]),{q:next});if(next<have+want)hint=max<CART_MAX?'Nur '+max+' verfügbar':''}else{next=Math.min(max,want);added=next;item.q=next;cart.push(item);if(next<want)hint=max<CART_MAX?'Nur '+max+' verfügbar':''}save();if(!opt.quiet)toast((next===1?'1 Stück im Korb':next+' Stück im Korb')+(hint?' · '+hint:''));return added}
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* --- CHECKOUT (echter Kauf) --- */
let coConf=null;
async function coApi(path,opt){opt=opt||{};const h={'Content-Type':'application/json'};const tok=await getValidToken();if(tok)h.Authorization='Bearer '+tok;const r=await fetch('/api/checkout/'+path,{method:opt.method||'GET',headers:h,body:opt.body?JSON.stringify(opt.body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.error||('http '+r.status));e.status=r.status;e.d=d;throw e}return d}
const coEur=v=>{try{return new Intl.NumberFormat(uiLoc(),{style:'currency',currency:'EUR'}).format(v)}catch(_){return(+v).toFixed(2)+' €'}};
function coClose(){const o=$('#coov');if(o)o.remove()}
function coShell(inner){coClose();document.body.insertAdjacentHTML('beforeend',`<div id="coov" style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 10px"><div class="card" style="max-width:520px;width:100%;background:#fff;color:#111;border-radius:14px;padding:18px;position:relative"><button type="button" id="cox" class="btn s s2" style="position:absolute;top:10px;right:10px" aria-label="Schließen">✕</button>${inner}</div></div>`);$('#cox').onclick=coClose;$('#coov').onclick=e=>{if(e.target.id==='coov')coClose()}}
async function openCheckout(){
  if(!cart.length)return;
  if(abWlOrderNeed()){abWlOrderGate(()=>openCheckout());return}
  if(!curUser){openAuth('Bitte melde dich an, um verbindlich zu bestellen.');return}
  cart.forEach((x,i)=>{cart[i]=cartItem(x)});try{save()}catch(_){}
  const ok=cart.filter(x=>x&&x.eid),bad=cart.filter(x=>!x||!x.eid);let mineN=0;try{mineN=ok.filter(x=>{const e=getE().find(y=>String(y.id)==String(x.eid));return e&&isMine(e)}).length}catch(_){}
  try{coConf=await coApi('config')}catch(_){coConf={methods:{direct:true}}}
  const M=Object.assign({},coConf.methods||{});let payNote='';if((M.card||M.sepa)&&ok.length&&!mineN){try{const pz=await coApi('payable',{method:'POST',body:{items:ok.map(x=>({eid:x.eid}))}});if(!pz.online){M.card=M.sepa=false;payNote=pz.reason||''}}catch(_){M.card=M.sepa=false}}
  const opt=(v,l,d,on)=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:8px;border:1px solid #ddd;border-radius:10px;margin:6px 0;${on?'':'opacity:.5'}"><input type="radio" name="copay" value="${v}" ${on?'':'disabled'} style="margin-top:3px"><span><b>${l}</b><br><small>${on?d:'Noch nicht freigeschaltet'}</small></span></label>`;
  const tot=ok.reduce((s,x)=>s+cartLineTotal(x),0);
  let quote={itemsTotal:tot,total:tot,shipping:{total:0,hasHermes:false,hasUnset:true,lines:[]}};
  if(ok.length){try{quote=await coApi('quote',{method:'POST',body:{items:ok.map(x=>({eid:x.eid,q:cartQty(x)}))}})||quote}catch(_){}}
  const shipTot=+(quote.shipping&&quote.shipping.total)||0, grand=+(quote.total!=null?quote.total:(tot+shipTot)), qHermes=!!(quote.shipping&&quote.shipping.hasHermes||quote.hasHermes), qUnset=quote.shipping?!!quote.shipping.hasUnset:!!quote.hasUnset;
  coShell(`<h3 style="margin:0 0 10px">Kasse</h3>
  ${ok.length?ok.map(x=>`<div style="display:flex;justify-content:space-between;gap:8px"><span>${abTitleHtml(x.eid,x.n)}${cartQty(x)>1?' × '+cartQty(x):''}</span><b>${coEur(cartLineTotal(x))}</b></div>`).join('')+`<div style="display:flex;justify-content:space-between;gap:8px">${qHermes?`<span>Versand</span><b>${shipTot>0?coEur(shipTot):'Kostenloser Versand'}</b>`:''}</div><div style="display:flex;justify-content:space-between;border-top:1px solid #ddd;margin-top:6px;padding-top:6px"><b>Gesamt</b><b>${coEur(grand)}</b></div><small>${(quote.fee>0)?(tr('Keine Käufergebühren. Die Provision')+' ('+coEur(quote.fee)+', '+tr('vom Warenwert, ohne Versand')+') '+tr('wird vom Verkäufererlös einbehalten.')):tr('Keine Käufergebühren.')} ${qHermes&&!qUnset?'':(qHermes&&qUnset?tr('Für Artikel ohne hinterlegten Versand: Versandkosten klärst du mit dem Verkäufer.'):tr('Versandkosten klärst du mit dem Verkäufer.'))}</small>`:''}
  ${bad.length?`<p style="color:#b45309;font-size:13px">${bad.length} Artikel ohne Verkäuferkonto (Beispiel-/Händlerangebot) können nicht online bestellt werden und bleiben im Korb.</p>`:''}${mineN?`<p style="color:#b91c1c;font-size:13px">Eigene Angebote kannst du nicht selbst bestellen (${mineN} Artikel).</p>`:''}
  ${ok.length?`<form id="coform" style="margin-top:10px">
  <h4 style="margin:8px 0 4px">Lieferadresse</h4>
  <input class="in" name="name" placeholder="Vor- und Nachname" required autocomplete="name" style="width:100%;margin:3px 0">
  <input class="in" name="street" placeholder="Straße und Hausnummer" required autocomplete="street-address" style="width:100%;margin:3px 0">
  <div style="display:flex;gap:6px"><input class="in" name="zip" placeholder="PLZ" required autocomplete="postal-code" style="width:35%;margin:3px 0"><input class="in" name="city" placeholder="Ort" required autocomplete="address-level2" style="width:65%;margin:3px 0"></div>
  <input class="in" name="phone" placeholder="Telefon (optional)" autocomplete="tel" style="width:100%;margin:3px 0">
  <textarea class="in" name="note" placeholder="Nachricht an den Verkäufer (optional)" rows="2" style="width:100%;margin:3px 0"></textarea>
  <h4 style="margin:10px 0 4px">Zahlungsart</h4>
  ${opt('direct','Bestellung an den Verkäufer','Verbindliche Bestellung – Zahlung direkt mit dem Verkäufer vereinbaren.',M.direct)}
  ${opt('card','Kreditkarte','Visa, Mastercard, American Express – über Stripe.',M.card)}
  ${opt('sepa','SEPA-Lastschrift','Lastschrift von deinem Konto – über Stripe.',M.sepa)}${payNote?`<p style="color:#b45309;font-size:13px;margin:4px 0">${esc(tr(payNote))}</p>`:''}${(coConf.stripeFlow==='connect'||coConf.stripeFlow==='legacy')&&(M.card||M.sepa)?`<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:6px 0"><input type="checkbox" name="savepm" value="1"> Zahlungsart speichern (für nächste Käufe)</label>`:''}${coConf.stripeFlow==='connect'&&coConf.stripeMode==='test'&&(M.card||M.sepa)?`<p style="color:#7c3aed;font-size:12px;margin:4px 0">TESTMODUS: Es wird kein echtes Geld bewegt.</p>`:''}
  <div id="coerr" style="color:#b91c1c;font-size:13px;margin:6px 0"></div>
  ${abCamNoticeHtml()}<p style="font-size:12px;line-height:1.45;color:#334155;margin:8px 0">Mit dem Absenden gelten die <a href="/agb" target="_blank" rel="noopener">AGB</a> und die <a href="/datenschutz" target="_blank" rel="noopener">Datenschutzerklärung</a>. Widerruf und Rückgabe: <a href="/widerruf" target="_blank" rel="noopener">Widerrufsbelehrung</a>, <a href="/erstattung" target="_blank" rel="noopener">Erstattungsrichtlinie</a>.</p><button class="btn g" id="cosub" type="submit" style="width:100%">Zahlungspflichtig bestellen</button></form>`:''}`);
  const f=$('#coform');if(!f)return;const first=f.querySelector('input[name=copay]:not([disabled])');if(first)first.checked=true;
  f.onsubmit=async e=>{e.preventDefault();const fd=new FormData(f),pay=fd.get('copay'),er=$('#coerr'),sb=$('#cosub');er.textContent='';if(!pay){er.textContent=tr('Bitte Zahlungsart wählen.');return}
    sb.disabled=true;sb.textContent=tr('Wird gesendet…');
    try{const d=await coApi('order',{method:'POST',body:{pay,items:ok.map(x=>({eid:x.eid,q:cartQty(x)})),name:fd.get('name'),street:fd.get('street'),zip:fd.get('zip'),city:fd.get('city'),phone:fd.get('phone'),note:fd.get('note'),savePm:fd.get('savepm')==='1'}});
      if(d.redirect){localStorage.setItem('mb_co_pending',JSON.stringify({o:d.order.id,eids:ok.map(x=>x.eid)}));location.href=d.redirect;return}
      cart=cart.filter(x=>!x||!x.eid);save();render();coDone(d.orders||[])}
    catch(x){sb.disabled=false;sb.textContent=tr('Zahlungspflichtig bestellen');const d=x.d||{};
      er.textContent=x.status===401?tr('Bitte melde dich an (E-Mail bestätigt), um verbindlich zu bestellen.'):d.problems?tr('Nicht bestellbar:')+' '+d.problems.map(p=>(p.n||p.eid)+' ('+tr({gone:'gelöscht',unavailable:'reserviert/verkauft','no price':'ohne Preis','no seller contact':'ohne Verkäuferkontakt','own listing':'eigenes Inserat',stock:'nicht genug auf Lager',shipping:'Versandangaben ungültig'}[p.reason]||p.reason)+')').join(', '):d.payout?tr('Der Verkäufer hat noch keine Auszahlung eingerichtet – Online-Zahlung nicht möglich. Bitte „Bestellung an den Verkäufer“ wählen.'):d.sellers?tr('Online-Zahlung ist pro Verkäufer möglich – bitte Artikel verschiedener Verkäufer einzeln bestellen oder „Bestellung an den Verkäufer“ wählen.'):d.amount?tr('Der Gesamtbetrag ist zu hoch für eine Bestellung (höchstens 999.999,99 €).'):d.missing?tr('Diese Zahlungsart ist noch nicht freigeschaltet.'):tr('Bestellung fehlgeschlagen – bitte später erneut versuchen.')}}
}
function coDone(orders){coShell(`<h3 style="margin:0 0 10px">Bestellung gesendet ✓</h3>${orders.map(o=>{const sellerOk=o.notifiedSeller||o.notified;const sellerMsg=sellerOk?tr('Der Verkäufer wurde per E-Mail benachrichtigt.'):tr('Bestellung gespeichert, aber die E-Mail an den Verkäufer konnte nicht zugestellt werden.');const buyerMsg=o.notifiedBuyer?tr('Eine Bestätigung wurde an deine E-Mail-Adresse gesendet.'):(o.pay==='direct'?tr('Versand und Zahlung stimmst du direkt mit dem Verkäufer ab.'):'');return `<div class="card" style="margin:6px 0"><b>${esc(o.id)}</b> · ${coEur(o.total)}<br><small>${esc(tr(o.statusText||''))}</small><br><small>${esc(sellerMsg)}</small>${buyerMsg?`<br><small>${esc(buyerMsg)}</small>`:''}</div>`}).join('')}${abCamNoticeHtml()}<button class="btn g" type="button" id="cook">OK</button>`);$('#cook').onclick=coClose;toast(tr('Bestellung gesendet ✓'))}
/* --- STRIPE CONNECT: Auszahlungen für Verkäufer (IBAN nur bei Stripe) --- */
const AB_PAY_T={none:'Noch nicht eingerichtet. Ohne Einrichtung sind deine Artikel nicht online bezahlbar.',pending:'Angaben werden von Stripe geprüft (Verifizierung läuft).',action:'Stripe braucht noch Angaben von dir.',rejected:'Stripe hat die Auszahlung abgelehnt. Bitte Stripe-Nachricht prüfen.',ready:'✅ Aktiv – Online-Zahlungen gehen direkt auf dein Bankkonto.'};
async function abPayGo(ready,b){if(b)b.disabled=true;try{const r=await coApi(ready?'connect-dashboard':'connect-onboard',{method:'POST',body:{}});if(r.url){location.href=r.url;return}}catch(_){toast(tr('Stripe gerade nicht erreichbar – bitte später erneut.'))}if(b)b.disabled=false}
const abPayBtnTxt=d=>d.ready?tr('Bankkonto ändern'):d.state==='none'?tr('Auszahlungen einrichten (Stripe)'):tr('Einrichtung fortsetzen (Stripe)');
function abPayHtml(){return`<div id="abpay" style="margin-top:12px;padding:10px 12px;border:1px solid #dbeafe;border-radius:12px;background:#f8fbff"><b>💶 Auszahlung für Online-Zahlungen</b><div id="abpays" style="font-size:13px;color:#444;margin:4px 0">Status wird geladen…</div><button type="button" class="btn s" id="abpayb" style="display:none;font-size:13px" aria-label="PayPal"></button><div id="abpayn" style="font-size:12px;color:#666;margin-top:6px">Deine IBAN gibst du sicher direkt bei unserem Zahlungspartner Stripe ein – about-buy.com speichert keine Bankdaten. Auszahlung nur auf ein Bankkonto (keine Kreditkarte). Verwalten auch unter Mein Konto → 💶 Mein Geld / Auszahlung.</div></div>`}
async function abPayInit(){const s=$('#abpays'),b=$('#abpayb');if(!s||!b)return;
  if(!curUser){s.textContent=tr('Bitte melde dich an, um Auszahlungen einzurichten.');return}
  let d;try{d=await coApi('connect-status',{method:'POST',body:{}})}catch(_){s.textContent=tr('Status gerade nicht abrufbar.');return}
  if(!d.available){s.textContent=tr('Online-Auszahlungen über Stripe sind bald verfügbar. Bis dahin: Zahlung direkt mit dem Käufer.');return}
  s.textContent=(d.mode==='test'?'[TESTMODUS] ':'')+tr(AB_PAY_T[d.state]||AB_PAY_T.pending);
  b.style.display=d.state==='rejected'?'none':'';b.textContent=abPayBtnTxt(d);b.onclick=()=>abPayGo(d.ready,b)}
async function openPayout(){
  if(!curUser){openAuth('Bitte melde dich an, um Auszahlungen zu verwalten.');return}
  $('#asheet').classList.add('open');const P=$('#apanel'),head='<div class="row" style="justify-content:space-between"><h2 style="margin:0">💶 <span>Mein Geld / Auszahlung</span></h2><button class="btn s" id="ax" aria-label="Schließen">✕</button></div>';
  P.innerHTML=head+'<p class="nfmuted">…</p>';$('#ax').onclick=closeAuth;
  let d;try{d=await coApi('connect-status',{method:'POST',body:{fresh:1,bank:1}})}catch(_){d={available:false}}if(!d||typeof d!=='object')d={available:false};
  const pct=+d.commissionPct||0;
  const feeSched=(Array.isArray(d.commissionSchedule)&&d.commissionSchedule.length)?d.commissionSchedule:[{cats:'Elektronik, Computer & Laptops, Handy & Tablet, Haushaltsgeräte',rate:'6 %'},{cats:'Kleidung / Mode & Accessoires',rate:'bis 15 €: 4 % · 15–20 €: 9 % · über 20 €: 11 %'},{cats:'Computer & Zubehör, Schuhe, Taschen & Geldbörsen, Bücher & Medien',rate:'11 %'},{cats:'Schmuck & Uhren',rate:'15 %'},{cats:'Haushaltsprodukte (Kategorie Haushalt)',rate:'bis 20 €: 7 % · über 20 €: 13 %'},{cats:'Alles andere (Sport, Möbel & Wohnen, …)',rate:'13 %'}];
  const how=`<div style="background:#f0fdf4;border-radius:12px;padding:10px 12px;margin:12px 0;font-size:14px"><b>So funktioniert's:</b><br>🛒 ${esc(tr('Kunde zahlt online mit'))} 💳 ${esc(tr('Kreditkarte oder SEPA-Lastschrift'))} → Stripe → 🏦 ${esc(tr('Geld geht direkt an dein Bankkonto'))}, ${esc(tr('abzüglich Provision'))} (${esc(tr('nach Kategorie, mind. 0,30 € je Artikel'))}).<br><small style="color:#555">${esc(tr('Kunden können mit Kreditkarte oder SEPA-Lastschrift zahlen. Die Auszahlung an dich geht immer aufs Bankkonto (IBAN) – das gibst du nur bei Stripe ein, about-buy.com speichert keine Bankdaten.'))}</small>
  <table style="width:100%;margin-top:8px;font-size:13px;border-collapse:collapse">${feeSched.map(r=>`<tr><td style="padding:4px 6px;border-bottom:1px solid #d1fae5">${esc(tr(r.cats))}</td><td style="padding:4px 6px;border-bottom:1px solid #d1fae5;white-space:nowrap">${esc(tr(r.rate))}</td></tr>`).join('')}</table></div>`;
  if(!d.available){P.innerHTML=head+how+`<div class="card" style="padding:10px 12px;border:1px solid #e5e7eb;border-radius:12px"><div><b>${esc(tr('Status'))}:</b> <span id="abpst" style="color:#b45309;font-weight:700">${esc(tr('Noch nicht aktiv – Online-Auszahlung wird gerade eingerichtet'))}</span></div><div style="font-size:13px;color:#444;margin-top:4px">${esc(tr('Bis dahin: Zahlung direkt mit dem Käufer vereinbaren.'))}</div></div><div class="row" style="margin-top:12px"><button class="btn gem" id="abpgo" type="button" disabled style="opacity:.5;cursor:not-allowed">${esc(tr('Auszahlungen einrichten (Stripe)'))}</button></div>`;$('#ax').onclick=closeAuth;return}
  const lab={none:'Nicht eingerichtet',pending:'Verifizierung läuft',action:'Angaben fehlen',rejected:'Abgelehnt',ready:'Aktiv'}[d.state]||'Verifizierung läuft',col={ready:'#15803d',rejected:'#b91c1c',none:'#b45309'}[d.state]||'#1d4ed8';
  const bank=d.bank&&d.bank.last4?`<div style="margin-top:6px">🏦 ${esc(d.bank.bankName||tr('Bankkonto'))} •••• ${esc(d.bank.last4)}</div>`:'';
  P.innerHTML=head+how+`<div class="card" style="padding:10px 12px;border:1px solid #e5e7eb;border-radius:12px">${d.mode==='test'?'<div style="color:#7c3aed;font-size:12px">TESTMODUS – kein echtes Geld</div>':''}<div><b>${esc(tr('Status'))}:</b> <span id="abpst" style="color:${col};font-weight:700">${esc(tr(lab))}</span></div><div style="font-size:13px;color:#444;margin-top:4px">${esc(tr(AB_PAY_T[d.state]||AB_PAY_T.pending))}</div>${bank}</div>${d.state==='rejected'?'':`<div class="row" style="margin-top:12px"><button class="btn gem" id="abpgo" type="button">${esc(abPayBtnTxt(d))}</button></div>`}`;
  $('#ax').onclick=closeAuth;const g=$('#abpgo');if(g)g.onclick=()=>abPayGo(d.ready,g)}
setTimeout(async()=>{try{const u=new URL(location.href),k=u.searchParams.get('connect');if(k!=='return'&&k!=='refresh')return;u.searchParams.delete('connect');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);
  if(!curUser){toast(tr('Bitte anmelden, um die Auszahlung fertig einzurichten.'));return}
  if(k==='refresh'){const r=await coApi('connect-onboard',{method:'POST',body:{}});if(r.url){location.href=r.url;return}}
  openPayout()}catch(_){toast(tr('Auszahlungsstatus gerade nicht abrufbar.'))}},0);
/* --- PROFILFOTO + GESPEICHERTE ZAHLUNGSARTEN --- */
function abAvV(uid){try{return curUser&&curUser.uid===uid?(localStorage.getItem('ab_av_v')||'0'):''}catch(_){return''}}
function abAvErr(el,fb){try{el.replaceWith(document.createTextNode(fb?'👤':''))}catch(_){}}
function abAvImg(uid,px,fb){if(!uid)return fb?'👤':'';const v=abAvV(uid);return`<img class="abav" ${abAttr('src','/api/avatar/'+encodeURIComponent(uid)+(v?'?v='+encodeURIComponent(v):''))} alt="" width="${px}" height="${px}" loading="lazy" style="width:${px}px;height:${px}px;border-radius:50%;object-fit:cover;vertical-align:middle" onerror="abAvErr(this,${fb?1:0})">`}
function abStripLegacyRecat(){try{document.querySelectorAll('#apanel button,#apanel a,#asheet button').forEach(b=>{if(b&&b.id==='arecat')return;const t=(b.textContent||'');if(/KI-Kategorien nachziehen|Backfill fehlgeschlagen|\/api\/ai\/recategorize/i.test(t)||/nachziehen\s*\(Admin\)/i.test(t)){const row=b.closest('.row');(row||b).remove()}})}catch(_){}}
function abEnsureRecatBtn(){abStripLegacyRecat();try{const rc=document.getElementById('arecat');if(rc){const row=rc.closest('.row');(row&&row.children.length===1?row:rc).remove()}}catch(_){}return null}
function abAcctExtras(){const a=$('#apaym'),b=$('#aphoto'),r=$('#arabatt'),d=$('#aaddr');if(a)a.onclick=()=>openPm();if(b)b.onclick=()=>openPhoto();if(r)r.onclick=()=>openRabattManage();if(d)d.onclick=()=>openAddrManage();abEnsureRecatBtn()}
function abSheet(title){$('#asheet').classList.add('open');const P=$('#apanel'),head=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${title}</h2><button class="btn s" id="ax" aria-label="Schließen">✕</button></div>`;return{P,head}}
const AB_BRAND={visa:'Visa',mastercard:'Mastercard',amex:'American Express',discover:'Discover',diners:'Diners',jcb:'JCB',unionpay:'UnionPay',cartes_bancaires:'Cartes Bancaires'};
async function openPm(){
  if(!curUser){openAuth('Bitte melde dich an, um Zahlungsarten zu verwalten.');return}
  const {P,head}=abSheet('💳 <span>Meine Zahlungsarten</span>');P.innerHTML=head+'<p class="nfmuted">…</p>';$('#ax').onclick=closeAuth;
  let d;try{d=await coApi('pm-list',{method:'POST',body:{}})}catch(_){d={available:false}}if(!d||typeof d!=='object')d={available:false};
  const info=`<div style="background:#eff6ff;border-radius:12px;padding:10px 12px;margin:12px 0;font-size:14px">${esc(tr('Speichere Kreditkarte oder SEPA-Lastschrift für schnelleres Bezahlen.'))}<br><small style="color:#555">${esc(tr('Die Daten gibst du nur bei Stripe ein – about-buy.com speichert keine Karten- oder Kontodaten.'))}</small></div>`;
  if(!d.available){P.innerHTML=head+info+`<div class="card" style="padding:10px 12px;border:1px solid #e5e7eb;border-radius:12px"><b>${esc(tr('Status'))}:</b> <span id="pmst" style="color:#b45309;font-weight:700">${esc(tr('Noch nicht aktiv – wird gerade eingerichtet'))}</span></div><div class="row" style="margin-top:12px"><button class="btn gem" id="pmadd" type="button" disabled style="opacity:.5;cursor:not-allowed">${esc(tr('Zahlungsart hinzufügen'))}</button></div>`;$('#ax').onclick=closeAuth;return}
  const L=(d.methods||[]).map(m=>`<div class="card" style="padding:8px 12px;border:1px solid #e5e7eb;border-radius:12px;margin:6px 0;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${m.type==='card'?'💳 '+esc(AB_BRAND[m.brand]||m.brand||tr('Karte'))+' •••• '+esc(m.last4)+' <small style="color:#666">'+esc(tr('gültig bis'))+' '+esc(m.exp)+'</small>':'🏦 SEPA '+esc(m.bank||'')+' •••• '+esc(m.last4)}${m.default?' <span class="badge own">'+esc(tr('Standard'))+'</span>':''}</span><span class="row">${m.default?'':`<button class="btn s" type="button" data-pmdef="${esc(m.id)}">${esc(tr('Als Standard'))}</button>`}<button class="btn s r" type="button" data-pmdel="${esc(m.id)}">${esc(tr('Entfernen'))}</button></span></div>`).join('');
  P.innerHTML=head+info+(d.mode==='test'?'<div style="color:#7c3aed;font-size:12px">TESTMODUS – kein echtes Geld</div>':'')+(L||`<p class="nfmuted">${esc(tr('Noch keine Zahlungsart gespeichert.'))}</p>`)+`<div class="row" style="margin-top:12px"><button class="btn gem" id="pmadd" type="button">${esc(tr('Zahlungsart hinzufügen'))}</button></div>`;
  $('#ax').onclick=closeAuth;
  const add=$('#pmadd');add.onclick=async()=>{add.disabled=true;try{const r=await coApi('pm-add',{method:'POST',body:{}});if(r.url){location.href=r.url;return}}catch(_){toast(tr('Stripe gerade nicht erreichbar – bitte später erneut.'))}add.disabled=false};
  P.querySelectorAll('[data-pmdel],[data-pmdef]').forEach(x=>x.onclick=async()=>{const del=!!x.dataset.pmdel,id=x.dataset.pmdel||x.dataset.pmdef;if(del&&!confirm(tr('Zahlungsart entfernen?')))return;x.disabled=true;try{await coApi(del?'pm-remove':'pm-default',{method:'POST',body:{id}});toast(del?tr('Zahlungsart entfernt'):tr('Standard gesetzt'))}catch(_){toast(tr('Aktion fehlgeschlagen'))}openPm()})}
async function abPhotoSquare(file){if(!file||!/^image\//.test(file.type||''))throw new Error('type');if(file.size>10*1024*1024)throw new Error('size');
  const url=URL.createObjectURL(file);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('decode'));i.src=url});
  const s=Math.min(im.naturalWidth,im.naturalHeight),o=512,c=document.createElement('canvas');c.width=o;c.height=o;c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,o,o);
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('decode')),'image/jpeg',.9))}finally{URL.revokeObjectURL(url)}}
async function abPhotoUpload(file,msg){const tok=await getValidToken();if(!tok||!curUser)throw new Error('auth');const blob=await abPhotoSquare(file);
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>'abcdefghijkmnopqrstuvwxyz23456789'[b%33]).join(''),base='/api/media/'+encodeURIComponent(curUser.uid)+'/'+id,H={Authorization:'Bearer '+tok};
  if(msg)msg.textContent=tr('Wird hochgeladen…');
  let r=await fetch(base+'/0',{method:'PUT',headers:H,body:blob});if(!r.ok)throw new Error('upload');
  r=await fetch(base+'/done',{method:'POST',headers:Object.assign({'Content-Type':'application/json'},H),body:JSON.stringify({type:'image/jpeg',size:blob.size,name:'profilfoto.jpg'})});if(!r.ok)throw new Error('upload');
  r=await fetch('/api/profile/photo',{method:'POST',headers:Object.assign({'Content-Type':'application/json'},H),body:JSON.stringify({id})});if(!r.ok)throw new Error('upload');
  try{localStorage.setItem('ab_av_v',String(Date.now()))}catch(_){}}
function openPhoto(){
  if(!curUser){openAuth('Bitte melde dich an, um ein Profilfoto hochzuladen.');return}
  const {P,head}=abSheet('📷 <span>Profilfoto</span>');
  P.innerHTML=head+`<div style="text-align:center;margin:12px 0" id="phprev">${abAvImg(curUser.uid,120,true)}</div><div id="phdrop" style="border:2px dashed #93c5fd;border-radius:12px;padding:16px;text-align:center;margin:10px 0;color:#1e40af">${esc(tr('Foto hierher ziehen und ablegen'))}</div><div class="row"><button class="btn" id="phpick" type="button">🖼️ ${esc(tr('Foto wählen'))}</button><button class="btn" id="phcam" type="button">📷 ${esc(tr('Kamera'))}</button><button class="btn r" id="phdel" type="button">🗑️ ${esc(tr('Foto entfernen'))}</button></div><input type="file" id="phfile" accept="image/*" hidden><input type="file" id="phcamf" accept="image/*" capture="user" hidden><div id="phmsg" style="font-size:13px;color:#666;margin-top:6px"></div><small style="color:#666">${esc(tr('Nur Bilder, max. 10 MB. Das Foto wird quadratisch zugeschnitten.'))}</small>`;
  $('#ax').onclick=closeAuth;const msg=$('#phmsg');
  const go=async f=>{if(!f)return;try{await abPhotoUpload(f,msg);msg.textContent='';toast(tr('Profilfoto gespeichert ✓'));openPhoto();try{renderAuthBar()}catch(_){}try{render()}catch(_){}}catch(e){const k=String(e&&e.message);msg.style.color='#b91c1c';msg.textContent=tr(k==='type'?'Bitte ein Bild wählen.':k==='size'?'Das Bild ist größer als 10 MB.':k==='decode'?'Bild konnte nicht gelesen werden – bitte JPG oder PNG wählen.':k==='auth'?'Bitte erneut anmelden.':'Upload fehlgeschlagen – bitte später erneut.')}};
  const fi=$('#phfile'),fc=$('#phcamf');$('#phpick').onclick=()=>fi.click();$('#phcam').onclick=()=>fc.click();fi.onchange=()=>go(fi.files[0]);fc.onchange=()=>go(fc.files[0]);
  const dz=$('#phdrop');dz.ondragover=e=>{e.preventDefault();dz.style.background='#eff6ff'};dz.ondragleave=()=>{dz.style.background=''};dz.ondrop=e=>{e.preventDefault();dz.style.background='';go(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])};
  $('#phdel').onclick=async()=>{const tok=await getValidToken();if(!tok)return;try{const r=await fetch('/api/profile/photo',{method:'DELETE',headers:{Authorization:'Bearer '+tok}});if(!r.ok)throw 0;try{localStorage.setItem('ab_av_v',String(Date.now()))}catch(_){}toast(tr('Profilfoto entfernt'));openPhoto();try{render()}catch(_){}}catch(_){msg.textContent=tr('Entfernen fehlgeschlagen.')}}}
setTimeout(()=>{try{const u=new URL(location.href),k=u.searchParams.get('pm');if(k!=='added'&&k!=='cancel')return;u.searchParams.delete('pm');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);if(k==='added')toast(tr('Zahlungsart gespeichert ✓'));if(curUser)openPm()}catch(_){}},0);
function abPayBtnShow(){const b=$('#apayout');if(!b)return;b.style.display='';b.onclick=()=>openPayout()}
setTimeout(async()=>{try{const u=new URL(location.href),k=u.searchParams.get('checkout');if(!k)return;const oid=u.searchParams.get('o');u.searchParams.delete('checkout');u.searchParams.delete('o');u.searchParams.delete('sid');u.searchParams.delete('token');u.searchParams.delete('PayerID');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);
  if(k==='cancel'){toast(tr('Zahlung abgebrochen'));return}
  const d=await coApi('confirm',{method:'POST',body:{o:oid}});const pend=JSON.parse(localStorage.getItem('mb_co_pending')||'null');
  if(d.ok){if(pend&&pend.o===oid){cart=cart.filter(x=>!x||!pend.eids.includes(x.eid));save();render()}localStorage.removeItem('mb_co_pending');coDone([d.order])}else toast(tr('Zahlung noch nicht bestätigt'))}catch(_){toast(tr('Zahlung noch nicht bestätigt'))}},0);

/* --- GOOGLE CLOUD AUTH & FIRESTORE ENGINE --- */
let curUser=null,cloudEntries=[],cloudLoading=false,pendingDraft=null,authMode='login';
/* Option "Beim Schliessen der Seite abmelden": Standard ist aus (Anmeldung bleibt, gilt fuer alle Tabs). Ist sie an, wird beim Oeffnen in einem neuen Tab abgemeldet, wenn kein anderer Tab der Seite mehr offen ist. Neuladen im selben Tab meldet nicht ab. */
function abForgetOn(){try{return localStorage.getItem('ab_forget')==='1'}catch(_){return false}}
function abForgetSet(on){try{if(on)localStorage.setItem('ab_forget','1');else localStorage.removeItem('ab_forget')}catch(_){}}
let abTabNew=false;try{abTabNew=sessionStorage.getItem('ab_tab')!=='1';sessionStorage.setItem('ab_tab','1')}catch(_){}
let abTabPong=false,abTabBC=null;
try{abTabBC=new BroadcastChannel('ab_tabs');abTabBC.onmessage=e=>{try{if(e.data==='ping')abTabBC.postMessage('pong');else if(e.data==='pong')abTabPong=true}catch(_){}};if(abTabNew)abTabBC.postMessage('ping')}catch(_){abTabBC=null}
document.addEventListener('change',e=>{try{const t=e.target;if(t&&t.matches&&t.matches('[data-abforget]')){abForgetSet(t.checked);document.querySelectorAll('[data-abforget]').forEach(x=>{x.checked=t.checked})}}catch(_){}});
try{curUser=JSON.parse(localStorage.getItem('mb_auth')||'null')}catch(_){curUser=null}
/* Gefaellt mir / Gefaellt mir nicht / Favoriten gehoeren zum Konto: beim Abmelden werden sie im Browser geleert (im Konto bleiben sie gespeichert und kommen beim Anmelden zurueck). 'ab_lists_uid' merkt, zu welchem Konto die Listen im Browser gehoeren. */
function abCartReset(){try{cart=[]}catch(_){}try{localStorage.setItem('mb_cart','[]')}catch(_){}try{if(typeof renderTabs==='function'&&document.getElementById('tabs'))renderTabs()}catch(_){}}
function abListsReset(){try{liked=[];disliked=[];merk=[]}catch(_){}try{localStorage.setItem('mb_liked','[]');localStorage.setItem('mb_disliked','[]');localStorage.setItem('mb_merk','[]');localStorage.removeItem('ab_lists_uid')}catch(_){}try{if(typeof abAddrReset==='function')abAddrReset()}catch(_){}abCartReset()}
try{const _lo=localStorage.getItem('ab_lists_uid')||'',_v2=localStorage.getItem('ab_lists_v2')==='1',_c1=localStorage.getItem('ab_cart_v1')==='1';
  if(curUser&&curUser.uid){if(_lo&&_lo!==curUser.uid)abListsReset();localStorage.setItem('ab_lists_uid',curUser.uid)}
  else if(_lo||!_v2)abListsReset(); /* Listen und Korb eines abgemeldeten Kontos bzw. einmalige Bereinigung alter Reste */
  else if(!_c1)abCartReset(); /* einmalig: alter Korb-Rest eines frueher abgemeldeten Kontos */
  localStorage.setItem('ab_lists_v2','1');localStorage.setItem('ab_cart_v1','1')}catch(_){}
if(curUser&&abTabNew&&abForgetOn()){setTimeout(()=>{try{if(abTabPong||!curUser||!abForgetOn())return;saveAuth(null);render();abWlRptSchedule(0)}catch(_){}},abTabBC?450:0)}

/* Netzwerk-Bindung der Anmeldung: Beim Anmelden wird ein Fingerabdruck (Hash) der IP-Adresse im Browser gemerkt. Wird die gespeicherte Anmeldung spaeter beim Laden der Seite aus einem anderen Netzwerk benutzt, wird abgemeldet und das Passwort ist wieder noetig. Die IP selbst wird nirgends gespeichert; IPv6 zaehlt nur bis zum /64-Praefix, weil der Rest sich staendig aendert. */
async function abIpKey(){
  try{
    const r=await fetch('/cdn-cgi/trace',{cache:'no-store'});if(!r.ok)return'';
    const m=/^ip=(.+)$/m.exec(await r.text());if(!m)return'';
    let ip=m[1].trim().toLowerCase(),fam='4';
    if(ip.indexOf(':')>=0){fam='6';let h=ip.split('::');let a=h[0]?h[0].split(':'):[],b=h.length>1&&h[1]?h[1].split(':'):[];if(h.length>1){while(a.length+b.length<8)a.push('0')}ip=a.concat(b).slice(0,4).map(x=>x.replace(/^0+(?=.)/,'')).join(':')+'::/64'}
    if(!(window.crypto&&crypto.subtle))return'';
    const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ab-net:'+ip));
    return fam+':'+Array.from(new Uint8Array(d)).slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('');
  }catch(_){return''}
}
/* Gespeichert wird "uid|4:hash,6:hash": je Adressart (IPv4/IPv6) ein Netz, weil ein Anschluss oft beide hat und der Browser mal die eine, mal die andere nimmt. */
function abIpGet(u){try{const st=localStorage.getItem('ab_auth_net')||'';const i=st.indexOf('|');if(i<0||st.slice(0,i)!==u)return[];return st.slice(i+1).split(',').filter(Boolean)}catch(_){return[]}}
function abIpPut(u,keys){try{localStorage.setItem('ab_auth_net',u+'|'+keys.join(','))}catch(_){}}
async function abIpBind(){try{const u=curUser&&curUser.uid;if(!u)return;const k=await abIpKey();if(k&&curUser&&curUser.uid===u)abIpPut(u,[k])}catch(_){}}
async function abIpCheck(){
  try{
    const u=curUser&&curUser.uid;if(!u)return;
    const k=await abIpKey();if(!k||!curUser||curUser.uid!==u)return; /* IP nicht ermittelbar: nicht abmelden */
    const keys=abIpGet(u),fam=k.slice(0,2);
    if(keys.indexOf(k)>=0)return;
    if(!keys.some(x=>x.slice(0,2)===fam)){keys.push(k);abIpPut(u,keys);return} /* diese Adressart noch nicht bekannt (oder alte Anmeldung ohne Merker): dazulernen */
    const mail=curUser.email||'';
    abLangRepromptMark();saveAuth(null);render();
    const msg=tr("Neues Netzwerk erkannt. Bitte melde dich aus Sicherheitsgründen erneut an.");
    try{toast(msg)}catch(_){}
    try{openAuth(msg);const ef=document.querySelector('#apanel #afm [name=email]');if(ef&&mail)ef.value=mail}catch(_){}
  }catch(_){}
}
function saveAuth(u){
  const _prev=curUser;
  curUser=u;
  if(u){localStorage.setItem('mb_auth',JSON.stringify(u));try{const _lo=localStorage.getItem('ab_lists_uid')||'';if(_lo&&_lo!==u.uid)abListsReset();localStorage.setItem('ab_lists_uid',u.uid)}catch(_){}if(!_prev||_prev.uid!==u.uid){try{abIpBind()}catch(_){}}try{localStorage.removeItem('ab_lang_reprompt')}catch(_){}try{abWlRptCancel()}catch(_){}}
  else{localStorage.removeItem('mb_auth');try{localStorage.removeItem('ab_auth_net')}catch(_){}if(_prev)abListsReset();abLangManualUid='';try{localStorage.removeItem('ab_lang_dirty')}catch(_){}}
  renderAuthBar();
}

async function getValidToken(){
  if(!curUser)return null;
  if(curUser.expiresAt && Date.now() < curUser.expiresAt - 60000)return curUser.idToken;
  if(!curUser.refreshToken)return curUser.idToken;
  try{
    const r=await fetch(TOKEN_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant_type:'refresh_token',refresh_token:curUser.refreshToken})});
    const d=await r.json();
    if(r.ok&&d.id_token){
      curUser.idToken=d.id_token;
      curUser.refreshToken=d.refresh_token||curUser.refreshToken;
      curUser.expiresAt=Date.now()+(parseInt(d.expires_in||3600,10)*1000);
      saveAuth(curUser);
      return curUser.idToken;
    }
  }catch(_){}
  return curUser.idToken;
}

function trAuthErr(m){
  m=String(m||'');
  if(m.includes('EMAIL_EXISTS_OTHER_PW'))return'Diese E-Mail-Adresse ist bereits registriert. Bitte melde dich mit deinem Passwort an oder nutze „Passwort vergessen“.';
  if(m.includes('EMAIL_EXISTS'))return'Diese E-Mail-Adresse ist bereits registriert. Bitte melde dich an.';
  if(m.includes('INVALID_LOGIN_CREDENTIALS')||m.includes('INVALID_PASSWORD')||m.includes('EMAIL_NOT_FOUND'))return'E-Mail-Adresse oder Passwort ist falsch.';
  if(m.includes('WEAK_PASSWORD'))return'Das Passwort muss mindestens 6 Zeichen lang sein.';
  if(m.includes('INVALID_EMAIL'))return'Bitte gib eine gültige E-Mail-Adresse ein.';
  if(m.includes('TOO_MANY_ATTEMPTS_TRY_LATER'))return'Zu viele Anfragen von diesem Gerät. Bitte versuche es in einigen Minuten erneut.';
  if(m.includes('TOO_MANY_ATTEMPTS'))return'Zu viele Versuche. Bitte warte einen kurzen Moment.';
  if(m.includes('OPERATION_NOT_ALLOWED'))return'Diese Anmeldemethode ist derzeit nicht freigeschaltet. Bitte kontaktiere den Support.';
  if(m.includes('QUOTA_EXCEEDED'))return'Das Tageslimit für E-Mails ist erreicht. Bitte versuche es später erneut.';
  if(m.includes('INVALID_ID_TOKEN'))return'Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.';
  return'Fehler bei der Anmeldung ('+m+').';
}

/* --- SPRACHAUSWAHL & WILLKOMMEN (Sprache der Bestätigungs-Mail) --- */
const MAIL_LANGS=[
 ['zh-CN','中文','Chinesisch (Mandarin)','请选择您的语言'],['es','Español','Spanisch','Elija su idioma'],['en','English','Englisch','Choose your language'],
 ['hi','हिन्दी','Hindi','अपनी भाषा चुनें'],['ar','العربية','Arabisch','اختر لغتك'],['bn','বাংলা','Bengalisch','আপনার ভাষা বেছে নিন'],
 ['pt-BR','Português','Portugiesisch','Escolha seu idioma'],['ru','Русский','Russisch','Выберите язык'],['ja','日本語','Japanisch','言語を選択してください'],
 ['pa','ਪੰਜਾਬੀ','Punjabi','ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ'],['mr','मराठी','Marathi','तुमची भाषा निवडा'],['te','తెలుగు','Telugu','మీ భాషను ఎంచుకోండి'],
 ['tr','Türkçe','Türkisch','Dilinizi seçin'],['ko','한국어','Koreanisch','언어를 선택하세요'],['fr','Français','Französisch','Choisissez votre langue'],
 ['de','Deutsch','Deutsch','Wählen Sie Ihre Sprache aus'],['vi','Tiếng Việt','Vietnamesisch','Chọn ngôn ngữ của bạn'],['ta','தமிழ்','Tamil','உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்'],
 ['ur','اردو','Urdu','اپنی زبان منتخب کریں'],['jv','Basa Jawa','Javanisch','Pilih basa panjenengan'],['it','Italiano','Italienisch','Scegli la tua lingua'],
 ['fa','فارسی','Persisch','زبان خود را انتخاب کنید'],['gu','ગુજરાતી','Gujarati','તમારી ભાષા પસંદ કરો']];
const MAIL_NOTE={jv:'Mail auf Indonesisch'};
function browserMailLang(){try{const list=[navigator.language].concat(Array.from(navigator.languages||[]));for(const raw of list){if(!raw)continue;const low=String(raw).replace('_','-');const exact=MAIL_LANGS.find(x=>x[0].toLowerCase()===low.toLowerCase());if(exact)return exact[0];const base=low.split('-')[0].toLowerCase();const hit=MAIL_LANGS.find(x=>x[0].toLowerCase()===base||x[0].toLowerCase().startsWith(base+'-'));if(hit)return hit[0]}}catch(_){}return'de'}
function abLangCookie(){try{const m=document.cookie.match(/(?:^|;\s*)ab_lang=([A-Za-z-]{2,8})/);return m?m[1]:''}catch(_){return''}}
function abLangRaw(){let c='';try{c=localStorage.getItem('ab_mail_lang')||''}catch(_){}if(!c)c=abLangCookie();return c}
function abLangPersist(c){if(!c||!MAIL_LANGS.some(l=>l[0]===c))return;try{localStorage.setItem('ab_mail_lang',c)}catch(_){}try{document.cookie='ab_lang='+c+'; path=/; max-age=31536000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')}catch(_){}}
let abLangManualUid='';
function abLangMarkManual(){try{if(curUser&&curUser.uid){abLangManualUid=curUser.uid;localStorage.setItem('ab_lang_dirty',curUser.uid)}}catch(_){}}
function abLangKeepLocal(){try{return!!(curUser&&curUser.uid&&(abLangManualUid===curUser.uid||localStorage.getItem('ab_lang_dirty')===curUser.uid))}catch(_){return false}}
async function abLangPushAccount(){if(!curUser||!curUser.uid)return false;const uid=curUser.uid;const tok=await getValidToken();if(!tok)return false;const ok=await writeUserPrefs(uid,tok);if(ok){try{if(localStorage.getItem('ab_lang_dirty')===uid)localStorage.removeItem('ab_lang_dirty')}catch(_){}}return ok}
function abLangRepromptMark(){try{localStorage.setItem('ab_lang_reprompt','1')}catch(_){}}
function abLangRepromptShow(){try{if(abWlSuppressed||curUser||abWlPicked()||localStorage.getItem('ab_lang_reprompt')!=='1')return;const w=document.getElementById('wl');if(w&&w.classList.contains('open'))return;showWelcome(refreshLangLine,false)}catch(_){}}
const AB_WL_FIRST_MS=300;
let abWlPickedMem=false;
function abWlPicked(){return abWlPickedMem}
function abWlPickedSet(){abWlPickedMem=true;try{sessionStorage.removeItem('ab_wl_picked')}catch(_){}try{localStorage.removeItem('ab_wl_picked')}catch(_){}}
let abWlRptT=null,abWlPrevFocus=null;
function abWlRptCancel(){if(abWlRptT){clearTimeout(abWlRptT);abWlRptT=null}}
function abWlOpenNow(){const w=document.getElementById('wl');return !!(w&&w.classList.contains('open'))}
function abWlRptSchedule(ms){abWlRptCancel();if(curUser||abWlPicked()||(typeof hasLangChoice==='function'&&hasLangChoice()))return;abWlRptT=setTimeout(abWlRptTick,ms==null?AB_WL_FIRST_MS:ms)}
function abWlRptTick(){abWlRptT=null;try{if(abWlSuppressed||curUser||abWlPicked()||abWlOpenNow()||(typeof hasLangChoice==='function'&&hasLangChoice()))return;if(document.hidden||document.querySelector('#mdesk,#isheet.open')){abWlRptT=setTimeout(abWlRptTick,2000);return}if(document.fullscreenElement){try{document.exitFullscreen()}catch(_){}}abWlPrevFocus=document.activeElement;showWelcome(refreshLangLine,false)}catch(_){if(!abWlOpenNow())abWlRptT=setTimeout(abWlRptTick,2000)}}
function abWlRptRestoreFocus(){const f=abWlPrevFocus;abWlPrevFocus=null;try{if(f&&f!==document.body&&f.isConnected&&f.focus)f.focus({preventScroll:true})}catch(_){}}
/* Passt die Sprachauswahl an das Geraet an: im Handy-Desktop-Modus (Layout viel breiter als der Bildschirm) wird sie hochskaliert, bei wenig Hoehe (Querformat) kompakt. */
function abWlFit(w){try{w=w||document.getElementById('wl');if(!w)return;const f=window.__abFit?window.__abFit():null;const ew=f&&f.ew?f.ew:window.innerWidth,eh=f&&f.eh?f.eh:window.innerHeight,touch=f?f.touch:false;w.classList.toggle('wl-m',ew<800||(touch&&eh<520));w.classList.toggle('wl-short',eh<520)}catch(_){}}
window.addEventListener('abdeskfit',()=>{if(abWlOpenNow())abWlFit()});
window.addEventListener('resize',()=>{if(abWlOpenNow())abWlFit()});
window.addEventListener('orientationchange',()=>{setTimeout(()=>{if(abWlOpenNow())abWlFit()},250)});
/* Gast-Sprachwahl: erscheint sofort beim Oeffnen. Ohne Sprachwahl geschlossen, kommt sie nicht per Zeit wieder, sondern einmal in dem Moment, in dem der Gast bestellen will (In den Korb / Kaufen). */
let abWlOrderWait=false,abWlOrderAsked=false;
function abWlOrderNeed(){try{return !curUser&&!abWlOrderAsked&&!abWlOrderWait&&!abWlOpenNow()}catch(_){return false}}
function abWlOrderGate(fn){abWlOrderAsked=true;abWlOrderWait=true;abWlRptCancel();let done=false;const go=()=>{if(done)return;done=true;abWlOrderWait=false;try{fn()}catch(_){}};window.addEventListener('abwlclose',go,{once:true});try{showWelcome(refreshLangLine,false)}catch(_){go()}}
function abCartNeedLogin(){if(curUser)return false;const msg=tr('Bitte melde dich an, um Artikel in den Warenkorb zu legen.');const e=$('#toast');if(!e){toast(msg,{login:true,ms:5000});return true}clearTimeout(e.t);e.classList.add('abtoast-login');e.style.display='flex';e.setAttribute('role','status');const rtl=typeof RTL_LANGS!=='undefined'&&RTL_LANGS.includes(typeof uiLang==='undefined'?'de':uiLang);e.dir=rtl?'rtl':'ltr';e.replaceChildren();const s=document.createElement('span');s.className='abtoast-login-msg';s.textContent=msg;const b=document.createElement('button');b.type='button';b.className='abtoast-login-btn';b.textContent=tr('Anmelden');b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();try{openAuth()}catch(_){}};e.append(s,b);e.onclick=()=>{try{openAuth()}catch(_){}};e.t=setTimeout(()=>{e.style.display='none';e.classList.remove('abtoast-login');e.replaceChildren();e.onclick=null;e.removeAttribute('dir')},5000);return true}
window.addEventListener('keydown',e=>{try{if(e.key==='Escape'&&abWlOpenNow()){const w=document.getElementById('wl');if(w._wlGate)return;e.stopImmediatePropagation();if(w._wlClose)w._wlClose(false)}}catch(_){}},true);
function abLangGateDone(){try{const w=document.getElementById('wl');if(w&&w._wlGate&&w._wlClose&&w.classList.contains('open')&&hasLangChoice())w._wlClose(false)}catch(_){}try{if(hasLangChoice())document.documentElement.classList.remove('wl-gate')}catch(_){}}
function mailLocale(){const c=abLangRaw();if(c&&MAIL_LANGS.some(l=>l[0]===c))return c;return'de'}
function hasLangChoice(){const c=abLangRaw();return!!(c&&MAIL_LANGS.some(l=>l[0]===c))}
function oobHeaders(){return{'Content-Type':'application/json','X-Firebase-Locale':mailLocale()||'de'}}
function mailLangName(c){const l=MAIL_LANGS.find(x=>x[0]===c);if(!l)return'Deutsch';const n=uiLang==='de'?l[2]:langDisp(c);return l[1]+(l[1]!==n?' ('+n+')':'')}

/* --- I18N: ganze Oberfläche in der gewählten Sprache (Quelle: deutsche Texte) --- */
const I18N=window.I18N={};
const I18N_PENDING={};
const WELCOME_KEYS=["Willkommen bei about-buy.com","Bitte wähle deine Sprache. Darin schicken wir dir z. B. die Bestätigungs-Mail für dein Konto. Du kannst sie später jederzeit über 🌐 ändern.","Weiter mit {0} →","Abbrechen ✕","Impressum","Willkommen – Sprache wählen","Mail auf Indonesisch"];
const WELCOME_DATA={"en":["Welcome to about-buy.com","Please choose your language. We will use it, for example, for your account confirmation email. You can change it anytime via 🌐.","Continue in {0} →","Cancel ✕","Legal notice","Welcome – choose language","Email in Indonesian"],"es":["Bienvenido a about-buy.com","Elige tu idioma. Lo usaremos, por ejemplo, para el correo de confirmación de tu cuenta. Puedes cambiarlo cuando quieras con 🌐.","Continuar en {0} →","Cancelar ✕","Aviso legal","Bienvenida – elegir idioma","Correo en indonesio"],"fr":["Bienvenue sur about-buy.com","Choisissez votre langue. Nous l’utiliserons par exemple pour l’e-mail de confirmation de votre compte. Vous pouvez la changer à tout moment via 🌐.","Continuer en {0} →","Annuler ✕","Mentions légales","Bienvenue – choisir la langue","E-mail en indonésien"],"it":["Benvenuto su about-buy.com","Scegli la tua lingua. La useremo ad esempio per l’e-mail di conferma del tuo account. Puoi cambiarla in qualsiasi momento tramite 🌐.","Continua in {0} →","Annulla ✕","Note legali","Benvenuto – scegli la lingua","E-mail in indonesiano"],"pt":["Bem-vindo ao about-buy.com","Escolha seu idioma. Vamos usá-lo, por exemplo, no e-mail de confirmação da sua conta. Você pode mudá-lo a qualquer momento em 🌐.","Continuar em {0} →","Cancelar ✕","Aviso legal","Boas-vindas – escolher idioma","E-mail em indonésio"],"tr":["about-buy.com’a hoş geldiniz","Lütfen dilinizi seçin. Örneğin hesabınızın onay e-postası bu dilde gönderilir. Dilediğiniz zaman 🌐 ile değiştirebilirsiniz.","{0} ile devam et →","İptal ✕","Künye","Hoş geldiniz – dil seçin","E-posta Endonezce"],"ru":["Добро пожаловать на about-buy.com","Выберите язык. На нём мы, например, отправим письмо с подтверждением аккаунта. Изменить язык можно в любое время через 🌐.","Продолжить: {0} →","Отмена ✕","Выходные данные","Добро пожаловать – выбор языка","Письмо на индонезийском"],"zh":["欢迎来到 about-buy.com","请选择你的语言。例如，你的账户确认邮件将使用该语言。你可以随时通过 🌐 更改。","使用{0}继续 →","取消 ✕","法律声明","欢迎 – 选择语言","邮件为印尼语"],"ja":["about-buy.com へようこそ","言語を選択してください。アカウントの確認メールなどはこの言語で送信されます。🌐 からいつでも変更できます。","{0}で続ける →","キャンセル ✕","運営者情報","ようこそ – 言語を選択","メールはインドネシア語"],"ko":["about-buy.com에 오신 것을 환영합니다","언어를 선택하세요. 예를 들어 계정 인증 메일이 이 언어로 발송됩니다. 언제든지 🌐에서 변경할 수 있습니다.","{0}(으)로 계속 →","취소 ✕","법적 고지","환영합니다 – 언어 선택","메일은 인도네시아어"],"ar":["مرحبًا بك في about-buy.com","اختر لغتك. سنستخدمها مثلًا في رسالة تأكيد حسابك. يمكنك تغييرها في أي وقت عبر 🌐.","تابع بـ{0} ←","إلغاء ✕","بيانات النشر","مرحبًا – اختر اللغة","الرسالة بالإندونيسية"],"fa":["به about-buy.com خوش آمدید","لطفاً زبان خود را انتخاب کنید. مثلاً ایمیل تأیید حساب شما به این زبان ارسال می‌شود. هر زمان می‌توانید آن را با 🌐 تغییر دهید.","ادامه با {0} ←","لغو ✕","اطلاعات حقوقی","خوش آمدید – انتخاب زبان","ایمیل به اندونزیایی"],"ur":["about-buy.com میں خوش آمدید","براہ کرم اپنی زبان منتخب کریں۔ مثلاً آپ کے اکاؤنٹ کی تصدیقی ای میل اسی زبان میں بھیجی جائے گی۔ آپ اسے کسی بھی وقت 🌐 سے بدل سکتے ہیں۔","{0} کے ساتھ جاری رکھیں ←","منسوخ ✕","قانونی معلومات","خوش آمدید – زبان منتخب کریں","ای میل انڈونیشیائی میں"],"hi":["about-buy.com पर स्वागत है","कृपया अपनी भाषा चुनें। जैसे, आपके खाते का पुष्टि ईमेल इसी भाषा में भेजा जाएगा। आप इसे कभी भी 🌐 से बदल सकते हैं।","{0} में जारी रखें →","रद्द करें ✕","कानूनी सूचना","स्वागत – भाषा चुनें","ईमेल इंडोनेशियाई में"],"bn":["about-buy.com-এ স্বাগতম","আপনার ভাষা বেছে নিন। যেমন, আপনার অ্যাকাউন্টের নিশ্চিতকরণ ইমেল এই ভাষায় পাঠানো হবে। আপনি পরে যেকোনো সময় 🌐 দিয়ে এটি পরিবর্তন করতে পারবেন।","{0} দিয়ে চালিয়ে যান →","বাতিল ✕","আইনি বিজ্ঞপ্তি","স্বাগতম – ভাষা বেছে নিন","ইমেল ইন্দোনেশীয় ভাষায়"],"pa":["about-buy.com ’ਤੇ ਜੀ ਆਇਆਂ ਨੂੰ","ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ। ਜਿਵੇਂ, ਤੁਹਾਡੇ ਖਾਤੇ ਦੀ ਪੁਸ਼ਟੀ ਈਮੇਲ ਇਸੇ ਭਾਸ਼ਾ ਵਿੱਚ ਭੇਜੀ ਜਾਵੇਗੀ। ਤੁਸੀਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ 🌐 ਰਾਹੀਂ ਬਦਲ ਸਕਦੇ ਹੋ।","{0} ਨਾਲ ਜਾਰੀ ਰੱਖੋ →","ਰੱਦ ਕਰੋ ✕","ਕਾਨੂੰਨੀ ਨੋਟਿਸ","ਜੀ ਆਇਆਂ ਨੂੰ – ਭਾਸ਼ਾ ਚੁਣੋ","ਈਮੇਲ ਇੰਡੋਨੇਸ਼ੀਆਈ ਵਿੱਚ"],"mr":["about-buy.com वर स्वागत आहे","कृपया तुमची भाषा निवडा. उदा. तुमच्या खात्याचा पुष्टीकरण ईमेल याच भाषेत पाठवला जाईल. तुम्ही ती कधीही 🌐 द्वारे बदलू शकता.","{0} मध्ये पुढे चला →","रद्द करा ✕","कायदेशीर सूचना","स्वागत – भाषा निवडा","ईमेल इंडोनेशियन भाषेत"],"te":["about-buy.comకు స్వాగతం","దయచేసి మీ భాషను ఎంచుకోండి. ఉదా. మీ ఖాతా నిర్ధారణ ఇమెయిల్ ఈ భాషలో పంపబడుతుంది. మీరు దీన్ని ఎప్పుడైనా 🌐 ద్వారా మార్చవచ్చు.","{0}తో కొనసాగండి →","రద్దు ✕","చట్టపరమైన నోటీసు","స్వాగతం – భాష ఎంచుకోండి","ఇమెయిల్ ఇండోనేషియన్‌లో"],"ta":["about-buy.com க்கு வரவேற்கிறோம்","உங்கள் மொழியைத் தேர்ந்தெடுக்கவும். எ.கா. உங்கள் கணக்கின் உறுதிப்படுத்தல் மின்னஞ்சல் இந்த மொழியில் அனுப்பப்படும். எப்போது வேண்டுமானாலும் 🌐 மூலம் மாற்றலாம்.","{0} உடன் தொடரவும் →","ரத்து ✕","சட்ட அறிவிப்பு","வரவேற்பு – மொழியைத் தேர்ந்தெடுக்கவும்","மின்னஞ்சல் இந்தோனேசிய மொழியில்"],"vi":["Chào mừng đến với about-buy.com","Vui lòng chọn ngôn ngữ. Ví dụ, email xác nhận tài khoản sẽ được gửi bằng ngôn ngữ này. Bạn có thể đổi bất cứ lúc nào qua 🌐.","Tiếp tục với {0} →","Hủy ✕","Thông tin pháp lý","Chào mừng – chọn ngôn ngữ","Email bằng tiếng Indonesia"],"jv":["Sugeng rawuh ing about-buy.com","Mangga pilih basamu. Upamané, email konfirmasi akunmu bakal dikirim nganggo basa iki. Kowé bisa ngganti kapan waé liwat 🌐.","Terusaké nganggo {0} →","Batal ✕","Katrangan legal","Sugeng rawuh – pilih basa","Email nganggo basa Indonesia"],"gu":["about-buy.com પર સ્વાગત છે","કૃપા કરીને તમારી ભાષા પસંદ કરો. દા.ત. તમારા એકાઉન્ટનો પુષ્ટિ ઈમેલ આ ભાષામાં મોકલાશે. તમે તેને ગમે ત્યારે 🌐 થી બદલી શકો છો.","{0} માં આગળ વધો →","રદ કરો ✕","કાનૂની સૂચના","સ્વાગત – ભાષા પસંદ કરો","ઈમેલ ઇન્ડોનેશિયનમાં"]};
const WELCOME_I18N={};
for(const _wl in WELCOME_DATA){const _m={};WELCOME_KEYS.forEach((_k,_i)=>{if(WELCOME_DATA[_wl][_i])_m[_k]=WELCOME_DATA[_wl][_i]});WELCOME_I18N[_wl]=_m;}
const RTL_LANGS=['ar','ur','fa'];
(function(){

  function pwtSet(inp,b,show){inp.type=show?'text':'password';b.textContent=show?'🐵':'🙈';b.setAttribute('aria-pressed',show?'true':'false');const l=show?'Passwort verbergen':'Passwort anzeigen';b.setAttribute('aria-label',l);b.setAttribute('title',l)}
  function pwtAdd(inp){
    if(!inp||inp.dataset.pwt||!inp.parentNode)return;inp.dataset.pwt='1';
    const w=document.createElement('span');w.className='pwt-wrap';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
    const b=document.createElement('button');b.type='button';b.className='pwt-btn';w.appendChild(b);pwtSet(inp,b,false);
    b.addEventListener('mousedown',e=>e.preventDefault());
    b.addEventListener('click',e=>{e.preventDefault();const p=inp.selectionStart,q=inp.selectionEnd;pwtSet(inp,b,inp.type==='password');try{if(document.activeElement===inp&&p!=null)inp.setSelectionRange(p,q)}catch(_){}});
    if(inp.form)inp.form.addEventListener('submit',()=>pwtSet(inp,b,false),true);
  }
  function pwtScan(n){if(!n||n.nodeType!==1)return;if(n.matches('input[type="password"]'))pwtAdd(n);n.querySelectorAll&&n.querySelectorAll('input[type="password"]').forEach(pwtAdd)}
  pwtScan(document.documentElement);
  new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(pwtScan)}).observe(document.documentElement,{childList:true,subtree:true});
})();
let uiLang='de',uiDict=null,uiPats=[];
const dictCode=c=>({'zh-CN':'zh','pt-BR':'pt'}[c]||c);
function uiLoc(){return uiLang==='de'?'de-DE':uiLang}
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function buildPats(d){const p=[];for(const k in d)if(k.includes('{0}')){const parts=k.split(/\{(\d)\}/);let re='^',idx=[];for(let i=0;i<parts.length;i++){if(i%2)idx.push(+parts[i]),re+='([\\s\\S]+?)';else re+=reEsc(parts[i])}p.push([new RegExp(re+'$'),k,idx])}p.sort((a,b)=>b[1].length-a[1].length);return p}
function trCore(s,depth){
  if(!uiDict||!s)return null;
  if(s in uiDict)return uiDict[s];
  if(depth>3)return null;
  for(const[re,k,idx]of uiPats){const m=s.match(re);if(m){let out=uiDict[k];idx.forEach((n,j)=>{const g=m[j+1];out=out.split('{'+n+'}').join(tr(g,depth+1))});return out}}
  return null;
}
function tr(s,depth){
  depth=depth||0;if(!uiDict||s==null)return s;s=String(s);
  const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),lead=m[1],core=m[2],trail=m[3];if(!core)return s;
  let r=trCore(core,depth);if(r!=null){let ld=lead;if(/^[.,!?;:)）。、]/.test(r))ld='';else if(!ld&&/^[,.]/.test(core)&&/^[\p{L}\p{M}’]/u.test(r)&&!['zh','ja','ko'].includes(uiLang))ld=' ';return ld+r+trail}
  if(core.endsWith(':')){r=trCore(core.slice(0,-1).trim(),depth);if(r!=null)return lead+r+':'+trail}
  let pre='',body=core,suf='';
  const pm=body.match(/^[^\p{L}\p{N}„“"‘(+]+/u);if(pm){pre=pm[0];body=body.slice(pre.length)}
  const sm=body.match(/(\s*\(\d+\)|\s*[:›→✓✕…]+|\s+\d+)$/u);if(sm){suf=sm[0];body=body.slice(0,-suf.length)}
  if((pre||suf)&&body){r=trCore(body,depth);if(r==null&&body.endsWith(':')){const r2=trCore(body.slice(0,-1).trim(),depth);if(r2!=null)r=r2+':'}if(r!=null)return lead+pre+r+suf+trail}
  return s;
}
const trState=new WeakMap();
const I18N_ATTRS=['placeholder','title','aria-label'];
function trSkip(el){return !el||el.closest('script,style,textarea,[data-noi18n],[contenteditable=""],[contenteditable=true]')}
function trText(n){
  const p=n.parentElement;if(trSkip(p))return;
  let st=trState.get(n);const cur=n.nodeValue;
  if(!st||cur!==st.out)st={src:cur};
  const out=uiDict?tr(st.src):st.src;st.out=out;trState.set(n,st);
  if(cur!==out)n.nodeValue=out;
}
function trEl(el){
  if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',el.textContent);
  if(trSkip(el))return;
  for(const a of I18N_ATTRS){if(!el.hasAttribute(a))continue;const cur=el.getAttribute(a),ka='data-i18n-'+a,ko=ka+'-o';
    let src=el.getAttribute(ka);if(src==null||cur!==el.getAttribute(ko))src=cur;
    const out=uiDict?tr(src):src;el.setAttribute(ka,src);el.setAttribute(ko,out);if(cur!==out)el.setAttribute(a,out)}
}
function trTree(root){
  if(!root)return;
  if(root.nodeType===3){trText(root);return}
  if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
  if(root.nodeType===1)trEl(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){if(n.nodeType===3)trText(n);else trEl(n)}
}
let trObs=null;
const MAIL_EN={'zh-CN':'Chinese (Mandarin)','es':'Spanish','en':'English','hi':'Hindi','ar':'Arabic','bn':'Bengali','pt-BR':'Portuguese','ru':'Russian','ja':'Japanese','pa':'Punjabi','mr':'Marathi','te':'Telugu','tr':'Turkish','ko':'Korean','fr':'French','de':'German','vi':'Vietnamese','ta':'Tamil','ur':'Urdu','jv':'Javanese','it':'Italian','fa':'Persian','gu':'Gujarati'};
function langNameLooksLikeCode(t,c){const s=String(t||'').trim();if(!s)return true;const code=c==='zh-CN'?'zh':String(c||'');const low=s.toLowerCase();return low===String(c).toLowerCase()||low===code.toLowerCase()||(s.length<=3&&/^[A-Za-z]{2,3}$/.test(s))}
function langDisp(c,inLang){const L=MAIL_LANGS.find(x=>x[0]===c);const en=(MAIL_EN[c]||(L?L[1]:c));const loc=inLang||(typeof uiLoc==='function'?uiLoc():'en');try{const t=new Intl.DisplayNames([loc],{type:'language'}).of(c==='zh-CN'?'zh':c);if(t&&!langNameLooksLikeCode(t,c))return t}catch(_){}if(String(loc).toLowerCase().startsWith('de')&&L)return L[2];return en}
function trWelcomeTiles(){document.querySelectorAll('#wl [data-lc] small').forEach(s=>{const c=s.parentElement.dataset.lc;const L=MAIL_LANGS.find(x=>x[0]===c);let t=uiLang==='de'&&L?L[2]:langDisp(c==='zh-CN'?'zh':c);t=t.charAt(0).toLocaleUpperCase(uiLoc())+t.slice(1);if(MAIL_NOTE[c])t+=' · '+tr(MAIL_NOTE[c]);s.textContent=t})}
let _abLangSeq=0;
function _abLoadLocale(dc){
  if(!dc||dc==='de')return Promise.resolve(null);
  if(I18N[dc])return Promise.resolve(I18N[dc]);
  if(I18N_PENDING[dc])return I18N_PENDING[dc];
  const pre=window.__AB_I18N_PRELOAD;
  if(pre&&pre.dc===dc&&pre.promise){
    const p=pre.promise.then(d=>{
      if(d&&typeof d==='object')I18N[dc]=d;
      delete I18N_PENDING[dc];
      return I18N[dc]||null;
    },()=>{delete I18N_PENDING[dc];return null});
    I18N_PENDING[dc]=p;
    return p;
  }
  const mf=window.__AB_I18N_MANIFEST||{};
  const url=mf[dc];
  if(!url)return Promise.resolve(null);
  const ctrl=typeof AbortController==='function'?new AbortController():null;
  const tid=ctrl?setTimeout(()=>{try{ctrl.abort()}catch(_){}},2400):null;
  const p=fetch(url,{credentials:'same-origin',signal:ctrl?ctrl.signal:undefined})
    .then(r=>r.ok?r.json():null)
    .then(d=>{if(tid)clearTimeout(tid);if(d&&typeof d==='object')I18N[dc]=d;delete I18N_PENDING[dc];return I18N[dc]||null})
    .catch(()=>{if(tid)clearTimeout(tid);delete I18N_PENDING[dc];return null});
  I18N_PENDING[dc]=p;
  return p;
}
function _abCommitLang(rawCode,dc){
  uiLang=(dc&&dc!=='de'&&I18N[dc])?dc:'de';
  uiDict=uiLang==='de'?null:I18N[uiLang];uiPats=uiDict?buildPats(uiDict):[];
  const h=document.documentElement;h.lang=uiLang==='de'?'de':(rawCode||'de');h.dir=RTL_LANGS.includes(uiLang)?'rtl':'ltr';
  document.title=tr('Shop & Marktplatz')+' – about-buy.com';
  h.style.setProperty('--droptxt',JSON.stringify(tr('Bild oder Video hier ablegen')));h.style.setProperty('--abseen-label',JSON.stringify(tr('Angesehen')));
  trTree(document.body);trWelcomeTiles();refreshLangLine&&refreshLangLine();
  if(!trObs){trObs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trEl(m.target);else m.addedNodes.forEach(trTree)}});
    trObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTRS})}
  h.classList.remove('i18n-wait');
  return uiLang;
}
function applyLang(code){
  const seq=++_abLangSeq;
  const raw=code||'de';
  const dc=dictCode(raw);
  const mf=window.__AB_I18N_MANIFEST||{};
  if(dc==='de'||I18N[dc]||!mf[dc]){
    return _abCommitLang(raw,dc);
  }
  return _abLoadLocale(dc).then(()=>{
    if(seq!==_abLangSeq)return uiLang;
    return _abCommitLang(raw,dc);
  });
}
(()=>{const oc=window.confirm.bind(window),op=window.prompt.bind(window),oa=window.alert.bind(window);
  window.confirm=m=>oc(tr(m));window.prompt=(m,d)=>op(tr(m),d);window.alert=m=>oa(tr(m))})();

let welcomeShownOnce=false,wlTimer=null,wlFirstT=null;
function abLegalOpenNow(){try{return document.documentElement.classList.contains('pg-preise')||!!document.querySelector('#isheet.open')}catch(_){return false}}
function abWlCameFromLegal(){try{const ne=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if((ne&&ne.type==='reload')||(performance.navigation&&performance.navigation.type===1))return false;const r=document.referrer?new URL(document.referrer):null;return !!(r&&r.origin===location.origin&&/^\/(agb|widerruf|datenschutz|erstattung)\/?$/.test(r.pathname))}catch(_){return false}}
let abWlDeferred=null,abWlSuppressed=false;
function abWlSuppress(){abWlSuppressed=true;abWlDeferred=null;try{abWlRptCancel()}catch(_){}try{document.documentElement.classList.remove('wl-gate')}catch(_){}try{const w=document.getElementById('wl');if(w&&w.classList.contains('open')){if(w._wlClose)w._wlClose(false);w.classList.remove('wl-vis','open');document.body.style.overflow='';document.documentElement.classList.remove('wl-lock')}}catch(_){}}
function abWlLoadShow(gate){if(abWlSuppressed||location.hash==='#impressum'||location.hash==='#preise'||abLegalOpenNow()||abWlCameFromLegal()){abWlSuppress();return}showWelcome(refreshLangLine,gate)}
function abWlAfterLegal(){abWlDeferred=null}
function showWelcome(onDone,gate){const _r=_showWelcome0(onDone,gate);const _e=document.getElementById('wl');if(_e&&!_e.querySelector('[data-imp]'))_e.insertAdjacentHTML('beforeend','<p style="margin:18px 0 0;text-align:center"><a href="#impressum" class="wl-imp" data-imp>Impressum</a></p>');return _r}
function _showWelcome0(onDone,gate){
  welcomeShownOnce=true;
  let el=document.getElementById('wl');
  if(!el){el=document.createElement('div');el.id='wl';el.className='wl';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Willkommen – Sprache wählen');document.body.appendChild(el)}
  let sel=hasLangChoice()?mailLocale():browserMailLang();
  let locked=!!(typeof hasLangChoice==='function'&&hasLangChoice());
  const order=[MAIL_LANGS.find(l=>l[0]==='de'),...MAIL_LANGS.filter(l=>l[0]!=='de')];
  el.innerHTML=`${gate?'':'<button type="button" class="wl-skip" id="wlskip" data-noi18n>Abbrechen ✕</button>'}
   <img class="wl-logo" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20180%20180%22%20width%3D%22180%22%20height%3D%22180%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%220%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%231e3a8a%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%232563eb%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20width%3D%22180%22%20height%3D%22180%22%20fill%3D%22url%28%23g%29%22/%3E%3Cpath%20d%3D%22M66%2066V58a24%2024%200%200%201%2048%200v8%22%20fill%3D%22none%22%20stroke%3D%22%23fff%22%20stroke-width%3D%2210%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M46%2064h88l-6%2054a14%2014%200%200%201-14%2012H66a14%2014%200%200%201-14-12z%22%20fill%3D%22%23fff%22/%3E%3Crect%20x%3D%2274%22%20y%3D%2292%22%20width%3D%2232%22%20height%3D%228%22%20rx%3D%222%22%20fill%3D%22%231e3a8a%22/%3E%3C/svg%3E" width="96" height="96" alt="about-buy.com">
   <div class="wl-copy" aria-live="off">
   <div class="wl-hello" data-noi18n><div class="wl-word wl-in" id="wlword" dir="auto">Wählen Sie Ihre Sprache aus</div></div>
   <div class="wl-ln" id="wlln" data-noi18n>Deutsch</div>
   <h1 id="wlh" data-noi18n>Willkommen bei about-buy.com</h1>
   <p id="wlp" data-noi18n>Bitte wähle deine Sprache. Darin schicken wir dir z. B. die Bestätigungs-Mail für dein Konto. Du kannst sie später jederzeit über 🌐 ändern.</p>
   </div>
   <div class="wl-grid" dir="ltr">${order.map(l=>`<button type="button" class="wl-l ${l[0]===sel?'on':''}" data-lc="${l[0]}" dir="auto"><span data-noi18n>${esc(l[1])}</span><small data-noi18n>${esc(l[2])}${MAIL_NOTE[l[0]]?' · '+esc(MAIL_NOTE[l[0]]):''}</small></button>`).join('')}</div>
   <button type="button" class="wl-go" id="wlgo" data-noi18n></button>
   <p style="margin:18px 0 0;text-align:center"><a href="#impressum" class="wl-imp" data-imp>Impressum</a></p>`;
  abWlFit(el);
  const word=el.querySelector('#wlword'),ln=el.querySelector('#wlln'),go=el.querySelector('#wlgo');
  const wtr=(c,t)=>{const dc=dictCode(c);if(dc==='de')return t;const d=I18N[dc]||WELCOME_I18N[dc];if(d&&(t in d))return d[t];const en=(I18N&&I18N.en)||(WELCOME_I18N&&WELCOME_I18N.en);return en&&(t in en)?en[t]:t};
  const reduceMot=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let shown=sel;
  const setGo=()=>{const l=MAIL_LANGS.find(x=>x[0]===shown);const label=wtr(shown,'Weiter mit {0} →').replace('{0}',l?l[1]:'Deutsch');const core=label.replace(/\s*[→←]\s*$/,'');const rtl=RTL_LANGS.includes(dictCode(shown));go.innerHTML=esc(core)+'<span class="wl-go-arr" aria-hidden="true">'+(rtl?'←':'→')+'</span>';go.setAttribute('aria-label',label);go.dir=rtl?'rtl':'ltr'};
  let i=order.findIndex(l=>l[0]===sel);if(i<0)i=0;
  const wh=el.querySelector('#wlh'),wp=el.querySelector('#wlp');
  const fadeEls=()=>[word,ln,wh,wp,el.querySelector('#wlskip'),el.querySelector('[data-imp]')].filter(Boolean);
  const paint=l=>{
    if(!l)return;
    shown=l[0];
    const rtl=RTL_LANGS.includes(dictCode(shown)),rd=rtl?'rtl':'ltr';
    const T='Willkommen bei about-buy.com',P='Bitte wähle deine Sprache. Darin schicken wir dir z. B. die Bestätigungs-Mail für dein Konto. Du kannst sie später jederzeit über 🌐 ändern.';
    el.dir=rd;el.lang=shown;
    word.textContent=l[3];word.dir=rd;word.lang=shown;
    ln.textContent=l[1];ln.dir=rd;ln.lang=shown;
    wh.textContent=wtr(shown,T);wp.textContent=wtr(shown,P);wh.dir=wp.dir=rd;wh.lang=wp.lang=shown;
    setGo();
    const sk=el.querySelector('#wlskip');if(sk){sk.textContent=wtr(shown,'Abbrechen ✕');sk.dir=rd}
    const imp=el.querySelector('[data-imp]');if(imp){imp.textContent=wtr(shown,'Impressum');imp.dir=rd}
    if(locked)el.setAttribute('aria-label',wtr(shown,'Willkommen – Sprache wählen'));
    el.querySelectorAll('[data-lc]').forEach(b=>b.classList.toggle('on',b.dataset.lc===shown));
    el.querySelectorAll('[data-lc] small').forEach(s=>{const k=s.parentElement.dataset.lc,L=MAIL_LANGS.find(x=>x[0]===k);let t=langDisp(k,shown);t=t.charAt(0).toLocaleUpperCase(shown)+t.slice(1);if(MAIL_NOTE[k])t+=' · '+wtr(shown,MAIL_NOTE[k]);s.textContent=t;s.lang=shown});
  };
  const show=l=>{
    if(!l)return;
    shown=l[0];
    if(reduceMot()){word.classList.remove('wl-out');word.classList.add('wl-in');paint(l);fadeEls().forEach(n=>n.style.opacity='');return}
    fadeEls().forEach(n=>{n.style.transition='opacity .4s';n.style.opacity='0'});
    word.classList.remove('wl-in');word.classList.add('wl-out');
    setTimeout(()=>{paint(l);fadeEls().forEach(n=>n.style.opacity='');word.classList.remove('wl-out');void word.offsetWidth;word.classList.add('wl-in')},430)
  };
  paint(order[i]);
  if(!reduceMot())fadeEls().forEach(n=>n.style.transition='opacity .4s');
  const stopRot=()=>{clearInterval(wlTimer);wlTimer=null;if(wlFirstT){clearTimeout(wlFirstT);wlFirstT=null}};
  const startRot=ms=>{stopRot();el._wlMs=ms;const tick=()=>{i=(i+1)%order.length;show(order[i])};wlTimer=setInterval(tick,ms)};
  startRot(1700);
  el._wlPaint=code=>{const x=typeof code==='string'?MAIL_LANGS.find(z=>z[0]===code):code;if(x){i=Math.max(0,order.indexOf(x));show(x)}};
  el.querySelectorAll('[data-lc]').forEach(b=>b.onclick=()=>{
    el._wlUserPicked=true;locked=true;stopRot();
    sel=b.dataset.lc;shown=sel;
    const l=MAIL_LANGS.find(x=>x[0]===sel);i=Math.max(0,order.indexOf(l));
    try{abLangPersist(sel);abLangMarkManual()}catch(_){}
    applyLang(sel);show(l);
    el.setAttribute('aria-label',wtr(sel,'Willkommen – Sprache wählen'));
  });
  const close=save=>{try{localStorage.removeItem('ab_lang_reprompt')}catch(_){}try{if(save&&el._wlUserPicked)abWlPickedSet();abWlRptCancel();setTimeout(abWlRptRestoreFocus,470);setTimeout(()=>{try{window.dispatchEvent(new Event('abwlclose'))}catch(_){}},500)}catch(_){}
    if(save){sel=shown||sel;abLangPersist(sel);abLangMarkManual();
      try{if(curUser)abLangPushAccount()}catch(_){}}
    stopRot();el.classList.remove('wl-vis');document.removeEventListener('keydown',onKey);
    document.documentElement.classList.remove('wl-gate');const _alr=applyLang(mailLocale());renderAuthBar();if(save){try{render()}catch(_){}}if(_alr&&typeof _alr.then==='function')_alr.then(()=>{try{renderAuthBar()}catch(_){}})
    const promptLangAuth=false;/* Gast muss sich nach der Sprachwahl nicht sofort anmelden */
    setTimeout(()=>{el.classList.remove('open');document.body.style.overflow='';document.documentElement.classList.remove('wl-lock');
      if(promptLangAuth&&!$('#asheet').classList.contains('open'))openAuth(tr("Melde dich an, damit deine Sprache in deinem Konto gespeichert wird."));
    },450);
    if(onDone)onDone();
  };
  const onKey=e=>{if(e.key==='Escape'&&!gate)close(false)};document.addEventListener('keydown',onKey);
  go.onclick=()=>close(true);el._wlUserPicked=false;el._wlClose=close;el._wlGate=!!gate;const sk=el.querySelector('#wlskip');if(sk)sk.onclick=()=>close(false);
  document.body.style.overflow='hidden';document.documentElement.classList.add('wl-lock');el.classList.add('open');if(document.documentElement.classList.contains('wl-gate'))el.classList.add('wl-vis');else requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('wl-vis')));
}
function refreshLangLine(){document.querySelectorAll('#alangname').forEach(s=>s.textContent=mailLangName(mailLocale()))}

/* --- E-MAIL-BESTÄTIGUNG (VERIFY_EMAIL) --- */
async function sendVerifyEmail(idToken){
  const r=await fetch(`${AUTH_URL}/accounts:sendOobCode?key=${GCP_KEY}`,{method:'POST',headers:oobHeaders(),body:JSON.stringify({requestType:'VERIFY_EMAIL',idToken,continueUrl:'https://about-buy.com/'})});
  const d=await r.json();
  if(!r.ok)throw new Error(d.error&&d.error.message||'VERIFY_EMAIL_FAILED');
  return d;
}
async function lookupVerified(idToken){
  const r=await fetch(`${AUTH_URL}/accounts:lookup?key=${GCP_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
  const d=await r.json();
  if(!r.ok)throw new Error(d.error&&d.error.message||'LOOKUP_FAILED');
  return !!(d.users&&d.users[0]&&d.users[0].emailVerified);
}
function authNotice(box,text,isErr,resendTok,email){
  const el=box&&box.querySelector(isErr?'#aerr':'#aok');
  if(!el){toast(text);return}
  el.innerHTML=esc(text)+(resendTok?'<br><button type="button" class="btn" id="aresend" style="margin-top:8px;font-size:13px;padding:6px 12px">Mail senden</button>':'');
  el.style.display='block';
  if(resendTok){
    el.querySelector('#aresend').onclick=async ev=>{
      const btn=ev.currentTarget;btn.disabled=true;
      try{
        await sendVerifyEmail(resendTok);
        const okEl=box.querySelector('#aok');
        if(okEl){el.style.display='none';okEl.textContent='Bestätigungs-Mail an '+email+' gesendet – bitte auch im Spam-Ordner nachsehen.';okEl.style.display='block'}
        else el.innerHTML=esc('Bestätigungs-Mail an '+email+' gesendet – bitte auch im Spam-Ordner nachsehen.');
      }catch(err){
        btn.disabled=false;
        el.innerHTML=esc('Mail konnte nicht gesendet werden: '+trAuthErr(err.message))+'<br>';
        el.appendChild(btn);
      }
    };
  }
}
/* Beim Seitenstart: gespeicherte Sitzung nur behalten, wenn die E-Mail bestätigt ist */
async function ensureVerifiedSession(){
  if(!curUser)return false;
  try{
    const tk=await getValidToken();
    if(tk&&await lookupVerified(tk))return true;
  }catch(err){
    if(err instanceof TypeError)return true; // Netzwerkfehler: Sitzung nicht verwerfen
  }
  abLangRepromptMark();saveAuth(null);
  render();abLangRepromptShow();
  return false;
}

function renderAuthBar(){
  const b=$('#authbar');if(!b)return;
  const langName=esc((MAIL_LANGS.find(l=>l[0]===mailLocale())||[,'Deutsch'])[1]);
  if(curUser){
    b.innerHTML=`<button type="button" class="abmenu-btn" id="abmenubtn" aria-label="Menü" title="Menü" aria-haspopup="dialog" aria-expanded="false" aria-controls="asheet"><span class="abmenu-ico" aria-hidden="true"><span></span><span></span><span></span></span></button>`;
    $('#abmenubtn').onclick=ev=>{ev.preventDefault();ev.stopPropagation();openAuth()};
  }else{
    b.innerHTML=`<button class="btn" id="authbtn" type="button" style="font-size:13px;padding:8px 14px">👤 Anmelden / Registrieren</button>`;
    b.insertAdjacentHTML('beforeend',`<button type="button" class="langchip" id="langchip" title="Sprache ändern">🌐 ${langName}</button>`);
    $('#authbtn').onclick=()=>openAuth();
  }
  const lc=$('#langchip');if(lc)lc.onclick=()=>showWelcome(refreshLangLine);
}

function closeAuth(){$('#asheet').classList.remove('open')}
$('#asheet').onclick=e=>{if(e.target.id=='asheet')closeAuth()};

function authFormHtml(mode,msg){
  const isReg=mode==='register',isRst=mode==='reset';
  return`<div class="auth-box">
    <div class="tabs" style="margin-bottom:12px">
      <button type="button" class="pill ${mode==='login'?'on':''}" data-am="login">🔑 Anmelden</button>
      <button type="button" class="pill ${isReg?'on':''}" data-am="register">✨ Konto erstellen</button>
      <button type="button" class="pill ${isRst?'on':''}" data-am="reset">🔄 Passwort vergessen</button>
    </div>
    ${isReg?`<div class="alang">📧 Sprache der Bestätigungs-Mail: <b id="alangname">${esc(mailLangName(mailLocale()))}</b><button type="button" id="alangbtn">ändern</button></div>`:''}
    ${msg?`<div style="background:#eff6ff;color:#1e40af;padding:10px 12px;border-radius:12px;font-size:13px;margin-bottom:10px">ℹ️ ${esc(msg)}</div>`:''}
    <div id="aerr" class="auth-err"></div>
    <div id="aok" class="auth-ok"></div>
    <form class="fm" id="afm">
      ${isReg?`<label>Name / Anzeigename (optional)</label><input name="dname" type="text" placeholder="z. B. Max Mustermann" autocomplete="name">`:''}
      <label>E-Mail-Adresse</label>
      <input name="email" type="email" required placeholder="name@beispiel.de" autocomplete="email" value="${esc(curUser&&curUser.email||'')}">
      ${!isRst?`<label>Passwort ${isReg?'(mind. 6 Zeichen)':''}</label><input name="password" type="password" required minlength="6" placeholder="••••••••" autocomplete="${isReg?'new-password':'current-password'}">`:''}
      ${(!isReg&&!isRst)?`<label class="abforget"><input type="checkbox" data-abforget${abForgetOn()?' checked':''}><span>Beim Schließen der Seite abmelden</span></label>`:''}
      <br><br>
      <button class="btn gem gembig" type="submit" id="asub">${isReg?'Konto kostenlos erstellen':isRst?'Link zum Zurücksetzen senden':'Mit E-Mail anmelden'}</button>
    </form>
  </div>`;
}

function bindAuthForm(root,msg){
  root.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>{authMode=b.dataset.am;if(root.id==='apanel')openAuth(msg);else render();if(authMode==='register'&&!welcomeShownOnce&&!hasLangChoice())showWelcome(refreshLangLine)});
  const lb=root.querySelector('#alangbtn');if(lb)lb.onclick=()=>showWelcome(refreshLangLine);
  const fm=root.querySelector('#afm');if(!fm)return;
  fm.onsubmit=async e=>{
    e.preventDefault();
    const errEl=root.querySelector('#aerr'),okEl=root.querySelector('#aok'),sub=root.querySelector('#asub');
    errEl.style.display='none';okEl.style.display='none';
    const email=(fm.elements.email.value||'').trim(),password=fm.elements.password?fm.elements.password.value:'',dname=fm.elements.dname?(fm.elements.dname.value||'').trim():'';
    sub.disabled=true;
    try{
      if(authMode==='reset'){
        const r=await fetch(`${AUTH_URL}/accounts:sendOobCode?key=${GCP_KEY}`,{method:'POST',headers:oobHeaders(),body:JSON.stringify({requestType:'PASSWORD_RESET',email})});
        const d=await r.json();
        if(!r.ok)throw new Error(d.error&&d.error.message||'ERROR');
        okEl.textContent='Falls ein Konto mit '+email+' existiert, haben wir dir einen Link zum Zurücksetzen geschickt (bitte auch im Spam-Ordner nachsehen). Noch kein Konto? Wechsle oben zu „Konto erstellen“.';
        okEl.style.display='block';
        sub.disabled=false;
        return;
      }
      const ep=authMode==='register'?'accounts:signUp':'accounts:signInWithPassword';
      const r=await fetch(`${AUTH_URL}/${ep}?key=${GCP_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});
      let d=await r.json();
      if(!r.ok){
        const em=d.error&&d.error.message||'ERROR';
        if(authMode==='register'&&em.includes('EMAIL_EXISTS')){
          /* Konto existiert schon (z. B. frühere, unbestätigte Registrierung): mit dem eingegebenen Passwort prüfen */
          const r2=await fetch(`${AUTH_URL}/accounts:signInWithPassword?key=${GCP_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});
          const d2=await r2.json();
          if(!r2.ok)throw new Error('EMAIL_EXISTS_OTHER_PW');
          d=d2;
          if(await lookupVerified(d.idToken)){authMode='login'}
          else{
            try{await savePrefsAtRegister(d.localId,d.idToken,{keepExistingLang:true})}catch(_){}
            let verr=null;
            try{await sendVerifyEmail(d.idToken)}catch(e2){verr=e2}
            saveAuth(null);authMode='login';
            let box;
            if(root.id==='apanel'){openAuth();box=$('#apanel')}else{render();box=$('#view')}
            const ef=box&&box.querySelector('#afm [name=email]');if(ef)ef.value=email;
            if(verr&&String(verr.message).includes('TOO_MANY_ATTEMPTS'))authNotice(box,'Wir haben dir vor Kurzem schon eine Bestätigungs-Mail an '+email+' geschickt. Bitte prüfe dein Postfach (auch Spam) und klicke auf den Link.',false,null,email);
            else if(verr)authNotice(box,'Dein Konto ist bereits angelegt, aber die Bestätigungs-Mail konnte nicht gesendet werden: '+trAuthErr(verr.message),true,d.idToken,email);
            else authNotice(box,'Fast geschafft! Wir haben dir eine Bestätigungs-Mail an '+email+' geschickt. Bitte klicke auf den Link und melde dich dann an (auch Spam prüfen).',false,null,email);
            return;
          }
        }else throw new Error(em);
      }
      let displayName=d.displayName||dname||'';
      if(authMode==='register'){
        if(dname){
          try{
            await fetch(`${AUTH_URL}/accounts:update?key=${GCP_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:d.idToken,displayName:dname,returnSecureToken:true})});
          }catch(_){}
        }
        const newTok=d.idToken;
        try{await writeUserPrefs(d.localId,newTok)}catch(_){}
        let verr=null;
        try{await sendVerifyEmail(newTok)}catch(e2){verr=e2}
        saveAuth(null);
        authMode='login';
        let box;
        if(root.id==='apanel'){openAuth();box=$('#apanel')}else{render();box=$('#view')}
        const ef=box&&box.querySelector('#afm [name=email]');if(ef)ef.value=email;
        if(verr)authNotice(box,'Dein Konto wurde erstellt, aber die Bestätigungs-Mail konnte nicht gesendet werden: '+trAuthErr(verr.message),true,newTok,email);
        else authNotice(box,'Fast geschafft! Wir haben dir eine Bestätigungs-Mail an '+email+' geschickt. Bitte klicke auf den Link und melde dich dann an (auch Spam prüfen).',false,null,email);
        return;
      }
      if(!(await lookupVerified(d.idToken))){
        saveAuth(null);
        authNotice(root,'Bitte bestätige zuerst deine E-Mail-Adresse.',true,d.idToken,d.email||email);
        sub.disabled=false;
        return;
      }
      saveAuth({uid:d.localId,email:d.email,displayName,idToken:d.idToken,refreshToken:d.refreshToken,expiresAt:Date.now()+(parseInt(d.expiresIn||3600,10)*1000)});
      closeAuth();
      toast('👋 Willkommen zurück, '+(displayName||d.email)+'!');
      await migrateLocalEntries();
      await loadUserPrefs();
      if(pendingDraft){
        const dr=pendingDraft;pendingDraft=null;
        await saveEntryToCloud(dr);
      }
      await loadCloudEntries();
      render();
    }catch(err){
      errEl.textContent=trAuthErr(err.message);
      if(authMode==='login'&&/INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND/.test(String(err&&err.message||''))){
        /* Unbekannte Adresse: Konto nur auf ausdrücklichen Klick anlegen – gleiche Eingaben, gleicher Registrierungsweg, kein Reiterwechsel */
        const nb=document.createElement('button');nb.type='button';nb.className='btn';nb.id='aregnow';nb.style.cssText='margin-top:8px;font-size:13px;padding:6px 12px';
        nb.textContent='Noch kein Konto mit dieser Adresse? Jetzt Konto erstellen';
        nb.onclick=async()=>{
          if(!fm.reportValidity())return;
          nb.disabled=true;authMode='register';
          try{await fm.onsubmit({preventDefault(){}})}finally{if(authMode==='register')authMode='login'}
        };
        errEl.appendChild(document.createElement('br'));errEl.appendChild(nb);
      }
      errEl.style.display='block';
      sub.disabled=false;
    }
  };
}

function openAuth(msg){
  $('#asheet').classList.add('open');
  const p=$('#apanel');
  if(curUser){
    const mineCnt=getMineE().length;
    p.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">☰ Menü</h2><button class="btn s" id="ax" aria-label="Schließen">✕</button></div>${abMenuNavHtml()}
    <div class="u-banner" style="margin-top:8px">
      <div>
        <div style="font-weight:700;font-size:16px">${abAvImg(curUser.uid,40,false)} ${esc(curUser.displayName||curUser.email)}</div>
        <div style="font-size:13px;color:#555">✉️ ${esc(curUser.email)}</div>
        <div style="font-size:12px;color:#15803d;margin-top:4px">● Verbunden mit Google Cloud · ${mineCnt} eigene${mineCnt===1?'r Eintrag':' Einträge'}</div>
      </div>
      <button class="btn r" id="alogout" type="button">🚪 Abmelden</button>
    </div>
    <label class="abforget"><input type="checkbox" data-abforget${abForgetOn()?' checked':''}><span>Beim Schließen der Seite abmelden</span></label>${abAcctViewHtml()}
    <div class="row">
      <button class="btn" id="agomine" type="button" data-abgrp="seller">📂 Zu „Meine Einträge“ (${mineCnt})</button>
      </div>
    <div class="abacc-grp" data-abgrp="seller" role="group" aria-labelledby="abgrp-verk"><div class="abacc-grp-h" id="abgrp-verk">Verkauf</div><div class="row"><button class="btn" id="aship" type="button" style="width:100%">🚚 Meine Sendungen</button></div></div>${abAcctKundeHtml()}
    <div class="row" data-abdup style="margin-top:10px"><button class="btn" id="aorders" type="button" style="width:100%">📦 Meine Bestellungen</button></div>
    <div class="abacc-grp" data-abgrp="seller" role="group" aria-labelledby="abgrp-fin"><div class="abacc-grp-h" id="abgrp-fin">Finanzen</div>
    <div class="row"><button class="btn" id="apayout" type="button" style="width:100%">💶 Mein Geld / Auszahlung</button></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="arabatt" type="button" style="width:100%">🏷️ Rabatte verwalten</button></div></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="apaym" type="button" style="width:100%">💳 Meine Zahlungsarten</button></div>
    <div class="row" data-abdup style="margin-top:10px"><button class="btn" id="aaddr" type="button" style="width:100%">📍 Adressen verwalten</button></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="aphoto" type="button" style="width:100%">📷 Profilfoto</button></div>`;
    $('#ax').onclick=closeAuth;
    $('#alogout').onclick=()=>{abLangRepromptMark();saveAuth(null);closeAuth();toast('Abgemeldet');render();abLangRepromptShow()};
    $('#agomine').onclick=()=>{closeAuth();tab='Meine Einträge';render()};
    const asb=$('#aship');if(asb)asb.onclick=()=>openOrders('sold');const ao=$('#aorders');if(ao)ao.onclick=()=>openOrders();abPayBtnShow();abAcctExtras();try{abEnsureRecatBtn()}catch(_){}try{abAcctViewBind(p)}catch(_){}try{abMenuPanelBind(p)}catch(_){}
    return;
  }
  p.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">👤 Konto & Login</h2><button class="btn s" id="ax" aria-label="Schließen">✕</button></div>
  <p style="font-size:13px;color:#666;margin:6px 0 10px">Melde dich mit deiner E-Mail-Adresse an, um deine Einträge unter <b>„Meine Einträge“</b> zu verwalten.</p>
  ${authFormHtml(authMode,msg)}`;
  $('#ax').onclick=closeAuth;
  bindAuthForm(p,msg);
}

/* --- CLOUD FIRESTORE SYNC FOR ENTRIES & PREFS --- */
function docToEntry(doc){
  const fn=doc.fields||{};
  const id=(fn.id&&fn.id.stringValue)||doc.name.split('/').pop();
  const t=(fn.t&&fn.t.stringValue)||'firma';
  const d=parseInt((fn.d&&fn.d.integerValue)||Date.now(),10);
  const uid=(fn.uid&&fn.uid.stringValue)||'';
  const email=(fn.email&&fn.email.stringValue)||'';
  const authorName=(fn.authorName&&fn.authorName.stringValue)||'';
  let f={};
  try{f=JSON.parse((fn.fJson&&fn.fJson.stringValue)||'{}')}catch(_){}
  if(t==='gewerbe')f={name:f.gewerbename,branche:f.art,ort:f.adresse,...f};if(typeof abStripStreet==='function')abStripStreet(f);
  return{id,t:t==='gewerbe'?'firma':t,d,uid,email,authorName,f};
}

function abStudioKeepBg(m){
  if(!m||typeof m==='string')return false;
  if(m.studioApplied||(m.studioBg&&m.studioBg!=='none'))return true;
  if(/^studio-\d+\.(webp|jpe?g|png)$/i.test(String(m.name||'')))return true;
  return false;
}
function abStudioPreferSrc(m){
  if(!abStudioKeepBg(m)||!m||!m.srcPath)return false;
  if(m.studioBg==='white')return false;
  return !!m.cutout;
}
const AB_KEEP_BG=new Set(),AB_BG_MAP=new Map();
function abKeepBgRemember(m){
  if(!abStudioKeepBg(m))return;
  const dest=abStudioPreferSrc(m)?(abCutMediaPath(m.srcPath)||''):'';
  const destMedia=dest?dest.replace(/^\/cutout\//,'/media/'):'';
  const add=u=>{const p=abCutMediaPath(typeof u==='string'?u:'');if(!p)return;const media=p.replace(/^\/cutout\//,'/media/');AB_KEEP_BG.add(media);if(destMedia)AB_BG_MAP.set(media,destMedia)};
  add(m.url);add(m.srcPath);add(m.u);
}
function abKeepBgScan(entries){(entries||[]).forEach(e=>{const media=e&&e.f&&e.f.media;if(Array.isArray(media))media.forEach(abKeepBgRemember)})}
function abStudioItemSrc(item){
  if(item&&item.u)return item.u;
  const ex=item&&item.ex;if(!ex)return '';
  const mapped=abCutDisplaySrc(ex.url||ex.srcPath||'');
  return mapped||ex.url||'';
}

/* Statuszeile unten: Anzahl sofort nach Speichern/Loeschen aktualisieren, nicht erst nach dem Neuladen */
function abSyncSt(){try{const st=$('#syncst');if(st&&!cloudLoading)st.textContent='Live synchronisiert ('+cloudEntries.length+' Einträge)'}catch(_){}try{abOrtWarm()}catch(_){}}
async function loadCloudEntries(){
  const hasCache=!!(cloudEntries&&cloudEntries.length);
  if(!hasCache)cloudLoading=true;
  const st=$('#syncst');if(st)st.textContent=hasCache?'Aktualisiere Einträge…':'Lade Einträge aus Google Cloud…';
  try{
    const r=await fetch(`${FS_URL}/entries?pageSize=200&key=${GCP_KEY}`);
    const d=await r.json();
    if(r.ok){
      const docs=d.documents||[];
      cloudEntries=docs.map(docToEntry).filter(e=>TYPES[e.t]).sort((a,b)=>b.d-a.d);
      try{abKeepBgScan(cloudEntries)}catch(_){}
      localStorage.setItem('mb_cloud_cache',JSON.stringify(cloudEntries));
      if(st)st.textContent='Live synchronisiert ('+cloudEntries.length+' Einträge)';
      cloudLoading=false;
      render();
      return;
    }
  }catch(_){}
  cloudLoading=false;
  if(st)st.textContent='Offline-Cache aktiv';
  try{if(!cloudEntries.length)render()}catch(_){}
}

async function saveEntryToCloud(e,isUpdate){
  const tok=await getValidToken();
  if(!tok||!curUser){
    pendingDraft=e;
    openAuth('Bitte melde dich kurz an, um deinen Eintrag in deinem Konto zu speichern.');
    return false;
  }
  e.uid=curUser.uid;
  e.email=curUser.email;
  e.authorName=curUser.displayName||curUser.email.split('@')[0];
  const body=JSON.stringify({
    fields:{
      id:{stringValue:String(e.id)},
      uid:{stringValue:String(e.uid)},
      email:{stringValue:String(e.email)},
      authorName:{stringValue:String(e.authorName)},
      t:{stringValue:String(e.t)},
      d:{integerValue:String(e.d)},
      fJson:{stringValue:JSON.stringify((()=>{const ff={...(e.f||{})};if(typeof abStripStreet==='function'){abStripStreet(ff);if(e.f)abStripStreet(e.f)}return ff})())}
    }
  });
  const url=isUpdate?`${FS_URL}/entries/${encodeURIComponent(e.id)}?key=${GCP_KEY}`:`${FS_URL}/entries?documentId=${encodeURIComponent(e.id)}&key=${GCP_KEY}`;
  const r=await fetch(url,{method:isUpdate?'PATCH':'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body});
  if(!r.ok){
    if(r.status===409&&!isUpdate){
      return await saveEntryToCloud(e,true);
    }
    toast('Fehler beim Speichern in der Cloud');
    return false;
  }
  const idx=cloudEntries.findIndex(x=>x.id==e.id);
  if(idx>=0)cloudEntries[idx]=e;else cloudEntries.unshift(e);
  try{abKeepBgScan([e])}catch(_){}
  localStorage.setItem('mb_cloud_cache',JSON.stringify(cloudEntries));abSyncSt();
  return true;
}

async function deleteEntryFromCloud(id){
  const tok=await getValidToken();
  if(!tok||!curUser){openAuth('Bitte melde dich an.');return false}
  const r=await fetch(`${FS_URL}/entries/${encodeURIComponent(id)}?key=${GCP_KEY}`,{method:'DELETE',headers:{Authorization:'Bearer '+tok}});
  if(!r.ok&&r.status!==404){toast('Löschen fehlgeschlagen (keine Berechtigung)');return false}
  cloudEntries=cloudEntries.filter(x=>x.id!=id);
  localStorage.setItem('mb_cloud_cache',JSON.stringify(cloudEntries));abSyncSt();
  const loc=getLocalLegacy().filter(x=>x.id!=id);
  localStorage.setItem('mb_entries',JSON.stringify(loc));
  return true;
}

function getLocalLegacy(){
  let a;try{a=JSON.parse(localStorage.getItem('mb_entries')||'[]')}catch(e){return[]}
  return a.map(e=>e.t=='gewerbe'?{...e,t:'firma',f:{name:e.f.gewerbename,branche:e.f.art,ort:e.f.adresse,...e.f}}:e).filter(e=>TYPES[e.t]);
}

async function migrateLocalEntries(){
  if(!curUser)return;
  const loc=getLocalLegacy();
  if(!loc.length)return;
  let migrated=0;
  for(const e of loc){
    if(!cloudEntries.some(c=>c.id===e.id)){
      const ok=await saveEntryToCloud({...e,uid:curUser.uid,email:curUser.email},false);
      if(ok)migrated++;
    }
  }
  if(migrated>0){
    localStorage.removeItem('mb_entries');
    toast(migrated+' lokale Einträge in dein Konto übernommen ✓');
  }
}

function prefsValidLang(c){return(c&&MAIL_LANGS.some(l=>l[0]===c))?c:''}
function buildPrefsObj(extra){
  const o={cart,liked,disliked,merk,rq:abRQ,rqShow:abRQShowOn(),u:Date.now()};try{const _as=typeof abAddrState==='function'?abAddrState():null;if(_as)o.addrs={list:_as.list,def:_as.def}}catch(_){}try{const _sd=typeof abShipDefForPrefs==='function'?abShipDefForPrefs():null;if(_sd)o.shipDefaults=_sd}catch(_){}try{const _av=typeof abAcctViewForPrefs==='function'?abAcctViewForPrefs():null;if(_av)o.acctView=_av}catch(_){}
  const lang=extra&&('lang' in extra)?prefsValidLang(extra.lang):(hasLangChoice()?mailLocale():'');
  if(lang)o.lang=lang;
  return o;
}
async function writeUserPrefs(uid,tok,extra){
  if(!uid||!tok)return false;
  const body=JSON.stringify({fields:{prefsJson:{stringValue:JSON.stringify(buildPrefsObj(extra))}}});
  const headers={'Content-Type':'application/json',Authorization:'Bearer '+tok};
  try{
    let r=await fetch(`${FS_URL}/users/${encodeURIComponent(uid)}?key=${GCP_KEY}`,{method:'PATCH',headers,body});
    if(r.ok)return true;
    if(r.status===404){
      r=await fetch(`${FS_URL}/users?documentId=${encodeURIComponent(uid)}&key=${GCP_KEY}`,{method:'POST',headers,body});
      return r.ok;
    }
  }catch(_){}
  return false;
}
async function fetchPrefsObj(uid,tok){
  try{
    const r=await fetch(`${FS_URL}/users/${encodeURIComponent(uid)}?key=${GCP_KEY}`,{headers:{Authorization:'Bearer '+tok}});
    if(r.status===404)return{__missing:true};
    if(!r.ok)return null;
    const d=await r.json();
    const raw=d.fields&&d.fields.prefsJson&&d.fields.prefsJson.stringValue;
    if(!raw)return{};
    try{return JSON.parse(raw)||{}}catch(_){return{}}
  }catch(_){return null}
}
async function savePrefsAtRegister(uid,tok,opts){
  if(!uid||!tok)return false;
  try{
    if(!(opts&&opts.keepExistingLang))return await writeUserPrefs(uid,tok);
    const existing=await fetchPrefsObj(uid,tok);
    if(!existing)return false;
    if(existing.__missing)return await writeUserPrefs(uid,tok);
    if(prefsValidLang(existing.lang))return true;
    const next={...existing,u:Date.now()};
    const local=hasLangChoice()?mailLocale():'';
    if(local)next.lang=local;
    const body=JSON.stringify({fields:{prefsJson:{stringValue:JSON.stringify(next)}}});
    const r=await fetch(`${FS_URL}/users/${encodeURIComponent(uid)}?key=${GCP_KEY}`,{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body});
    return r.ok;
  }catch(_){return false}
}
async function syncUserPrefs(){
  if(!curUser)return;
  const tok=await getValidToken();if(!tok)return;
  await writeUserPrefs(curUser.uid,tok);
}

async function loadUserPrefs(){
  if(!curUser)return;
  const tok=await getValidToken();if(!tok)return;
  try{
    const p=await fetchPrefsObj(curUser.uid,tok);
    if(p===null||!curUser)return;
    if(!p.__missing){
      if('rqShow' in p){abRQShowSet(p.rqShow!==false)}
      if(Array.isArray(p.rq)&&p.rq.length){const seen=new Set(abRQ.map(x=>String(x.q).toLowerCase()));p.rq.forEach(x=>{if(x&&x.q&&!seen.has(String(x.q).toLowerCase())){abRQ.push({q:String(x.q),t:x.t||Date.now()});seen.add(String(x.q).toLowerCase())}});abRQ=abRQ.slice(0,8);abRQSave()}
      let _mw=false;
      {const A=x=>Array.isArray(x)?x.filter(y=>y&&typeof y==='object'):[];const K=l=>new Set(l.map(x=>{try{return ik(x)}catch(_){return''}}));
        const aM=A(p.merk),aL=A(p.liked),aD=A(p.disliked),kM=K(merk),kL=K(liked),kD=K(disliked),kaM=K(aM),kaL=K(aL),kaD=K(aD);
        const extra=merk.some(x=>!kaM.has(ik(x)))||liked.some(x=>!kaL.has(ik(x)))||disliked.some(x=>!kaD.has(ik(x))); /* im Browser steht etwas, das im Konto noch fehlt */
        merk=merk.concat(aM.filter(x=>!kM.has(ik(x))));
        liked=liked.concat(aL.filter(x=>!kL.has(ik(x))&&!kD.has(ik(x))));
        disliked=disliked.concat(aD.filter(x=>!kD.has(ik(x))&&!kL.has(ik(x))));
        localStorage.setItem('mb_merk',JSON.stringify(merk));localStorage.setItem('mb_liked',JSON.stringify(liked));localStorage.setItem('mb_disliked',JSON.stringify(disliked));
        try{localStorage.setItem('ab_lists_uid',curUser.uid)}catch(_){}
        _mw=extra;
        try{if(window._abRepaint)window._abRepaint()}catch(_){}}
      {const aC=(Array.isArray(p.cart)?p.cart:[]).filter(y=>y&&typeof y==='object');const ck=x=>{try{return cartKey(x)}catch(_){return''}};const kC=new Set(cart.map(ck)),kaC=new Set(aC.map(ck));
        if(cart.some(x=>!kaC.has(ck(x))))_mw=true; /* im Browser liegt etwas im Korb, das im Konto noch fehlt */
        const addC=aC.filter(x=>!kC.has(ck(x)));if(addC.length)cart=cart.concat(addC);
        localStorage.setItem('mb_cart',JSON.stringify(cart));
        try{if(typeof renderTabs==='function'&&document.getElementById('tabs'))renderTabs()}catch(_){}}
      try{if(p.addrs||(typeof abAddrList==='function'&&abAddrList().length)){if(typeof abAddrApplyRemote==='function'&&abAddrApplyRemote(p.addrs||{list:[],def:''}))_mw=true}}catch(_){}
      try{if(typeof abShipDefApplyRemote==='function'&&abShipDefApplyRemote(p.shipDefaults))_mw=true}catch(_){}
      try{if(typeof abAcctViewApplyRemote==='function'&&abAcctViewApplyRemote(p.acctView))_mw=true}catch(_){}
      if(_mw&&curUser){try{await writeUserPrefs(curUser.uid,tok)}catch(_){}}
    }
    const accLang=prefsValidLang(p.__missing?'':p.lang);
    const localHas=hasLangChoice();
    if(accLang&&!(localHas&&abLangKeepLocal())){
      const prevLang=localHas?mailLocale():'';
      abLangPersist(accLang);
      if(accLang!==prevLang){try{applyLang(accLang)}catch(_){}try{refreshLangLine()}catch(_){}try{renderAuthBar()}catch(_){}}
      abLangGateDone();
    }else if(localHas){
      await abLangPushAccount();
    }
  }catch(_){}
}

let abKorbN=-1;
function abCnt(n){n=Math.max(0,Math.floor(+n||0));if(n<1000)return String(n);const [d,u]=n<1e6?[1e3,'K']:[1e6,'M'],v=Math.floor(n/d*10)/10;return(v%1?v.toFixed(1).replace('.',','):String(Math.floor(v)))+u}
function abKorbHtml(){const n=cartCount(),b=abKorbN>=0&&n!==abKorbN;abKorbN=n;return`<span class="abkorb${b?' bump':''}${n?'':' zero'}" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 10 10.5 4M16.5 10 13.5 4"/><path d="M2.5 10h19" stroke-width="2.2"/><path d="M4 10.5l1.6 8.4A2 2 0 0 0 7.6 20.5h8.8a2 2 0 0 0 2-1.6L20 10.5z" fill="#fde68a"/><path d="M9 13.5v4M12 13.5v4M15 13.5v4"/></svg><span class="abkb">${abCnt(n)}</span></span><span class="abkt">Korb</span>`}
/* --- Registerleiste: Korb im Marktplatz-Segment versteckt; "Meine Einträge" nur Marktplatz + Verkäufer-Ansicht --- */
function abMineAllowed(){try{return !!curUser&&abAcctViewGet()==='seller'}catch(_){return false}}
function abTabGuard(){if(tab==='Meine Einträge'&&!abMineAllowed()){tab='Marktplatz';abRub=''}if(tab==='Korb'&&seg==='markt'){tab='Marktplatz';abRub=''}}
function abTabsSync(){const t=tab;abTabGuard();if(t!==tab)render();else renderTabs()}
function renderTabs(){
  const mineCnt=curUser?getMineE().length:0;
  $('#tabs').innerHTML=(seg==='markt'?(abMineAllowed()?['Meine Einträge','Korb']:['Korb']):['Marktplatz','Korb']).map(t=>`<button class="pill ${t==tab?'on':''}" data-t="${t}"${t=='Korb'&&seg==='markt'?' hidden aria-hidden="true" tabindex="-1"':''}${t=='Korb'?' aria-label="Korb, '+cartCount().toLocaleString('de-DE')+' Artikel"':''}>${t=='Korb'?abKorbHtml():(t=='Marktplatz'?'Shoppen':t)+(t=='Meine Einträge'&&curUser?' ('+mineCnt+')':'')}</button>`).join('');
  $('#tabs').hidden=!$('#tabs').querySelector('button:not([hidden])');
  $('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;abRub='';if(tab=='News')$('#cat').value='News';render()});
}

let abRub='';const AB_RUB=[['erfahrung','⭐','Erfahrungen','Noch keine Erfahrungen vorhanden.'],['blog','✍️','Blogbeitrag','Noch keine Blogbeiträge vorhanden.'],['news','📰','News','Noch keine News vorhanden.'],['warnung','⚠️','Warnungen','Noch keine Warnungen vorhanden.']];
function abRubBar(){return '<div class="shop-rubrics row" role="group" aria-label="Rubriken" style="flex-wrap:wrap;gap:6px;margin:6px 0 10px">'+AB_RUB.map(r=>`<button type="button" class="pill${abRub==r[0]?' on':''}" data-rub="${r[0]}">${r[1]} ${r[2]}</button>`).join('')+(abRub?'<button type="button" class="pill" data-rub="">🛍️ Produkte</button>':'')+'</div>'}
function abRubHtml(t){const r=AB_RUB.find(x=>x[0]==t);if(!r)return'';const L=getE().filter(e=>e.t==t);return '<div class="shop-rubrics"><h3 style="margin:4px 0 8px">'+r[1]+' '+r[2]+'</h3>'+(L.length?L.map(e=>entryHtml(e,isMine(e))).join(''):`<div class="card">${r[3]}<br><br>Erstelle einen Eintrag mit dem <b class="ai">Alva AI</b>.<br><br><button class="btn gem" onclick="openGem()"><span data-noi18n>✨ Alva AI</span></button></div>`)+'</div>'}
function bindRub(v){v.querySelectorAll('[data-rub]').forEach(b=>b.onclick=()=>{const k=b.dataset.rub;abRub=(k&&abRub!=k)?k:'';render()})}
function abRubEnsure(){try{if(seg!=='shop'||tab!=='Marktplatz'||abRub)return;const v=document.getElementById('view');if(!v||v.querySelector('.shop-rubrics')||v.querySelector('#lview'))return;const anchor=v.querySelector('h3.seg-prod')||v.querySelector('.grid.seg-prod')||v.querySelector('.seg-prod');if(!anchor)return;const lb=v.querySelector(':scope > #lbar');if(lb)lb.insertAdjacentHTML('afterend',abRubBar());else anchor.insertAdjacentHTML('beforebegin',abRubBar());bindRub(v)}catch(_){}}
(function(){const v=document.getElementById('view');if(v&&window.MutationObserver){let p=false;new MutationObserver(()=>{if(p)return;p=true;Promise.resolve().then(()=>{p=false;abRubEnsure()})}).observe(v,{childList:true})}})();
function newsHtml(q){const ql=q.toLowerCase(),all=getE().filter(e=>['news','blog','warnung'].includes(e.t)),hit=all.filter(e=>!ql||JSON.stringify(e.f).toLowerCase().includes(ql));
if(!hit.length)return`<div class="card">${q?'Keine News, Blogbeiträge oder Warnungen zu „'+esc(q)+'“.':'Noch keine News vorhanden.'}<br><br>Erstelle einen Eintrag mit dem <b class="ai">Alva AI</b>.<br><br><button class="btn gem" onclick="openGem()"><span data-noi18n>✨ Alva AI</span></button></div>`;return hit.map(e=>entryHtml(e,isMine(e))).join('')+'<p class="demo">Öffentliche News, Blogbeiträge & Warnungen aus der Cloud.</p>'}

let seg=(()=>{try{return localStorage.getItem('ab_seg')==='markt'?'markt':'shop'}catch(_){return'shop'}})();
function applySeg(){const t=$('#segtog');document.body.dataset.seg=seg;document.body.dataset.tab=tab;if(!t)return;t.dataset.seg=seg;t.querySelectorAll('.seg-btn').forEach(b=>{const on=b.dataset.seg===seg;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')})}
function setSeg(s){const hadRub=!!abRub,prevSeg=seg;abRub='';seg=s==='markt'?'markt':'shop';try{localStorage.setItem('ab_seg',seg)}catch(_){}applySeg();if(tab!=='Marktplatz'||$('#lview')||hadRub||prevSeg!==seg){tab='Marktplatz';render()}}
document.querySelectorAll('#segtog .seg-btn').forEach(b=>b.onclick=()=>setSeg(b.dataset.seg));applySeg();
function abMktPromoOpen(ev){if(ev){ev.preventDefault();ev.stopPropagation()}try{if(typeof setSeg==='function')setSeg('markt')}catch(_){}const s=$('#gsheet');if(s)s.classList.add('open');if(typeof openForm==='function')openForm('firma')}
const abmktp=$('#abmktpromo');if(abmktp)abmktp.onclick=abMktPromoOpen;
function render(){try{abAzSaveStates(document)}catch(_){}try{abTabGuard()}catch(_){}renderAuthBar();renderTabs();applySeg();try{abCatSync()}catch(_){}const q=$('#q').value.trim(),c=$('#cat').value,v=$('#view');
if(tab=='Korb'){const t=cart.reduce((a,b)=>a+cartLineTotal(b),0),sn=abCartShipNote();v.innerHTML=cart.length?`<div class="card">${cart.map((x,i)=>`<div class="li abcart-li"><span style="min-width:7em;flex:1 1 7em">${abTitleHtml(x.eid,x.n)}<br><small>${abPriceHtml(x)} / Stück</small></span><span class="abcart-ops">${abQtyBox({v:cartQty(x),max:abQtyMax(x),price:+x.p||0,i:i,id:'cq'+i})}<span class="abqty-tot">${eur(cartLineTotal(x))}</span><button type="button" class="btn s" data-rm="${i}" aria-label="Entfernen">✕</button></span><span class="abqty-hint"></span></div>`).join('')}${sn.hermes?`<div class="li abcart-ship"><span>Versand</span><b id="abcart-ship">${sn.ship>0?eur(sn.ship):'Kostenloser Versand'}</b></div>`:''}${sn.unset&&cart.length?`<div class="abord-hint">${sn.hermes?'Für Artikel ohne hinterlegten Versand: Versandkosten klärst du mit dem Verkäufer.':'Versandkosten klärst du mit dem Verkäufer.'}</div>`:''}<div class="li"><b>Gesamt</b><b id="abcart-sum">${eur(t+sn.ship)}</b></div><br><button class="btn g" id="buy">Kaufen</button></div>`:'<div class="card">Dein Korb ist leer.</div>';v.insertAdjacentHTML('afterbegin',lbar());bindLbar(v);
v.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{cart.splice(+b.dataset.rm,1);save();render()});abQtyBind(v,(box,q)=>{const i=+box.dataset.i;if(!cart[i])return;if(q<1)return;cart[i]=Object.assign({},cartItem(cart[i]),{q});save();const host=box.closest('.abcart-li')||box.parentElement;const tot=host&&host.querySelector('.abqty-tot');if(tot)tot.textContent=eur(cartLineTotal(cart[i]));abCartShipRefresh()});const bb=$('#buy');if(bb)bb.onclick=()=>openCheckout();return}
if(tab=='Meine Einträge'){v.innerHTML=lbar()+mineTabHtml();bindMine();bindLbar(v);bindAuthForm(v);return}
if(tab=='News'||c=='News'){v.innerHTML=newsHtml(q);bindMine();return}
if(seg=='shop'&&abRub&&tab=='Marktplatz'){v.innerHTML=lbar()+abRubBar()+abRubHtml(abRub);bindLbar(v);bindRub(v);bindMine();return}
const UP=userProds(),pool=(!c||c=='Alle')?UP.concat(products):UP.concat(products).concat(Object.values(copilot).flat().map((x,i)=>({id:'c'+i,n:x.n,p:x.p,e:'📦',c:'#f1f5f9',s:x.s,k:x.k})));const abR=new Map(),abQt=String(q||'').trim();const list=pool.filter(p=>{const r=abScore(p.n+' '+p.s+' '+(p.k||'')+' '+(p.ds||''),q);abR.set(p,r);const catOk=!c||c=='Alle'||String(p.k).toLowerCase()==String(c).toLowerCase();if(abIdea&&abIdea.mode==='k')return String(p.k).toLowerCase()==String(abIdea.v).toLowerCase();if(abIdea&&abIdea.mode==='q')return abScore(p.n+' '+p.s+' '+(p.k||'')+' '+(p.ds||''),abIdea.v)>0;if(abIdea&&abIdea.mode==='disc')return p.disc>0;return r>0&&catOk}).sort((x,y)=>abIdea?abAmzPC(x,y):(abQt?(abR.get(y)-abR.get(x)):0)||abPC(x,y));rankOf(list);window._abLastList=list;
const abLp=abLieferPlatzMap(list);
v.innerHTML=list.length?'<div class="grid seg-prod" data-abf="'+abF+'">'+list.map((p,ri)=>`<div class="card abc${likeCls(p)}" data-ri="${ri}">${rankBadge(p)}${p.eid?`<div class="thumb ${p.img?'uimg':'ucl'}" style="background:#fff" data-up="${esc(p.eid)}" role="button" tabindex="0">${p.img?`<img ${abCutSrcAttr(p.img)} alt="${esc(p.n||'Produktbild')}" loading="${ri<4?'eager':'lazy'}" data-abcut="1" data-abn="${esc(p.n||'')}" data-abds="${esc(p.ds||'')}" data-abeid="${esc(p.eid||'')}">`:p.e}${abObjBadgeHtml(p.eid)}${zsB(p.zs)}</div><span class="ubadge">🛍️ Produkt</span>`:`<div class="thumb" style="background:#fff">${p.e}</div>`}<div style="font-size:14px;font-weight:600">${abTitleHtml(p.eid,p.n)}</div><div style="font-size:12px;color:#888">${esc(p.s)}</div><div class="abcard-foot"><div class="price">${abPriceHtml(p)}</div>${abCardRatingHtml(p)}</div>${abLieferPlatz(p,list,abLp)}</div>`).join('')+'</div>':((!q&&(!c||c=='Alle'))?(cloudLoading?'<div class="card seg-prod ab-cloudload" aria-live="polite"><div class="ab-cloudload-bar"><span></span></div><b>Angebote werden geladen…</b></div>':'<div class="card seg-prod ab-empty"><b>Noch keine Anzeigen – sei der Erste!</b><br><br><button class="btn gem" onclick="openGem()"><span data-noi18n>✨ Alva AI</span></button></div>'):'<p class="seg-prod">Keine Produkte gefunden.</p>');
v.insertAdjacentHTML('afterbegin',lbar()+(seg=='shop'?abRubBar():'')+abAzHtml()+abAzChip()+'<div class="mkt-mine">'+mktEntriesHtml()+'</div><h3 class="seg-prod absorthd">🛍️ Produkte'+'</h3>'+abUdBar(list)+(list.length?abTabs(list).replace('class="abtabs"','class="abtabs seg-prod"')+abShopFltH(list):''));bindMine();bindLbar(v);bindRub(v);bindVotes(v,list);bindTabs(v,list);abAzBind(v);try{abCutoutEnhance(v)}catch(_){}try{abUdBind(v,list)}catch(_){}try{abReviewsHydrate(v)}catch(_){}
v.querySelectorAll('[data-up]').forEach(t=>{t.onclick=()=>openProd(t.dataset.up);t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProd(t.dataset.up)}}});v.querySelectorAll('.grid.seg-prod .card.abc[data-ri]').forEach(card=>{card.style.cursor='pointer';card.onclick=e=>{if(e.target.closest('button, .abcr'))return;const it=list[+card.dataset.ri];if(!it)return;if(it.eid)openProd(it.eid);else openDetail(it,card)}});v.querySelectorAll('.grid.seg-prod .card.abc .abcr').forEach(el=>{el.onclick=e=>{e.preventDefault();e.stopPropagation();const card=el.closest('.card.abc[data-ri]');const it=card&&list[+card.dataset.ri];if(it)abOpenReviewsFor(it,card);else{const pid=el.getAttribute('data-rvpid');if(pid)abOpenReviewsFor({eid:pid})}}})}
$('#q').oninput=()=>{abSemSeq++;const q=$('#q').value.toLowerCase();if(newsWords.some(w=>q.includes(w))){$('#cat').value='News';tab='News'}else if(tab=='News'&&$('#cat').value!='News')tab='Marktplatz';render()};

const ik=x=>[x.n,x.s,x.o,x.p].join('|');
function saveL(){localStorage.setItem('mb_liked',JSON.stringify(liked));localStorage.setItem('mb_disliked',JSON.stringify(disliked));syncUserPrefs()}
function decide(it,like){const k=ik(it);liked=liked.filter(x=>ik(x)!=k);disliked=disliked.filter(x=>ik(x)!=k);const o={n:it.n,s:it.s||'',o:it.o||'',p:it.p};(like?liked:disliked).push(o);saveL()}

function likeState(it){const k=ik(it);return liked.some(x=>ik(x)==k)?1:disliked.some(x=>ik(x)==k)?-1:0}
const AB_VIEWED_MAX=400;function abViewedLoad(){try{const a=JSON.parse(localStorage.getItem('ab_viewed')||'[]');return Array.isArray(a)?a.map(String).filter(Boolean):[]}catch(e){return[]}}
let abViewed=abViewedLoad();const abViewedSet=new Set(abViewed);
function abViewKey(it){if(it==null||it==='')return'';if(typeof it==='string'||typeof it==='number')return'id:'+it;if(it.eid)return'id:'+it.eid;try{return'k:'+ik(it)}catch(e){return''}}
function abIsViewed(it){if(it==null)return false;const k=abViewKey(it);if(k&&abViewedSet.has(k))return true;if(typeof it==='object'&&it.eid){try{if(abViewedSet.has('k:'+ik(it)))return true}catch(e){}}return false}
function abMarkViewed(it){const keys=[];if(typeof it==='string'||typeof it==='number')keys.push('id:'+it);else if(it&&typeof it==='object'){if(it.eid)keys.push('id:'+it.eid);try{keys.push('k:'+ik(it))}catch(e){}}let ch=0;keys.forEach(k=>{if(!k)return;if(abViewedSet.has(k)){const i=abViewed.indexOf(k);if(i>=0)abViewed.splice(i,1);abViewed.push(k);ch=1}else{abViewedSet.add(k);abViewed.push(k);ch=1}});if(ch){while(abViewed.length>AB_VIEWED_MAX){const o=abViewed.shift();if(!abViewed.includes(o))abViewedSet.delete(o)}try{localStorage.setItem('ab_viewed',JSON.stringify(abViewed))}catch(e){}}abPaintViewed()}
function abPaintViewed(){document.querySelectorAll('.rk,.card.abc').forEach(el=>{const ids=[];el.querySelectorAll('[data-up],[data-abeid],[data-abtid]').forEach(n=>{const v=n.getAttribute('data-up')||n.getAttribute('data-abeid')||n.getAttribute('data-abtid');if(v)ids.push('id:'+v)});if(el.getAttribute('data-up'))ids.push('id:'+el.getAttribute('data-up'));if(ids.some(k=>abViewedSet.has(k)))el.classList.add('viewed')})}
function likeCls(it){const st=likeState(it);return(st===1?' liked':st===-1?' disliked':'')+(inMerk(it)?' faved':'')+(abIsViewed(it)?' viewed':'')}
function toggleVote(it,like){const k=ik(it),st=likeState(it);liked=liked.filter(x=>ik(x)!=k);disliked=disliked.filter(x=>ik(x)!=k);
  if((like&&st===1)||(!like&&st===-1)){saveL();toast(like?'Aus der Gefällt mir-Liste entfernt':'Aus der Gefällt nicht-Liste entfernt');return 0}
  const o={n:it.n,s:it.s||'',o:it.o||'',p:it.p,t:Date.now()};if(it.eid)o.eid=it.eid;(like?liked:disliked).push(o);saveL();toast(like?'👍 Zur Gefällt mir-Liste':'👎 Zur Gefällt nicht-Liste');return like?1:-1}
function rankOf(list){let r=0,last=null;const cnt={},seen={};list.forEach(it=>{const p=+it.p||0;if(p!==last){r++;last=p}it.pl=r;cnt[r]=(cnt[r]||0)+1});list.forEach(it=>{seen[it.pl]=(seen[it.pl]||0)+1;it.an=cnt[it.pl]>1?cnt[it.pl]:0});return list}
function rankBadge(it){return`<span class="abr${it.an?' tie':''}"><span>${it.an?it.pl+'. ':''}<span>Platz</span>${it.an?'':' '+it.pl}</span>${it.an?`<small>${it.an} <span>Anbieter</span></small>`:''}</span>`}
function voteBtns(it,i){const st=likeState(it);return`<div class="vb"><button type="button" class="btn vt lk${st===1?' on':''}" data-vl="${i}" aria-pressed="${st===1}">${st===1?'✓':'👍'} <span>Gefällt mir</span></button><button type="button" class="btn vt dk${st===-1?' on':''}" data-vd="${i}" aria-pressed="${st===-1}">${st===-1?'✓':'👎'} <span>Gefällt nicht</span></button></div>`}
function paintVotes(root,items){root.querySelectorAll('[data-ri]').forEach(el=>{const it=items[el.dataset.ri];if(!it)return;const st=likeState(it);el.classList.toggle('liked',st===1);el.classList.toggle('disliked',st===-1);el.classList.toggle('faved',inMerk(it));const vb=el.querySelector('.vb');if(vb)vb.outerHTML=voteBtns(it,el.dataset.ri)});bindVotes(root,items);const lb=$('#lbar');if(lb){lb.outerHTML=lbar();bindLbar(root)}}
function bindVotes(root,items){root.querySelectorAll('[data-vl],[data-vd],[data-vf]').forEach(b=>b.onclick=e=>{e.stopPropagation();e.preventDefault();if(b.hasAttribute('data-vf')){const f=items[b.dataset.vf];if(f){toggleMerk(f);paintVotes(root,items)}return}const like=b.hasAttribute('data-vl');const it=items[like?b.dataset.vl:b.dataset.vd];if(!it)return;toggleVote(it,like);paintVotes(root,items)})}
function abBuyable(x){try{const p=abProdOf(x);if(!p||!p.eid)return true;const e=getE().find(y=>y.id==p.eid);if(!e)return true;const st=(e.f&&e.f.status)||'';return st!=='Verkauft'&&st!=='Reserviert'}catch(_){return true}}function abAddChecked(L){if(abCartNeedLogin())return;const sel=L.filter(x=>x.ck);let added=0,skipped=[];sel.forEach(x=>{if(!abBuyable(x)){skipped.push(x.n||'?');return}added+=add(x,1,{quiet:true})||0});if(added)save();let msg=added?(added===1?'1 Artikel in den Warenkorb':added+' Artikel in den Warenkorb'):'Keine Artikel hinzugefügt';if(skipped.length)msg+=' · '+skipped.length+' nicht verfügbar: '+skipped.slice(0,2).join(', ')+(skipped.length>2?' …':'');toast(msg);if(added)renderTabs();return added}function abSelBtns(done,n){const all=n>0&&done===n;return`<div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><button type="button" class="btn g" id="allc" ${done?'':'disabled'}>Auswahl in den Warenkorb (${done})</button><button type="button" class="btn s" id="selall">${all?'Auswahl aufheben':'Alle auswählen'}</button></div>`}function abBindSel(L,arr,saveFn,rerender){const ac=$('#allc');if(ac)ac.onclick=()=>{if(!L.some(x=>x.ck))return;abAddChecked(L)};const sa=$('#selall');if(sa)sa.onclick=()=>{const all=L.length>0&&L.every(x=>!!x.ck);L.forEach(x=>{const it=arr[x.j];if(!it)return;if(all)delete it.ck;else it.ck=1});saveFn();rerender()}}
function abMerkBtn(it,j,key){const on=inMerk(it);return`<button type="button" class="btn s abm${on?' on':''}" data-${key}="${j}" aria-pressed="${on?'true':'false'}" aria-label="${on?'Aus den Favoriten entfernen':'Zu den Favoriten'}" title="${on?'Aus den Favoriten entfernen':'Zu den Favoriten'}">${on?'★':'☆'}</button>`}function abBindMerk(root,arr,key,rerender){root.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const it=arr[b.getAttribute('data-'+key)];if(!it)return;toggleMerk(it);rerender()})}
function showLikeList(){const v=$('#view'),L=rankOf(liked.map((x,j)=>Object.assign({},x,{j})).sort(abPC));
  const tot=L.reduce((a,x)=>a+(+x.p||0),0),open=L.filter(x=>!x.ck).reduce((a,x)=>a+(+x.p||0),0),done=L.filter(x=>x.ck).length;
  v.innerHTML=lbar()+`<div class="card" id="lview"><button class="btn s" id="lback" style="margin-bottom:8px">← Zurück</button><h3>‘Gefällt mir’-Liste</h3><p class="abhint">Zum Abhaken beim Einkaufen – günstigster Preis zuerst.</p>`+(L.length?`<div class="abchk">`+L.map(x=>`<label class="abci${x.ck?' done':''}"><input type="checkbox" data-ck="${x.j}" ${x.ck?'checked':''}>${rankBadge(x)}<span class="abcn">${abTitleHtml(x.eid,x.n)}<small>${esc([x.s,x.o].filter(Boolean).join(', '))}</small></span><b>${abPriceHtml(x)}</b>${abMerkBtn(x,x.j,'um')}<button type="button" class="btn s abx" data-ul="${x.j}" aria-label="Entfernen">✕</button></label>`).join('')+`</div><div class="abtot"><div><span>Abgehakt</span><b>${done} / ${L.length}</b></div><div><span>Noch offen</span><b>${eur0(open)}</b></div><div class="g"><span>Gesamt</span><b>${eur(tot)}</b></div></div>${abSelBtns(done,L.length)}`:'<p>Noch keine Einträge.</p>')+'</div>';
  bindLbar(v);$('#lback').onclick=()=>{$('#q').value.trim()?rankSearch():(tab='Marktplatz',render())};
  v.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{const x=liked[c.dataset.ck];if(x){x.ck=c.checked?1:0;saveL()}showLikeList()});
  v.querySelectorAll('[data-ul]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();liked.splice(b.dataset.ul,1);saveL();toast('Aus der Gefällt mir-Liste entfernt');showLikeList()});
  abBindMerk(v,liked,'um',showLikeList);abBindSel(L,liked,saveL,showLikeList)}


const AB_DAY={de:{one:'Tag',other:'Tage'},en:{one:'day',other:'days'},es:{one:'día',other:'días'},fr:{one:'jour',other:'jours'},it:{one:'giorno',other:'giorni'},pt:{one:'dia',other:'dias'},tr:{other:'gün'},ru:{one:'день',few:'дня',many:'дней',other:'дня'},zh:{other:'天'},ja:{other:'日'},ko:{other:'일'},ar:{zero:'يوم',one:'يوم',two:'يومان',few:'أيام',many:'يومًا',other:'يوم'},fa:{other:'روز'},ur:{other:'دن'},hi:{other:'दिन'},bn:{other:'দিন'},pa:{other:'ਦਿਨ'},mr:{one:'दिवस',other:'दिवस'},te:{one:'రోజు',other:'రోజులు'},ta:{one:'நாள்',other:'நாட்கள்'},vi:{other:'ngày'},jv:{other:'dina'},gu:{other:'દિવસ'}};
function abDays(n){const L=(typeof uiLang!=='undefined'&&AB_DAY[uiLang])?uiLang:'de',F=AB_DAY[L];let c='other';try{c=new Intl.PluralRules(L==='jv'?'id':L).select(+n)}catch(e){}if(L==='ar'&&c==='two')return F.two;return n+' '+(F[c]||F.other)}
function abDaysH(n){return`<span class="abd" data-noi18n data-n="${+n}">${esc(abDays(+n))}</span>`}
function abDaysRefresh(){document.querySelectorAll('.abd[data-n]').forEach(e=>{e.textContent=abDays(+e.dataset.n)})}
const eur0=n=>(+n===0?((typeof uiLang!=='undefined'&&uiLang!=='de')?new Intl.NumberFormat(uiLoc(),{style:'currency',currency:'EUR'}).format(0):'0,00 €'):eur(n));
let abF='all',abLastQ=null,abSort='p';
function lzDays(x){const s=String(x||'').trim().toLowerCase();if(!s||s==='keine angabe')return null;if(/(?:^|[^a-zäöüß])(?:sofort|abholung|abholbereit|express|heute|today)(?:$|[^a-zäöüß])/i.test(s)&&!/\d/.test(s))return 0;const m=s.match(/\d+/);return m?+m[0]:null}
function lzOf(x){if(x.eid){const u=userProds().find(y=>y.eid==x.eid);if(u)return u.lz}return x.lz!=null?x.lz:null}
/* --- r45 Uber Direct ETAs for 🚚 Lieferung (test/estimate; no invented times) --- */
const AB_UD_DROP_KEY='ab_ud_drop';
const AB_UD_QC_KEY='ab_ud_qc';
const AB_UD_TTL_MS=15*60*1000;
const AB_UD_BATCH_MAX=12;
let abUdMem={},abUdInflight=null,abUdIO=null,abUdPending=new Set();
function abUdNow(){return Date.now()}
function abUdDropRaw(){const a=typeof abAddrSelected==='function'?abAddrSelected():null;return (a&&typeof abAddrRaw==='function'&&abAddrRaw(a))||''}
function abUdParse(raw){
  const s=String(raw==null?'':raw).replace(/\s+/g,' ').trim();
  if(!s)return {error:'empty'};
  let m=s.match(/^(\d{5})(?:\s*,\s*|\s+)(.+)$/);
  if(m)return {zip:m[1],city:m[2].trim(),raw:s};
  m=s.match(/^(\d{5})$/);
  if(m)return {zip:m[1],raw:s};
  m=s.match(/^(.+?),\s*(\d{5})\s*,?\s*(.*)$/);
  if(m)return {street:m[1].trim(),zip:m[2],city:(m[3]||'').trim(),raw:s};
  m=s.match(/^(.+?)\s+(\d{5})\s+(.+)$/);
  if(m)return {street:m[1].trim(),zip:m[2],city:m[3].trim(),raw:s};
  if(/^\p{L}[\p{L}\s.'-]{2,}$/u.test(s))return {city:s,raw:s};
  if(s.length>=4)return {street:s,raw:s};
  return {error:'short'};
}
const AB_ADDR_KEY='ab_addrs';
const AB_ADDR_MAX=10;
let abAddrMem=null;
function abAddrTrim(s,n){return String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,n)}
function abAddrNewId(){return 'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function abAddrFp(a){if(!a)return '';return [a.zip,a.city,a.st,a.hn,a.fn,a.ln].map(x=>abAddrTrim(x,80).toLowerCase()).join('|')}
function abAddrStreet(a){return a?abAddrTrim((a.st||'')+' '+(a.hn||''),92):''}
function abAddrRaw(a){if(!a)return '';const st=abAddrStreet(a),pl=[a.zip||'',a.city||''].filter(Boolean).join(' ');return [st,pl].filter(Boolean).join(', ')}
function abAddrName(a){return a?abAddrTrim((a.fn||'')+' '+(a.ln||''),80):''}
function abAddrLabel(a){if(!a)return '';const nm=abAddrName(a),ln=abAddrRaw(a);return [nm,ln].filter(Boolean).join(' · ')}
function abAddrDrop(a){if(!a)return null;const o={};const st=abAddrStreet(a);if(st)o.street=st;if(a.zip)o.zip=a.zip;if(a.city)o.city=a.city;return (o.street||o.zip||o.city)?o:null}
function abAddrNorm(raw,opts){
  opts=opts||{};
  const fn=abAddrTrim(raw&&raw.fn,40),ln=abAddrTrim(raw&&raw.ln,40);
  const st=abAddrTrim(raw&&raw.st,80),hn=abAddrTrim(raw&&raw.hn,12);
  const zip=String((raw&&raw.zip)||'').replace(/\s+/g,'').trim();
  const city=abAddrTrim(raw&&raw.city,60);
  if(!opts.loose){
    if(!fn||!ln||!st||!hn||!city)return {error:'required'};
    if(!/^\d{5}$/.test(zip))return {error:'plz'};
  }else{
    if(!zip&&!city&&!st)return {error:'empty'};
    if(zip&&!/^\d{5}$/.test(zip))return {error:'plz'};
  }
  const rec={id:(raw&&raw.id)||abAddrNewId(),fn,ln,st,hn,zip,city,t:+(raw&&raw.t)||Date.now()};
  return {ok:true,rec};
}
function abAddrCleanList(list){
  const out=[],seen=new Set();
  (Array.isArray(list)?list:[]).forEach(x=>{
    if(!x||typeof x!=='object')return;
    const n=abAddrNorm(x,{loose:true});
    if(!n.ok)return;
    const r=n.rec;
    if(typeof x.id==='string'&&x.id)r.id=String(x.id).slice(0,40);
    const fp=r.id||abAddrFp(r);
    if(seen.has(fp))return;seen.add(fp);out.push(r);
  });
  return out.slice(0,AB_ADDR_MAX);
}
function abAddrEmpty(){return {list:[],def:'',sel:''}}
function abAddrFix(st){
  st=st&&typeof st==='object'?st:abAddrEmpty();
  const list=abAddrCleanList(st.list);
  const ids=new Set(list.map(x=>x.id));
  let def=typeof st.def==='string'&&ids.has(st.def)?st.def:'';
  let sel=typeof st.sel==='string'&&ids.has(st.sel)?st.sel:'';
  if(!def&&list.length)def=list[0].id;
  if(!sel)sel=def;
  return {list,def,sel};
}
function abAddrSplitStreet(s){
  s=abAddrTrim(s,92);
  const m=s.match(/^(.*[^\d\s])\s+(\d+[a-zA-Z]?)$/);
  if(m)return {st:m[1].trim(),hn:m[2].trim()};
  return {st:s,hn:''};
}
function abAddrLegacyRaw(){try{const v=JSON.parse(localStorage.getItem(AB_UD_DROP_KEY)||'null');if(v&&typeof v.raw==='string')return v.raw;if(typeof v==='string')return v}catch(_){}return ''}
function abAddrMigrate(st){
  if(st.list.length)return st;
  try{
    if(sessionStorage.getItem('ab_addr_mig')==='1')return st;
  }catch(_){}
  const raw=abAddrLegacyRaw();
  if(!raw||typeof abUdParse!=='function')return st;
  const p=abUdParse(raw);
  if(p.error)return st;
  const sp=abAddrSplitStreet(p.street||'');
  const n=abAddrNorm({fn:'',ln:'',st:sp.st,hn:sp.hn,zip:p.zip||'',city:p.city||''},{loose:true});
  if(!n.ok)return st;
  st={list:[n.rec],def:n.rec.id,sel:n.rec.id};
  try{sessionStorage.setItem('ab_addr_mig','1')}catch(_){}
  return st;
}
function abAddrReadLS(){
  try{const v=JSON.parse(localStorage.getItem(AB_ADDR_KEY)||'null');if(v&&typeof v==='object')return abAddrFix(v)}catch(_){}
  return abAddrEmpty();
}
function abAddrState(){
  if(abAddrMem)return abAddrMem;
  let st=abAddrReadLS();
  st=abAddrFix(abAddrMigrate(st));
  abAddrMem=st;
  try{localStorage.setItem(AB_ADDR_KEY,JSON.stringify(st))}catch(_){}
  if(st.list.length){
    const a=st.list.find(x=>x.id===st.sel)||st.list[0];
    try{if(typeof abUdDropSaveLegacy==='function')abUdDropSaveLegacy(abAddrRaw(a));else {
      const p=typeof abUdParse==='function'?abUdParse(abAddrRaw(a)):null;
      if(p&&!p.error)localStorage.setItem(AB_UD_DROP_KEY,JSON.stringify({raw:p.raw,zip:p.zip||'',city:p.city||'',street:p.street||'',t:Date.now()}));
    }}catch(_){}
  }
  return abAddrMem;
}
function abAddrPersist(st,sync){
  st=abAddrFix(st);
  abAddrMem=st;
  try{localStorage.setItem(AB_ADDR_KEY,JSON.stringify(st))}catch(_){}
  const a=st.list.find(x=>x.id===st.sel);
  try{
    if(a){
      const raw=abAddrRaw(a),p=typeof abUdParse==='function'?abUdParse(raw):{raw,zip:a.zip,city:a.city,street:abAddrStreet(a)};
      localStorage.setItem(AB_UD_DROP_KEY,JSON.stringify({raw:p.raw||raw,zip:p.zip||a.zip||'',city:p.city||a.city||'',street:p.street||abAddrStreet(a),t:Date.now()}));
    }else localStorage.removeItem(AB_UD_DROP_KEY);
  }catch(_){}
  if(sync!==false){try{if(typeof syncUserPrefs==='function')syncUserPrefs()}catch(_){}}
  return st;
}
function abAddrList(){return abAddrState().list}
function abAddrSelected(){const st=abAddrState();return st.list.find(x=>x.id===st.sel)||null}
function abAddrSetSel(id){const st=abAddrState();if(!st.list.some(x=>x.id===id))return st;st.sel=id;return abAddrPersist(st)}
function abAddrSetDef(id){const st=abAddrState();if(!st.list.some(x=>x.id===id))return st;st.def=id;return abAddrPersist(st)}
function abAddrUpsert(raw){
  const st=abAddrState();
  const editing=raw&&raw.id&&st.list.some(x=>x.id===raw.id);
  if(!editing&&st.list.length>=AB_ADDR_MAX)return {error:'max'};
  const n=abAddrNorm(raw);
  if(!n.ok)return n;
  const rec=n.rec;
  if(editing){st.list=st.list.map(x=>x.id===rec.id?rec:x)}
  else st.list.push(rec);
  st.sel=rec.id;
  if(!st.def||!st.list.some(x=>x.id===st.def))st.def=rec.id;
  abAddrPersist(st);
  return {ok:true,rec};
}
function abAddrRemove(id){
  const st=abAddrState();
  st.list=st.list.filter(x=>x.id!==id);
  if(st.sel===id)st.sel=st.def!==id&&st.list.some(x=>x.id===st.def)?st.def:(st.list[0]?st.list[0].id:'');
  if(st.def===id)st.def=st.list[0]?st.list[0].id:'';
  abAddrPersist(st);
  return st;
}
function abAddrReset(){abAddrMem=null;try{localStorage.removeItem(AB_ADDR_KEY)}catch(_){}try{sessionStorage.removeItem('ab_addr_mig')}catch(_){}}
function abAddrMerge(local,remote){
  const L=abAddrFix(local),R=abAddrFix(remote);
  const byId=new Map();
  R.list.concat(L.list).forEach(a=>{
    const prev=byId.get(a.id);
    if(!prev||(+a.t||0)>=(+prev.t||0))byId.set(a.id,a);
  });
  const seen=new Set(),list=[];
  byId.forEach(a=>{
    const fp=abAddrFp(a);
    if(fp&&seen.has(fp)&&!list.some(x=>x.id===a.id))return;
    if(fp)seen.add(fp);
    list.push(a);
  });
  const ids=new Set(list.map(x=>x.id));
  const def=(L.def&&ids.has(L.def))?L.def:((R.def&&ids.has(R.def))?R.def:(list[0]?list[0].id:''));
  const sel=(L.sel&&ids.has(L.sel))?L.sel:def;
  return abAddrFix({list:list.slice(0,AB_ADDR_MAX),def,sel});
}
function abAddrHasExtra(local,remote){
  const L=abAddrFix(local),R=abAddrFix(remote);
  const rids=new Set(R.list.map(x=>x.id));
  const rfps=new Set(R.list.map(abAddrFp));
  return L.list.some(a=>!rids.has(a.id)&&!rfps.has(abAddrFp(a)))||(L.def&&L.def!==R.def&&L.list.some(x=>x.id===L.def));
}
function abAddrApplyRemote(remote){
  const loc=abAddrState();
  const merged=abAddrMerge(loc,remote);
  const extra=abAddrHasExtra(loc,remote);
  abAddrPersist(merged,false);
  return extra;
}

function abAddrFormHtml(rec,opts){
  rec=rec||{};opts=opts||{};
  const L=(s)=>esc(typeof tr==='function'?tr(s):s);
  const id=opts.id||'abaf';
  return `<form class="abaddrform" id="${id}" action="#" data-edit="${esc(rec.id||'')}">
    <div class="abaddrform-row"><div><label for="${id}-fn">${L('Vorname')}</label><input class="in" id="${id}-fn" name="fn" maxlength="40" autocomplete="given-name" required value="${esc(rec.fn||'')}"></div>
    <div><label for="${id}-ln">${L('Name')}</label><input class="in" id="${id}-ln" name="ln" maxlength="40" autocomplete="family-name" required value="${esc(rec.ln||'')}"></div></div>
    <div class="abaddrform-row"><div style="flex:2 1 10rem"><label for="${id}-st">${L('Straße')}</label><input class="in" id="${id}-st" name="st" maxlength="80" autocomplete="address-line1" required value="${esc(rec.st||'')}"></div>
    <div style="flex:1 1 5rem"><label for="${id}-hn">${L('Hausnummer')}</label><input class="in" id="${id}-hn" name="hn" maxlength="12" autocomplete="address-line2" required value="${esc(rec.hn||'')}"></div></div>
    <div class="abaddrform-row"><div style="flex:1 1 6rem"><label for="${id}-zip">${L('Postleitzahl')}</label><input class="in" id="${id}-zip" name="zip" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" required value="${esc(rec.zip||'')}"></div>
    <div style="flex:2 1 8rem"><label for="${id}-city">${L('Ort')}</label><input class="in" id="${id}-city" name="city" maxlength="60" autocomplete="address-level2" required value="${esc(rec.city||'')}"></div></div>
    <p class="abaddrform-err" hidden></p>
    <div class="abudrow"><button type="submit" class="btn s">${L('Adresse speichern')}</button><button type="button" class="btn s" data-addr-cancel>${L('Abbrechen')}</button></div>
  </form>`;
}
function abAddrReadForm(form){
  const g=n=>(form.elements[n]&&form.elements[n].value)||'';
  return {id:form.dataset.edit||'',fn:g('fn'),ln:g('ln'),st:g('st'),hn:g('hn'),zip:g('zip'),city:g('city')};
}
function abAddrFormErr(form,code){
  const el=form.querySelector('.abaddrform-err');
  const msg=code==='plz'?tr('Bitte eine gültige Postleitzahl (5 Ziffern) angeben.'):code==='max'?tr('Maximal 10 Adressen.'):tr('Bitte alle Felder ausfüllen.');
  if(el){el.hidden=false;el.textContent=msg}
  if(typeof toast==='function')toast(msg);
}
function abAddrCardHtml(a,st,opts){
  opts=opts||{};
  const on=st.sel===a.id,isDef=st.def===a.id;
  const nm=abAddrName(a),ln=abAddrRaw(a);
  const ops=opts.ops!==false;
  return `<div class="abaddrcard${on?' on':''}" role="option" aria-selected="${on?'true':'false'}" data-addr="${esc(a.id)}" tabindex="0">
    <div class="abaddrcard-main">
      <span class="abaddrcard-nm">${nm?esc(nm):esc(ln||tr('Adresse'))}${isDef?`<span class="abaddrbadge">${esc(tr('Standard'))}</span>`:''}</span>
      ${nm&&ln?`<span class="abaddrcard-ln">${esc(ln)}</span>`:''}
      ${ops?`<div class="abaddrcard-ops">
        ${!isDef?`<button type="button" class="btn s" data-addr-def="${esc(a.id)}">${esc(tr('Als Standard festlegen'))}</button>`:''}
        <button type="button" class="btn s" data-addr-ed="${esc(a.id)}">${esc(tr('Adresse bearbeiten'))}</button>
        <button type="button" class="btn s" data-addr-del="${esc(a.id)}">${esc(tr('Adresse löschen'))}</button>
      </div>`:''}
    </div>
  </div>`;
}
function abAddrPickerHtml(opts){
  opts=opts||{};
  const st=abAddrState();
  const showForm=!!opts.form;
  const rec=opts.edit||null;
  let html=`<div class="abaddrbox" data-noi18n="">`;
  html+=`<p class="abudlab">${esc(tr('Gewählte Adresse'))}</p>`;
  if(st.list.length){
    html+=`<div class="abaddrlist" role="listbox" aria-label="${esc(tr('Gewählte Adresse'))}">`+st.list.map(a=>abAddrCardHtml(a,st,{ops:opts.ops!==false})).join('')+`</div>`;
  }else{
    html+=`<p class="abaddrman-empty">${esc(tr('Keine Adresse gespeichert'))}</p>`;
  }
  if(showForm)html+=abAddrFormHtml(rec,{id:opts.formId||'abaf'});
  else html+=`<button type="button" class="btn s abaddrplus" data-addr-add>${esc(tr('+ Adresse hinzufügen'))}</button>`;
  html+=`</div>`;
  return html;
}
function abAddrAfterChange(){
  try{if(window._abUdList&&typeof abUdWatch==='function')abUdWatch(window._abUdList)}catch(_){}
  try{
    const needSort=typeof abLF!=='undefined'&&abLF&&abLF.s==='lz';
    if(needSort&&typeof render==='function'){render();return}
    if(window._abUdList&&typeof abUdPaintBadges==='function')abUdPaintBadges(window._abUdList);
    if(window._abUdList&&typeof abUdRefresh==='function')abUdRefresh(window._abUdList);
  }catch(_){}
}
function abAddrBindPicker(root,onMut){
  if(!root)return;
  const go=()=>{if(typeof onMut==='function')onMut();abAddrAfterChange()};
  root.querySelectorAll('.abaddrcard').forEach(card=>{
    const pick=ev=>{
      if(ev.target.closest&&ev.target.closest('button'))return;
      ev.preventDefault();
      abAddrSetSel(card.getAttribute('data-addr'));
      go();
    };
    card.onclick=pick;
    card.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick(ev)}};
  });
  root.querySelectorAll('[data-addr-def]').forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();abAddrSetDef(b.getAttribute('data-addr-def'));if(typeof toast==='function')toast(tr('Standardadresse festgelegt'));go()});
  root.querySelectorAll('[data-addr-del]').forEach(b=>b.onclick=ev=>{
    ev.preventDefault();ev.stopPropagation();
    if(!confirm(tr('Diese Adresse wirklich löschen?')))return;
    abAddrRemove(b.getAttribute('data-addr-del'));
    if(typeof toast==='function')toast(tr('Adresse gelöscht'));
    go();
  });
  root.querySelectorAll('[data-addr-ed]').forEach(b=>b.onclick=ev=>{
    ev.preventDefault();ev.stopPropagation();
    const id=b.getAttribute('data-addr-ed');
    const rec=abAddrList().find(x=>x.id===id);
    if(typeof onMut==='function')onMut({form:true,edit:rec});
  });
  const add=root.querySelector('[data-addr-add]');
  if(add)add.onclick=ev=>{ev.preventDefault();ev.stopPropagation();if(typeof onMut==='function')onMut({form:true,edit:null})};
  const form=root.querySelector('form.abaddrform');
  if(form){
    const cancel=form.querySelector('[data-addr-cancel]');
    if(cancel)cancel.onclick=ev=>{ev.preventDefault();ev.stopPropagation();if(typeof onMut==='function')onMut({form:false})};
    form.onsubmit=ev=>{
      ev.preventDefault();ev.stopPropagation();
      const r=abAddrUpsert(abAddrReadForm(form));
      if(!r.ok){abAddrFormErr(form,r.error);return}
      if(typeof toast==='function')toast(tr('Adresse gespeichert'));
      if(typeof onMut==='function')onMut({form:false});
      abAddrAfterChange();
    };
  }
}
function openAddrManage(opts){
  opts=opts||{};
  if(!curUser){openAuth(typeof tr==='function'?tr('Bitte melde dich an, um Adressen zu verwalten.'):'Bitte melde dich an, um Adressen zu verwalten.');return}
  const {P,head}=abSheet('📍 <span>'+esc(tr('Adressen verwalten'))+'</span>');
  const paint=(st)=>{
    P.innerHTML=head+'<div class="abaddrman">'+abAddrPickerHtml(st||{})+'</div>'+abShipDefHtml();
    $('#ax').onclick=closeAuth;
    abAddrBindPicker(P,n=>paint(n||{}));
    abShipDefBind(P);
  };
  paint(opts);
}
function abUdDropReady(){const a=typeof abAddrSelected==='function'?abAddrSelected():null;return !!(a&&typeof abAddrDrop==='function'&&abAddrDrop(a))}
function abUdDropSaveLegacy(raw){const p=abUdParse(raw);if(p.error)return p;try{localStorage.setItem(AB_UD_DROP_KEY,JSON.stringify({raw:p.raw,zip:p.zip||'',city:p.city||'',street:p.street||'',t:abUdNow()}))}catch(_){}return p}
function abUdDropSave(raw){const p=abUdParse(raw);if(p.error)return p;try{const sp=typeof abAddrSplitStreet==='function'?abAddrSplitStreet(p.street||''):{st:p.street||'',hn:''};if(typeof abAddrUpsert==='function'){const r=abAddrNorm({fn:'',ln:'',st:sp.st,hn:sp.hn,zip:p.zip||'',city:p.city||''},{loose:true});if(r.ok){const st=abAddrState();if(!st.list.some(x=>abAddrFp(x)===abAddrFp(r.rec))){if(st.list.length<AB_ADDR_MAX){st.list.push(r.rec);st.sel=r.rec.id;if(!st.def)st.def=r.rec.id;abAddrPersist(st)}else{st.sel=st.list[0].id;abAddrPersist(st)}}}}abUdDropSaveLegacy(p.raw)}catch(_){}return p}
function abUdDropObj(){const a=typeof abAddrSelected==='function'?abAddrSelected():null;return (a&&typeof abAddrDrop==='function'&&abAddrDrop(a))||null}
function abUdCanon(s){return String(s==null?'':s).normalize('NFC').replace(/\s+/g,' ').trim().toLowerCase()}
function abUdPickupOf(it){
  const o=typeof abOrtOf==='function'?String(abOrtOf(it)||'').replace(/\s+/g,' ').trim():'';
  const z=typeof abPlzOf==='function'?abPlzOf(it):'';
  const id=typeof abListingIdOf==='function'?abListingIdOf(it):'';
  if(!o&&!z&&!id)return null;
  let zip=z,city=o;
  if(!zip&&o){let m=o.match(/^(\d{5})\s+(.+)$/);if(m){zip=m[1];city=m[2].trim()}}
  const raw=[id,zip,city].filter(Boolean).join(' ');
  const rec={raw};
  if(id)rec.listingId=id;
  if(zip)rec.zip=zip;
  if(city)rec.city=city;
  return rec;
}

function abUdPairKey(pickup,drop){
  const pa=pickup&&(pickup.raw||[pickup.street,pickup.zip,pickup.city].filter(Boolean).join(' '));
  const da=drop&&(drop.raw||[drop.street,drop.zip,drop.city].filter(Boolean).join(' '));
  return abUdCanon(pa)+'|'+abUdCanon(da);
}
function abUdQcLoad(){
  if(abUdQcLoad._ok)return;
  abUdQcLoad._ok=true;
  try{const v=JSON.parse(localStorage.getItem(AB_UD_QC_KEY)||'{}');if(v&&typeof v==='object')abUdMem=v}catch(_){abUdMem={}}
}
function abUdQcSave(){
  const now=abUdNow(),out={};
  Object.keys(abUdMem).forEach(k=>{const h=abUdMem[k];if(h&&h.exp>now)out[k]=h});
  abUdMem=out;
  try{localStorage.setItem(AB_UD_QC_KEY,JSON.stringify(out))}catch(_){}
}
function abUdCached(pickup,drop){
  abUdQcLoad();
  const h=abUdMem[abUdPairKey(pickup,drop)];
  if(h&&h.exp>abUdNow()&&h.data)return h.data;
  return null;
}
function abUdPut(pickup,drop,data){
  if(!data)return;
  abUdQcLoad();
  let exp=abUdNow()+AB_UD_TTL_MS;
  const pe=data.expires?Date.parse(data.expires):NaN;
  if(Number.isFinite(pe))exp=Math.min(exp,pe);
  abUdMem[abUdPairKey(pickup,drop)]={exp,data};
  abUdQcSave();
}
function abUdCachedFor(it){
  if(!abUdDropReady())return null;
  const p=abUdPickupOf(it),d=abUdDropObj();
  if(!p||!d)return null;
  return abUdCached(p,d);
}
function abUdDur(it){
  const q=abUdCachedFor(it);
  if(q&&q.ok&&q.duration!=null&&isFinite(+q.duration))return +q.duration;
  return null;
}
function abUdFmtFee(q){
  if(!q||q.ok!==true||q.fee==null||!isFinite(+q.fee))return '';
  const cur=q.currency||'EUR';
  let num;
  try{num=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}).format(+q.fee)}catch(_){num=String((+q.fee).toFixed(2))}
  const s=tr('ab {0} €').split('{0}').join(num);
  return cur==='EUR'?s:s.replace('€',cur);
}
function abUdMinLabel(n){return tr('ca. {0} Min (Uber)').split('{0}').join(String(Math.round(+n)))}

function abBuyerShipGet(){try{const v=localStorage.getItem('ab_buyer_ship');if(v&&['uber','fahrwerk','dhl','hermes'].includes(v))return v}catch(_){}return 'dhl'}
function abBuyerShipSet(v){if(!['uber','fahrwerk','dhl','hermes'].includes(v))return;try{localStorage.setItem('ab_buyer_ship',v)}catch(_){}try{if(window.abVsPreview&&typeof window.abVsPreview.render==='function')window.abVsPreview.render()}catch(_){}}
function abCalcShipQuotes(it){
  const drop=typeof abUdDropObj==='function'?abUdDropObj():null;
  const pick=it&&typeof abUdPickupOf==='function'?abUdPickupOf(it):null;
  const dZip=String((drop&&drop.zip)||'').trim(),pZip=String((pick&&pick.zip)||'').trim();
  const dCity=String((drop&&drop.city)||'').trim().toLowerCase(),pCity=String((pick&&pick.city)||'').trim().toLowerCase();
  const sameZip2=!!(dZip&&pZip&&dZip.slice(0,2)===pZip.slice(0,2));
  const sameCity=!!((dCity&&pCity&&(dCity===pCity||dCity.includes(pCity)||pCity.includes(dCity)))||sameZip2);
  const inBerlin=d=>/^(10|12|13|14)\d{3}$/.test(d.z)||/berlin/i.test(d.c);
  const bothBerlin=inBerlin({z:dZip,c:dCity})&&(!pick||inBerlin({z:pZip,c:pCity}));
  const q=it&&typeof abUdCachedFor==='function'?abUdCachedFor(it):null;
  const pending=!!(pick&&pick.raw&&abUdPending&&abUdPending.has(pick.raw));
  let uberPrice='ab 7,90 €',uberSub=tr('Sofortkurier · ca. 30–50 Min');
  if(q&&q.ok&&q.fee!=null&&isFinite(+q.fee)){
    uberPrice=abUdFmtFee(q);
    uberSub=(q.duration!=null?abUdMinLabel(q.duration):tr('Sofortkurier'))+' · '+tr('Live-Tarif');
  }else if(pending){
    uberPrice=tr('lädt…');
    uberSub=tr('Tarif für deine Adresse wird berechnet…');
  }else if(q&&(q.code==='address_undeliverable'||q.code==='address_undeliverable_limited_couriers')){
    uberPrice=sameCity?'ca. 8,90 €':'ca. 12,90 €';
    uberSub=sameCity?tr('Richtwert Ortskurier · ca. 35–60 Min'):tr('Richtwert Kurier (außerhalb Standardradius)');
  }else if(drop){
    uberPrice=sameZip2?'ab 6,90 €':(sameCity?'ab 8,90 €':'ab 12,90 €');
    uberSub=sameCity?tr('Sofortkurier im selben Ort · ca. 30–50 Min'):tr('Kurier-Schätzung nach PLZ · ca. 45–75 Min');
  }
  let fwPrice=sameZip2?'6,90 €':(bothBerlin||sameCity?'8,90 €':'11,90 €');
  let fwSub=bothBerlin?tr('Fahrradkurier Berlin · ca. 45–90 Min'):(sameCity?tr('Fahrrad-/Ortskurier · ca. 45–90 Min'):tr('Fahrradkurier (Richtwert nach Entfernung)'));
  const sh=it&&typeof abCartShipOf==='function'?abCartShipOf(it):null;
  const lzTxt=(it&&typeof abLieferTimeText==='function'?abLieferTimeText(it,'lz'):'')||'';
  let dhlPrice='5,49 €',hermesPrice='4,50 €';
  if(sh&&sh.payer==='seller'){dhlPrice=tr('Kostenlos');hermesPrice=tr('Kostenlos')}
  else if(sh&&sh.price!=null&&isFinite(+sh.price)&&+sh.price>0){hermesPrice=eur(+sh.price)}
  const dhlSub=tr('DHL Paket mit Sendungsverfolgung')+' · '+(lzTxt||tr('1–3 Werktage'));
  const hermesSub=tr('Hermes Paket / PaketShop')+' · '+(lzTxt||tr('2–4 Werktage'));
  return [
    {id:'uber',icon:'⚡',name:'Uber Direct',price:uberPrice,sub:uberSub},
    {id:'fahrwerk',icon:'🚲',name:'Fahrwerk Fahrradkurier',price:fwPrice,sub:fwSub},
    {id:'dhl',icon:'📦',name:'DHL Paket',price:dhlPrice,sub:dhlSub},
    {id:'hermes',icon:'🚚',name:'Hermes Paket',price:hermesPrice,sub:hermesSub}
  ];
}
function abShipCompareHtml(it){
  if(!abUdDropReady())return '';
  const av=abProdCarriers(it);
  const opts=abCalcShipQuotes(it).filter(o=>av[o.id]);
  const addr=typeof abAddrSelected==='function'?abAddrSelected():null;
  const addrLine=addr&&typeof abAddrRaw==='function'?abAddrRaw(addr):'';
  return `<div class="absc-box" data-noi18n="">
    <p class="absc-hd">${esc(tr('Versandkosten & Kurier für deine Adresse'))}${addrLine?' ('+esc(addrLine)+')':''}:</p>
    <div class="absc-grid" role="list" aria-label="${esc(tr('Verfügbare Versandarten'))}">
      ${opts.map(o=>{
        const live=o.id==='uber'||o.id==='fahrwerk';
        return `<div class="absc-opt absc-info" role="listitem">
          <span class="absc-main">
            <span class="absc-nm"><span>${o.icon} ${esc(o.name)}</span>${live?`<span class="absc-chk">${esc(tr('Live-Tracking'))}</span>`:''}</span>
            <span class="absc-sub">${esc(o.sub)}</span>
          </span>
          <span class="absc-pr">${esc(o.price)}</span>
        </div>`;
      }).join('')}
    </div>
    <p class="absc-note">${esc(tr('Der Verkäufer versendet mit einer der angezeigten Versandarten.'))}</p>
  </div>`;
}
function abBindShipCompare(root,onPick){
  if(!root)return;
  root.querySelectorAll('[data-absc]').forEach(b=>b.onclick=ev=>{
    ev.preventDefault();ev.stopPropagation();
    const id=b.getAttribute('data-absc');
    abBuyerShipSet(id);
    if(typeof onPick==='function')onPick(id);
  });
}

function abUdBar(list){
  if(!(list&&list.length))return '';
  const ready=abUdDropReady();
  return `<div class="abudbar" data-noi18n="">
    <p class="ablzhint">${esc(tr('🚚 Lieferung: schnellste Lieferung zuerst (Uber-Schätzung im Test). Die Zahl rechts vom 🚚 ist der Liefer-Platz. Beispiel: Preis-Platz 2 und 🚚 3 = zweitgünstigstes Angebot, aber drittschnellste Lieferung.'))}</p>
    <div id="abudpicker">`+(typeof abAddrPickerHtml==='function'?abAddrPickerHtml({ops:false,form:false}):'')+(ready?abShipCompareHtml(list[0]):'')+`</div>
    ${ready?'':`<span class="abudnote">${esc(tr('Bitte PLZ oder Adresse angeben, um Lieferzeiten zu sehen.'))}</span>`}
  </div>`;
}
function abUdBind(root,list){
  if(!root)return;
  root.querySelectorAll('[data-abuds]').forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const s=b.dataset.abuds==='lz'?'lz':'p';if(abLF.s===s)return;abLF.s=s;abSaveLF();if(typeof render==='function')render()});
  const box=root.querySelector('#abudpicker');
  const paint=(st)=>{
    if(!box)return;
    const item=(list&&list[0])||(window._abUdList&&window._abUdList[0])||null;
    box.innerHTML=(typeof abAddrPickerHtml==='function'?abAddrPickerHtml(Object.assign({ops:false},st||{})):'')+(abUdDropReady()?abShipCompareHtml(item):'');
    if(typeof abAddrBindPicker==='function')abAddrBindPicker(box,n=>{paint(n||{});});
    abBindShipCompare(box,()=>{paint(st||{});if(typeof window._abLzPopRepaint==='function')window._abLzPopRepaint()});
  };
  window._abUdBarRepaint=()=>paint({});
  if(box)paint({});
  abUdWatch(list);
}
function abUdVisibleItems(list){
  if(!list||!list.length)return [];
  const nodes=[...document.querySelectorAll('.grid.seg-prod .card.abc[data-ri], .rk[data-ri]')];
  const out=[],seen=new Set();
  const vh=window.innerHeight||800;
  nodes.forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.bottom< -40||r.top>vh+80)return;
    const it=list[+el.dataset.ri];
    if(!it||seen.has(el.dataset.ri))return;
    seen.add(el.dataset.ri);out.push(it);
  });
  return out;
}
async function abUdFetchBatch(drop,pickups){
  const norm=pickups.map((p,i)=>({key:p.key||String(i),listingId:p.listingId||undefined,city:p.city||undefined,zip:p.zip||undefined}));
  const body={dropoff:drop,pickups:norm};
  const r=await fetch('/api/delivery/uber/quotes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  if(r.status!==404){const d=await r.json().catch(()=>({}));return {http:r.status,data:d}}
  const results={};
  for(const p of norm){
    const rr=await fetch('/api/delivery/uber/quote',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pickup:p,dropoff:drop})});
    results[p.key]=await rr.json().catch(()=>({ok:false,code:'bad'}));
  }
  return {http:200,data:{ok:true,mode:'test',results,fallback:'single'}};
}
async function abUdRefresh(list){
  if(!abUdDropReady()||!list||!list.length)return;
  if(abUdInflight)return abUdInflight;
  const drop=abUdDropObj();
  if(!drop)return;
  const vis=abUdVisibleItems(list);
  const pool=vis.length?vis:list.slice(0,AB_UD_BATCH_MAX);
  const uniq=[],idx=new Map();
  pool.forEach(it=>{
    const p=abUdPickupOf(it);
    if(!p)return;
    if(abUdCached(p,drop))return;
    const ck=abUdCanon(p.raw);
    if(idx.has(ck))return;
    idx.set(ck,p);uniq.push(p);
  });
  if(!uniq.length)return;
  const batch=uniq.slice(0,AB_UD_BATCH_MAX);
  batch.forEach(p=>abUdPending.add(p.raw));
  abUdPaintBadges(list);
  abUdInflight=(async()=>{
    try{
      const {http,data}=await abUdFetchBatch(drop,batch.map((p,i)=>({...p,key:String(i)})));
      const results=(data&&data.results)||{};
      batch.forEach((p,i)=>{
        const rec=results[String(i)];
        if(rec)abUdPut(p,drop,rec);
        else if(http===429)abUdPut(p,drop,{ok:false,code:'rate_limited'});
      });
    }catch(_){
      /* leave uncached; badges stay dash, never invent */
    }finally{
      batch.forEach(p=>abUdPending.delete(p.raw));
      abUdInflight=null;
      const needSort=abLF.s==='lz';
      if(needSort&&typeof render==='function'){render();return}
      abUdPaintBadges(list);
    }
  })();
  return abUdInflight;
}
function abUdPaintBadges(list){
  if(!list)return;
  const map=abLieferPlatzMap(list);
  document.querySelectorAll('.grid.seg-prod .card.abc[data-ri], .rk[data-ri]').forEach(el=>{
    const it=list[+el.dataset.ri];if(!it)return;
    const btn=el.querySelector('button.ablp');if(!btn)return;
    const tmp=document.createElement('div');tmp.innerHTML=abLieferPlatz(it,list,map);
    const next=tmp.firstElementChild;if(!next)return;
    const wasSrc=abLzPopHide&&abLzPopHide._src===btn;
    btn.replaceWith(next);
    if(wasSrc){abLzPopHide._src=next;next.setAttribute('aria-expanded','true')}
  });
  try{if(typeof window._abLzPopRepaint==='function')window._abLzPopRepaint()}catch(_){}
  try{if(typeof window._abUdBarRepaint==='function')window._abUdBarRepaint()}catch(_){}
}
function abUdWatch(list){
  if(abUdIO){try{abUdIO.disconnect()}catch(_){ }abUdIO=null}
  if(!abUdDropReady()||!list||!list.length)return;
  const run=()=>{abUdRefresh(list)};
  if(typeof IntersectionObserver==='function'){
    abUdIO=new IntersectionObserver(()=>{run()},{root:null,rootMargin:'80px',threshold:0.01});
    document.querySelectorAll('.grid.seg-prod .card.abc[data-ri], .rk[data-ri]').forEach(el=>abUdIO.observe(el));
  }
  run();
  if(!abUdWatch._scroll){
    abUdWatch._scroll=true;
    let t;window.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{if(window._abUdList)abUdRefresh(window._abUdList)},200)},{passive:true});
  }
  window._abUdList=list;
}
function abLieferLz(x){const n=lzOf(x);return (n===0||n>0)?+n:null}
function abLieferPlatzMap(list){
  if(abUdDropReady()&&(list||[]).some(it=>abUdDur(it)!=null)){
    const vals=[...new Set((list||[]).map(abUdDur).filter(n=>n!=null))].sort((a,b)=>a-b);
    const m=new Map();vals.forEach((v,i)=>m.set('u:'+v,i+1));
    return {mode:'uber',m};
  }
  const vals=[...new Set((list||[]).map(abLieferLz).filter(n=>n!=null))].sort((a,b)=>a-b);
  const m=new Map();vals.forEach((v,i)=>m.set('lz:'+v,i+1));
  return {mode:'lz',m};
}
function abLieferPlatz(it,list,map){
  const M=map||abLieferPlatzMap(list);
  let label='🚚 –',tip=tr('Lieferplatz (nach angegebener Lieferzeit)');
  if(M.mode==='uber'){
    const d=abUdDur(it);
    if(d!=null){
      const r=M.m.get('u:'+d);
      label='🚚 '+(r!=null?r+' · ':'')+abUdMinLabel(d);
      tip=tr('Schätzung (Uber Direct Test)');
      const fee=abUdFmtFee(abUdCachedFor(it));
      if(fee)tip=tip+' · '+fee;
    }else if(!abUdPickupOf(it)){
      label='🚚 –';tip=tr('Keine Verkäuferadresse');
    }else{
      const q=abUdCachedFor(it);
      if(q&&(q.code==='address_undeliverable'||q.code==='address_undeliverable_limited_couriers')){
        label='🚚 –';tip=tr('Außerhalb des Lieferradius');
        const n=abLieferLz(it);if(n!=null)tip=tip+' · '+tr('Angegebene Lieferzeit')+': '+(n===0?tr('Sofort / Abholung'):(typeof abDays==='function'?abDays(n):(n+' '+tr('Tage'))));
      }else if(q&&q.ok===false){
        label='🚚 –';tip=tr('Keine Lieferzeit verfügbar');
      }else if(abUdPending.has((abUdPickupOf(it)||{}).raw||'')){
        label='🚚 …';tip=tr('Lieferzeit wird geladen…');
      }else{
        label='🚚 –';tip=tr('Keine Lieferzeit verfügbar');
      }
    }
  }else{
    const n=abLieferLz(it),r=n==null?null:M.m.get('lz:'+n);
    label=r!=null?('🚚 '+r):'🚚 –';
    tip=tr('Lieferplatz (nach angegebener Lieferzeit)');
  }
  return `<button type="button" class="ablp" title="${esc(tip)}" aria-label="${esc(tip)}" aria-haspopup="dialog" aria-expanded="false">${esc(label)}</button>`;
}
function abLzHintShort(){
  const SHORT='🔵 Platz = Preis (günstigster zuerst) · 🚚 = Lieferung (schnellste Lieferung zuerst, Uber-Schätzung im Test)';
  return tr(SHORT);
}
function abLieferLabel(it){
  if(!it)return '';
  const n=String(it.n||'').trim();
  const s=String(it.s||'').trim();
  const o=String(it.o||'').trim();
  if(n&&s)return n+' · '+s;
  return n||s||o||tr('Dieses Angebot');
}
function abLieferRankOf(it,M){
  if(!it||!M)return null;
  if(M.mode==='uber'){const d=abUdDur(it);return d==null?null:M.m.get('u:'+d)}
  const n=abLieferLz(it);return n==null?null:M.m.get('lz:'+n);
}
function abLieferFeeText(it){
  const q=typeof abUdCachedFor==='function'?abUdCachedFor(it):null;
  const fee=typeof abUdFmtFee==='function'?abUdFmtFee(q):'';
  if(fee)return fee;
  try{
    const sh=typeof abCartShipOf==='function'?abCartShipOf(it):null;
    if(sh&&typeof abShipText==='function'){const t=abShipText(sh);if(t)return t}
  }catch(_){}
  return '';
}
function abLieferTimeText(it,mode){
  if(mode==='uber'){
    const d=abUdDur(it);
    if(d!=null)return typeof abUdMinLabel==='function'?abUdMinLabel(d):'';
    return '';
  }
  const n=typeof abLieferLz==='function'?abLieferLz(it):null;
  if(n==null)return '';
  if(n===0)return tr('Sofort / Abholung');
  return typeof abDays==='function'?abDays(n):(n+' '+tr('Tage'));
}
function abLieferPlatz1Items(list,M){
  const out=[],seen=new Set();
  (list||[]).forEach(it=>{
    if(abLieferRankOf(it,M)!==1)return;
    const k=(typeof ik==='function'?ik(it):'')||abLieferLabel(it);
    if(seen.has(k))return;seen.add(k);out.push(it);
  });
  return out;
}
function abLzPopHide(){const b=document.getElementById('ablzpop');if(!b)return;clearTimeout(abLzPopHide._t);if(abLzPopHide._onDoc){document.removeEventListener('pointerdown',abLzPopHide._onDoc,true);abLzPopHide._onDoc=null}if(abLzPopHide._onKey){document.removeEventListener('keydown',abLzPopHide._onKey,true);abLzPopHide._onKey=null}if(abLzPopHide._onRe){window.removeEventListener('resize',abLzPopHide._onRe);window.removeEventListener('scroll',abLzPopHide._onRe,true);abLzPopHide._onRe=null}const src=abLzPopHide._src;b.remove();abLzPopHide._src=null;if(src){src.setAttribute('aria-expanded','false')}}
function abLzPopPos(btn,box){
  const r=btn.getBoundingClientRect(),gap=12,vw=window.innerWidth,vh=window.innerHeight;
  const w=box.offsetWidth,h=box.offsetHeight;
  let place='below',top=r.bottom+gap;
  if(top+h>vh-8&&(r.top-gap-h)>=8){place='above';top=r.top-gap-h}
  if(top<8)top=8;
  if(top+h>vh-8)top=Math.max(8,vh-h-8);
  let left=r.left+r.width/2-w/2;
  if(left+w>vw-8)left=vw-w-8;
  if(left<8)left=8;
  box.style.top=top+'px';box.style.left=left+'px';box.dataset.place=place;
  const cx=r.left+r.width/2;
  let ax=cx-left;
  ax=Math.max(16,Math.min(w-16,ax));
  box.style.setProperty('--abx',ax+'px');
}
function abLzFineHover(){try{return !!(window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches)}catch(_){return false}}
function abLzPopShow(btn,opts){
  if(!btn)return;
  opts=opts||{};
  if(abLzPopHide._src===btn&&document.getElementById('ablzpop'))return;
  abLzPopHide();
  const card=btn.closest('.card.abc[data-ri], .rk[data-ri]');
  const list=window._abUdList||window._abLastList||null;
  const it=card&&list?list[+card.dataset.ri]:null;
  const map=typeof abLieferPlatzMap==='function'?abLieferPlatzMap(list||[]):{mode:'lz',m:new Map()};
  const firsts=abLieferPlatz1Items(list,map);
  const parts=[];
  if(firsts.length){
    parts.push({cls:'ablp1',text:tr('Platz {0}').split('{0}').join('1')});
    const names=[];const fees=[];
    firsts.forEach(x=>{names.push(abLieferLabel(x));const f=abLieferFeeText(x);if(f)fees.push(f)});
    const uniqNames=[...new Set(names.filter(Boolean))];
    parts.push({cls:'ablp1-who',text:uniqNames.join(' · ')});
    const tm=abLieferTimeText(firsts[0],map.mode);
    if(tm){
      let t=tm;
      if(map.mode==='uber')t=t+(tm?' · ':'')+tr('Schätzung (Uber Direct Test)');
      else t=t+(tm?' · ':'')+tr('Lieferplatz (nach angegebener Lieferzeit)');
      parts.push({cls:'',text:t});
    }
    const uniqFees=[...new Set(fees)];
    if(uniqFees.length===1)parts.push({cls:'ablp1-fee',text:uniqFees[0]});
    else if(uniqFees.length>1){
      firsts.forEach(x=>{const f=abLieferFeeText(x);if(f)parts.push({cls:'ablp1-fee',text:abLieferLabel(x)+': '+f})});
    }else{
      parts.push({cls:'ablp-miss',text:tr('Keine Lieferkosten hinterlegt')});
    }
    const myRank=it?abLieferRankOf(it,map):null;
    if(it&&myRank!=null&&myRank!==1){
      const bits=[tr('Dieser Artikel: Platz {0}').split('{0}').join(String(myRank))];
      const tm2=abLieferTimeText(it,map.mode);if(tm2)bits.push(tm2);
      const fee2=abLieferFeeText(it);if(fee2)bits.push(fee2);
      parts.push({cls:'',text:bits.join(' · ')});
    }
  }else{
    parts.push({cls:'ablp-miss',text:tr('Keine Lieferangabe für diesen Artikel')});
  }
  if(!abUdDropReady())parts.push({cls:'',text:tr('Bitte PLZ oder Adresse angeben, um Lieferzeiten zu sehen.')});
  const msg=parts.map(p=>p.text).join('\n');
  const box=document.createElement('div');
  box.id='ablzpop';box.className='ablzpop';box.setAttribute('role','dialog');box.setAttribute('data-noi18n','');box.setAttribute('aria-label',msg);
  const paintHint=()=>{
    const list2=window._abUdList||window._abLastList||null;
    const it2=card&&list2?list2[+card.dataset.ri]:null;
    const map2=typeof abLieferPlatzMap==='function'?abLieferPlatzMap(list2||[]):{mode:'lz',m:new Map()};
    const firsts2=abLieferPlatz1Items(list2,map2);
    const parts2=[];
    if(firsts2.length){
      parts2.push({cls:'ablp1',text:tr('Platz {0}').split('{0}').join('1')});
      const names=[];const fees=[];
      firsts2.forEach(x=>{names.push(abLieferLabel(x));const f=abLieferFeeText(x);if(f)fees.push(f)});
      const uniqNames=[...new Set(names.filter(Boolean))];
      parts2.push({cls:'ablp1-who',text:uniqNames.join(' · ')});
      const tm=abLieferTimeText(firsts2[0],map2.mode);
      if(tm){
        let t=tm;
        if(map2.mode==='uber')t=t+(tm?' · ':'')+tr('Schätzung (Uber Direct Test)');
        else t=t+(tm?' · ':'')+tr('Lieferplatz (nach angegebener Lieferzeit)');
        parts2.push({cls:'',text:t});
      }
      const uniqFees=[...new Set(fees)];
      if(uniqFees.length===1)parts2.push({cls:'ablp1-fee',text:uniqFees[0]});
      else if(uniqFees.length>1){
        firsts2.forEach(x=>{const f=abLieferFeeText(x);if(f)parts2.push({cls:'ablp1-fee',text:abLieferLabel(x)+': '+f})});
      }else{
        parts2.push({cls:'ablp-miss',text:tr('Keine Lieferkosten hinterlegt')});
      }
      const myRank=it2?abLieferRankOf(it2,map2):null;
      if(it2&&myRank!=null&&myRank!==1){
        const bits=[tr('Dieser Artikel: Platz {0}').split('{0}').join(String(myRank))];
        const tm2=abLieferTimeText(it2,map2.mode);if(tm2)bits.push(tm2);
        const fee2=abLieferFeeText(it2);if(fee2)bits.push(fee2);
        parts2.push({cls:'',text:bits.join(' · ')});
      }
    }else{
      parts2.push({cls:'ablp-miss',text:tr('Keine Lieferangabe für diesen Artikel')});
    }
    if(!abUdDropReady())parts2.push({cls:'',text:tr('Bitte PLZ oder Adresse angeben, um Lieferzeiten zu sehen.')});
    return parts2.map(p=>`<p class="ablzpop-t${p.cls?' '+p.cls:''}">${esc(p.text)}</p>`).join('');
  };
  const paintPop=(st)=>{
    const list2=window._abUdList||window._abLastList||null;
    const it2=(card&&list2?list2[+card.dataset.ri]:null)||firsts[0]||null;
    const curBtn=abLzPopHide._src||btn;
    const body=paintHint()+abShipCompareHtml(it2)+`<div class="abaddrpop">`+(typeof abAddrPickerHtml==='function'?abAddrPickerHtml(Object.assign({ops:true},st||{})):'')+`</div>`;
    box.innerHTML=`<span class="ablzpop-arrow" aria-hidden="true"></span><div class="ablzpop-body">${body}</div><button type="button" class="ablzpop-x" aria-label="${esc(tr('Schließen'))}">✕</button>`;
    const x=box.querySelector('.ablzpop-x');if(x)x.onclick=ev=>{ev.preventDefault();ev.stopPropagation();abLzPopHide()};
    const holder=box.querySelector('.abaddrpop');
    if(holder&&typeof abAddrBindPicker==='function')abAddrBindPicker(holder,n=>{paintPop(n||{});abLzPopPos(abLzPopHide._src||btn,box);requestAnimationFrame(()=>abLzPopPos(abLzPopHide._src||btn,box))});
    abBindShipCompare(box,()=>{paintPop(st||{});if(typeof window._abUdBarRepaint==='function')window._abUdBarRepaint()});
    abLzPopPos(curBtn,box);requestAnimationFrame(()=>abLzPopPos(abLzPopHide._src||btn,box));
    if(st&&st.form&&!opts.fromHover){try{const inp=box.querySelector('.abaddrform input');if(inp)inp.focus({preventScroll:true})}catch(_){}}
  };
  window._abLzPopRepaint=()=>{if(document.getElementById('ablzpop'))paintPop({})};
  if(abUdDropReady()&&list)try{abUdRefresh(list)}catch(_){}
  document.body.appendChild(box);
  abLzPopHide._src=btn;btn.setAttribute('aria-expanded','true');
  paintPop({});
  abLzPopHide._onDoc=ev=>{if(box.contains(ev.target)||btn.contains(ev.target))return;abLzPopHide()};
  abLzPopHide._onKey=ev=>{if(ev.key==='Escape'){ev.preventDefault();abLzPopHide()}};
  abLzPopHide._onRe=()=>{if(document.getElementById('ablzpop'))abLzPopPos(btn,box)};
  document.addEventListener('pointerdown',abLzPopHide._onDoc,true);
  document.addEventListener('keydown',abLzPopHide._onKey,true);
  window.addEventListener('resize',abLzPopHide._onRe);
  window.addEventListener('scroll',abLzPopHide._onRe,true);
  if(!opts.fromHover){try{const x=box.querySelector('.ablzpop-x');if(x)x.focus({preventScroll:true})}catch(_){}}
}
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('button.ablp');if(!b||b.closest('#ablzpop'))return;ev.preventDefault();ev.stopPropagation();abLzPopShow(b)},true);
document.addEventListener('pointerover',ev=>{
  if(ev.pointerType&&ev.pointerType!=='mouse'&&ev.pointerType!=='pen')return;
  if(!abLzFineHover())return;
  const b=ev.target.closest&&ev.target.closest('button.ablp');
  if(!b||b.closest('#ablzpop'))return;
  if(abLzPopHide._src===b&&document.getElementById('ablzpop'))return;
  abLzPopShow(b,{fromHover:true});
},true);
document.addEventListener('keydown',ev=>{const b=ev.target.closest&&ev.target.closest('button.ablp');if(!b||(ev.key!=='Enter'&&ev.key!==' '))return;ev.stopPropagation()},true)
function voteBtns(it,i){const st=likeState(it);return`<div class="vb"><button type="button" class="btn vt lk${st===1?' on':''}" data-vl="${i}" aria-pressed="${st===1}">${st===1?'✓':'👍'} <span>Gefällt mir</span></button><button type="button" class="btn vt dk${st===-1?' on':''}" data-vd="${i}" aria-pressed="${st===-1}">${st===-1?'✓':'👎'} <span>Gefällt mir nicht</span></button></div>`}
function toggleVote(it,like){const k=ik(it),st=likeState(it);liked=liked.filter(x=>ik(x)!=k);disliked=disliked.filter(x=>ik(x)!=k);
  if((like&&st===1)||(!like&&st===-1)){saveL();toast(like?'Aus der Gefällt mir-Liste entfernt':'Aus der Gefällt nicht-Liste entfernt');return 0}
  const o={n:it.n,s:it.s||'',o:it.o||'',p:it.p,t:Date.now()};if(it.eid)o.eid=it.eid;if(it.lz!=null)o.lz=it.lz;if(it.zs)o.zs=it.zs;(like?liked:disliked).push(o);saveL();toast(like?'👍 Zur Gefällt mir-Liste':'👎 Zur Gefällt nicht-Liste');return like?1:-1}
function abFmtN(n){n=Math.max(0,Math.floor(+n||0));if(n<1000)return String(n);if(n<1000000){const k=n/1000,r=k>=10?Math.round(k):Math.round(k*10)/10;return String(r).replace(/\.0$/,'')+'K'}const m=n/1000000,r=m>=10?Math.round(m):Math.round(m*10)/10;return String(r).replace(/\.0$/,'')+'M'}
function abActiveCatName(){try{if(abIdea&&abIdea.mode==='k'&&abIdea.v)return String(abIdea.v);const e=$('#cat'),v=e&&e.value||'';if(v&&v!=='News')return String(v)}catch(_){}return''}
function abTabs(items){const nl=items.filter(x=>likeState(x)===1).length,nd=items.filter(x=>likeState(x)===-1).length,nf=items.filter(x=>inMerk(x)).length;const allLab='Alle';return`<div class="abtabs" role="tablist"><button type="button" class="pill${abF=='all'?' on':''}" data-abf="all">${allLab}</button><button type="button" class="pill lk${abF=='like'?' on':''}" data-abf="like">👍 Gefällt mir (${abFmtN(nl)})</button><button type="button" class="pill dk${abF=='dis'?' on':''}" data-abf="dis">👎 Gefällt mir nicht (${abFmtN(nd)})</button><button type="button" class="pill fv${abF=='fav'?' on':''}" data-abf="fav">⭐ Favoriten (${abFmtN(nf)})</button></div>`}
function abApplyF(root,items){root.querySelectorAll('.abres,.grid.seg-prod').forEach(c=>c.dataset.abf=abF);root.querySelectorAll('.rk[data-ri],.card.abc[data-ri]').forEach(el=>{const it=items[+el.dataset.ri];el.classList.toggle('abxf',(abF=='like'||abF=='dis')&&!abShopPass(it))});root.querySelectorAll('.rkg').forEach(g=>{const vis=[...g.querySelectorAll('.rk[data-ri]')].some(el=>!el.classList.contains('abxf')&&(abF=='all'||(abF=='like'&&el.classList.contains('liked'))||(abF=='dis'&&el.classList.contains('disliked'))||(abF=='fav'&&el.classList.contains('faved'))));g.classList.toggle('abxf',!vis)});const n=$('#abnone');if(n){const c=abF=='all'?items.length:items.filter(x=>abShopPass(x)).length;n.hidden=c>0}
  if(abF!='all')root.querySelectorAll('.rk.abhid').forEach(r=>r.classList.remove('abhid'))}
function bindTabs(root,items){root.querySelectorAll('.abtabs [data-abf]').forEach(b=>b.onclick=()=>{abF=b.dataset.abf;if(typeof window._abRepaint==='function')window._abRepaint();else{root.querySelectorAll('.abtabs [data-abf]').forEach(x=>x.classList.toggle('on',x.dataset.abf==abF));abApplyF(root,items)}});abBindFlt(root);abApplyF(root,items)}
function paintVotes(root,items){root.querySelectorAll('[data-ri]').forEach(el=>{const it=items[el.dataset.ri];if(!it)return;const st=likeState(it);el.classList.toggle('liked',st===1);el.classList.toggle('disliked',st===-1);el.classList.toggle('faved',inMerk(it));el.classList.toggle('viewed',abIsViewed(it));const vb=el.querySelector('.vb');if(vb)vb.outerHTML=voteBtns(it,el.dataset.ri)});
  root.querySelectorAll('.abflt').forEach(el=>{if(el.previousElementSibling&&el.previousElementSibling.classList.contains('abtabs'))el.remove()});root.querySelectorAll('.abtabs').forEach(tb=>{const seg=tb.classList.contains('seg-prod');tb.insertAdjacentHTML('afterend',abShopFltH(items));tb.outerHTML=abTabs(items).replace('class="abtabs"',seg?'class="abtabs seg-prod"':'class="abtabs"')});
  bindVotes(root,items);bindTabs(root,items);const lb=$('#lbar');if(lb){lb.outerHTML=lbar();bindLbar(root)}}
function bindVotes(root,items){window._abRepaint=()=>{if(root.isConnected)paintVotes(root,items)};root.querySelectorAll('[data-vl],[data-vd],[data-vf]').forEach(b=>b.onclick=e=>{e.stopPropagation();e.preventDefault();if(b.hasAttribute('data-vf')){const f=items[b.dataset.vf];if(f){toggleMerk(f);paintVotes(root,items)}return}const like=b.hasAttribute('data-vl');const it=items[like?b.dataset.vl:b.dataset.vd];if(!it)return;toggleVote(it,like);paintVotes(root,items)})}
function abReveal(v){const bar=$('#ablive'),rows=[...v.querySelectorAll('#abres .rk')];if(!bar)return;
  if(rows.length<2||abF!='all'||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){bar.classList.add('done');return}
  rows.forEach(r=>r.classList.add('abhid'));let i=0,paused=false,t=null;
  const off=()=>{['wheel','touchstart','keydown'].forEach(n=>window.removeEventListener(n,pause,true))};
  const fin=()=>{clearTimeout(t);off();rows.forEach(r=>{r.classList.remove('abhid')});bar.classList.remove('paused');bar.classList.add('done')};
  const step=()=>{if(!bar.isConnected){off();return}if(paused)return;if(i>=rows.length){fin();return}const r=rows[i++];r.classList.remove('abhid');r.classList.add('abin');r.scrollIntoView({behavior:'smooth',block:'nearest'});t=setTimeout(step,700)};
  function pause(e){if(e&&e.target&&e.target.closest&&e.target.closest('#ablive'))return;if(paused||i>=rows.length)return;paused=true;clearTimeout(t);bar.classList.add('paused')}
  ['wheel','touchstart','keydown'].forEach(n=>window.addEventListener(n,pause,{capture:true,passive:true}));
  $('#abgo').onclick=()=>{if(!paused)return;paused=false;bar.classList.remove('paused');step()};
  $('#abend').onclick=()=>{fin();const l=rows[rows.length-1];if(l)l.scrollIntoView({behavior:'smooth',block:'end'})};
  t=setTimeout(step,250)}
function abLightbox(srcs,k,meta){
  let i=k||0;
  const list=(srcs||[]).filter(Boolean).map(u=>{const media=abCutMediaPath(u)||'',disp=abCutDisplaySrc(u);return{media,disp}});
  if(!list.length)return;
  const prev=document.querySelector('.ablb');if(prev){try{if(window.__abLb&&window.__abLb.close)window.__abLb.close()}catch(_){try{prev.remove()}catch(__){}}}
  const d=document.createElement('div');d.className='ablb';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML=`<div class="ablb-vp"><img alt="Bild" draggable="false" style="background:#fff"></div><p class="ablb-hint" data-noi18n="" hidden>${esc(tr("🖱️ Mausrad: zoomen\n✋ Klicken & ziehen (nach Zoom): Bild bewegen\n⌨️ Strg + Plus: zoomen"))}</p><p class="ablb-hint ablb-hint-touch" data-noi18n="" hidden>${esc(tr("🔍 Mit zwei Fingern zoomen"))}</p><button type="button" class="btn s ablbx" aria-label="Schließen">✕</button>${list.length>1?'<button type="button" class="btn s ablbp" aria-label="Vorheriges Bild">‹</button><button type="button" class="btn s ablbn" aria-label="Nächstes Bild">›</button>':''}`;
  document.body.appendChild(d);
  const im=d.querySelector('img'),vp=d.querySelector('.ablb-vp');
  {let fine=false;try{fine=!!(window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches)}catch(_){}
   const hd=d.querySelector('.ablb-hint:not(.ablb-hint-touch)'),ht=d.querySelector('.ablb-hint-touch');
   if(fine){if(hd)hd.hidden=false}else{if(ht)ht.hidden=false}}
  const n=meta&&meta.n||'',ds=meta&&meta.ds||'',eid=meta&&meta.eid||'';
  const MIN=1,MAX=5,DBL=2.5;
  let scale=1,tx=0,ty=0,closing=false;
  const bodyOv=document.body.style.overflow,htmlOv=document.documentElement.style.overflow;
  document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';
  const cssPt=(x,y)=>{const r=d.getBoundingClientRect(),sx=r.width?d.clientWidth/r.width:1,sy=r.height?d.clientHeight/r.height:1;return{x:(x-r.left)*sx,y:(y-r.top)*sy}};
  const layout=()=>{const vw=vp.clientWidth||d.clientWidth||innerWidth,vh=vp.clientHeight||d.clientHeight||innerHeight,nw=im.naturalWidth||0,nh=im.naturalHeight||0;const fit=(!nw||!nh)?1:Math.min(vw/nw,vh/nh,1);return{vw,vh,nw,nh,dw:nw*fit,dh:nh*fit}};
  const apply=()=>{im.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';d.classList.toggle('zoomed',scale>1.001);d._abz={scale,tx,ty}};
  const clamp=()=>{const L=layout();const maxTx=Math.max(0,(L.dw*scale-L.vw)/2),maxTy=Math.max(0,(L.dh*scale-L.vh)/2);tx=Math.min(maxTx,Math.max(-maxTx,tx));ty=Math.min(maxTy,Math.max(-maxTy,ty));if(scale<=1.001){scale=1;tx=0;ty=0}};
  const zoomAt=(ns,px,py)=>{ns=Math.min(MAX,Math.max(MIN,ns));const L=layout();const lx=(px-L.vw/2-tx)/scale,ly=(py-L.vh/2-ty)/scale;scale=ns;if(scale<=1.001){scale=1;tx=0;ty=0}else{tx=px-L.vw/2-lx*scale;ty=py-L.vh/2-ly*scale;clamp()}apply()};
  const resetZ=()=>{scale=1;tx=0;ty=0;im.style.transition='';apply()};
  const sh=()=>{const it=list[i];if(!it)return;resetZ();im.style.background='#fff';if(it.media)im.setAttribute('data-abmedia',it.media);else im.removeAttribute('data-abmedia');if(n)im.setAttribute('data-abn',n);if(ds)im.setAttribute('data-abds',ds);if(eid)im.setAttribute('data-abeid',eid);im.setAttribute('data-abcut','1');im.removeAttribute('data-abcut-done');im.dataset.abcutFb='';im.src=it.disp;try{abCutBindFallback(d)}catch(_){}};
  const go=dir=>{if(list.length<2)return;i=(i+dir+list.length)%list.length;sh()};
  const unlisten=[];
  const on=(t,ev,fn,opt)=>{t.addEventListener(ev,fn,opt);unlisten.push(()=>t.removeEventListener(ev,fn,opt))};
  const hintEl=d.querySelector('.ablb-hint:not(.ablb-hint-touch)');
  const placeHint=()=>{
    if(!hintEl||hintEl.hidden)return;
    const L=layout();
    if(!L.nw||!L.nh)return;
    const edge=12,imgGap=8,sideMin=180,imgL=(L.vw-L.dw)/2,imgR=imgL+L.dw,imgT=(L.vh-L.dh)/2,imgB=imgT+L.dh;
    const rtl=document.documentElement.dir==='rtl';
    const side=rtl?(imgL-imgGap-edge):(L.vw-imgR-imgGap-edge);
    const xb=d.querySelector('.ablbx');
    const xBottom=xb?Math.ceil(xb.getBoundingClientRect().bottom-d.getBoundingClientRect().top)+8:56;
    hintEl.classList.remove('ablb-hint-bottom');
    hintEl.style.cssText='';
    hintEl.style.width='max-content';
    hintEl.style.maxWidth='none';
    const need=Math.ceil(hintEl.offsetWidth),hh=Math.ceil(hintEl.offsetHeight);
    if(side>=sideMin){
      hintEl.style.top=Math.max(56,xBottom)+'px';
      hintEl.style.bottom='auto';
      hintEl.style.transform='none';
      hintEl.style.width='';
      hintEl.style.maxWidth=Math.floor(side)+'px';
      if(rtl){hintEl.style.left=edge+'px';hintEl.style.right='auto'}
      else{hintEl.style.right=edge+'px';hintEl.style.left='auto'}
    }else{
      hintEl.classList.add('ablb-hint-bottom');
      const bottomG=Math.max(0,L.vh-imgB);
      hintEl.style.top='auto';
      hintEl.style.left='50%';
      hintEl.style.right='auto';
      hintEl.style.transform='translateX(-50%)';
      hintEl.style.width='max-content';
      hintEl.style.maxWidth=Math.min(need,L.vw-2*edge)+'px';
      if(bottomG>=hh+16) hintEl.style.bottom=Math.max(edge,Math.floor((bottomG-hh)/2))+'px';
      else hintEl.style.bottom=edge+'px';
    }
  };
  const placeHintSoon=()=>{placeHint();requestAnimationFrame(placeHint)};
  on(im,'load',placeHintSoon);
  on(window,'resize',placeHintSoon);
  if(im.complete&&im.naturalWidth)placeHintSoon();
  const close=()=>{if(closing)return;closing=true;unlisten.forEach(fn=>{try{fn()}catch(_){}});document.body.style.overflow=bodyOv;document.documentElement.style.overflow=htmlOv;if(window.__abLb&&window.__abLb.el===d)window.__abLb=null;d.remove()};
  const kh=ev=>{if(ev.key==='Escape'){ev.stopPropagation();close()}else if(ev.key==='ArrowRight'&&list.length>1){go(1)}else if(ev.key==='ArrowLeft'&&list.length>1){go(-1)}};
  on(document,'keydown',kh,true);
  d.querySelector('.ablbx').onclick=ev=>{ev.preventDefault();ev.stopPropagation();close()};
  const bp=d.querySelector('.ablbp'),bn=d.querySelector('.ablbn');
  if(bp)bp.onclick=ev=>{ev.preventDefault();ev.stopPropagation();go(-1)};
  if(bn)bn.onclick=ev=>{ev.preventDefault();ev.stopPropagation();go(1)};
  const pts=new Map();
  let mode='none',moved=false,didPinch=false,startX=0,startY=0,startTx=0,startTy=0,startScale=1,pinchD=1,lastTap=0,lastTapX=0,lastTapY=0,ignoreDbl=0;
  const isBtn=t=>!!(t&&t.closest&&t.closest('.ablbx,.ablbp,.ablbn'));
  const allPts=()=>[...pts.values()];
  const mid=()=>{const a=allPts();if(a.length<2)return null;return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}};
  const down=(id,x,y,target)=>{
    if(isBtn(target))return;
    pts.set(id,{x,y});
    if(pts.size>=2){
      const m=mid();if(!m||m.d<8)return;
      mode='pinch';didPinch=true;startScale=scale;pinchD=m.d;
    }else{
      mode=scale>1.001?'pan':'swipe';
      startX=x;startY=y;startTx=tx;startTy=ty;didPinch=false;moved=false;
    }
  };
  const move=(id,x,y)=>{
    if(!pts.has(id))return;
    pts.set(id,{x,y});
    if(pts.size>=2){
      const m=mid();if(!m||m.d<8)return;
      if(mode!=='pinch'){mode='pinch';didPinch=true;startScale=scale;pinchD=m.d}
      if(pinchD<8){pinchD=m.d;startScale=scale;return}
      zoomAt(startScale*(m.d/pinchD),m.x,m.y);
      startScale=scale;pinchD=m.d;
      moved=true;
      return;
    }
    if(mode==='pan'){
      const dx=x-startX,dy=y-startY;
      if(Math.abs(dx)>2||Math.abs(dy)>2)moved=true;
      tx=startTx+dx;ty=startTy+dy;clamp();apply();
    }else if(mode==='swipe'){
      const dx=x-startX,dy=y-startY;
      if(Math.abs(dx)>8||Math.abs(dy)>8)moved=true;
      tx=dx;ty=dy;apply();
    }
  };
  const up=(id,x,y,target)=>{
    if(!pts.has(id))return;
    pts.delete(id);
    if(mode==='pinch'){
      if(pts.size<2){mode=pts.size===1?'pan':'none';if(pts.size===1){const p=allPts()[0];startX=p.x;startY=p.y;startTx=tx;startTy=ty}clamp();apply()}
      return;
    }
    if(pts.size>0)return;
    const dx=x-startX,dy=y-startY;
    const was=mode;mode='none';
    const onTap=()=>{
      const now=Date.now();
      if(now<ignoreDbl)return 'busy';
      if(now-lastTap<320&&Math.hypot(x-lastTapX,y-lastTapY)<36){
        lastTap=0;ignoreDbl=now+400;
        if(scale>1.05)resetZ();else zoomAt(DBL,x,y);
        return 'dbl';
      }
      lastTap=now;lastTapX=x;lastTapY=y;
      return 'tap';
    };
    if(was==='pan'){
      clamp();apply();
      if(!moved)onTap();
      return;
    }
    if(didPinch){clamp();apply();return}
    if(was==='swipe'){
      if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*1.15&&list.length>1){go(dx<0?1:-1);return}
      if(dy>80&&dy>Math.abs(dx)*1.15){close();return}
      resetZ();
      if(!moved){
        const kind=onTap();
        const onImg=target===im||(target&&im.contains&&im.contains(target));
        if(kind==='tap'&&!onImg)close();
      }
    }
  };
  on(d,'touchstart',ev=>{
    if(isBtn(ev.target))return;
    ev.preventDefault();
    for(const t of ev.changedTouches){const p=cssPt(t.clientX,t.clientY);down('t'+t.identifier,p.x,p.y,ev.target)}
  },{passive:false});
  on(d,'touchmove',ev=>{
    ev.preventDefault();
    for(const t of ev.changedTouches){const p=cssPt(t.clientX,t.clientY);move('t'+t.identifier,p.x,p.y)}
  },{passive:false});
  const tend=ev=>{for(const t of ev.changedTouches){const p=cssPt(t.clientX,t.clientY);up('t'+t.identifier,p.x,p.y,ev.target)}};
  on(d,'touchend',tend,{passive:false});
  on(d,'touchcancel',tend,{passive:false});
  on(d,'pointerdown',ev=>{
    if(ev.pointerType==='touch')return;
    if(isBtn(ev.target))return;
    ev.preventDefault();
    try{d.setPointerCapture(ev.pointerId)}catch(_){}
    const p=cssPt(ev.clientX,ev.clientY);down('p'+ev.pointerId,p.x,p.y,ev.target);
  });
  on(d,'pointermove',ev=>{
    if(ev.pointerType==='touch')return;
    if(!pts.has('p'+ev.pointerId))return;
    ev.preventDefault();
    const p=cssPt(ev.clientX,ev.clientY);move('p'+ev.pointerId,p.x,p.y);
  });
  const pend=ev=>{
    if(ev.pointerType==='touch')return;
    if(!pts.has('p'+ev.pointerId))return;
    const p=cssPt(ev.clientX,ev.clientY);up('p'+ev.pointerId,p.x,p.y,ev.target);
  };
  on(d,'pointerup',pend);on(d,'pointercancel',pend);
  on(d,'wheel',ev=>{
    ev.preventDefault();
    const p=cssPt(ev.clientX,ev.clientY);
    const unit=ev.deltaMode===1?16:ev.deltaMode===2?(d.clientHeight||1):1;
    zoomAt(scale*Math.exp(-ev.deltaY*unit*0.0016),p.x,p.y);
  },{passive:false});
  on(d,'dblclick',ev=>{
    if(isBtn(ev.target))return;
    ev.preventDefault();
    if(Date.now()<ignoreDbl)return;
    const p=cssPt(ev.clientX,ev.clientY);
    if(scale>1.05)resetZ();else zoomAt(DBL,p.x,p.y);
  });
  const stopG=ev=>ev.preventDefault();
  on(d,'gesturestart',stopG,{passive:false});
  on(d,'gesturechange',stopG,{passive:false});
  on(d,'gestureend',stopG,{passive:false});
  on(window,'resize',()=>{clamp();apply()});
  im.addEventListener('load',()=>{clamp();apply()});
  window.__abLb={el:d,img:im,get:()=>({scale,tx,ty,i,src:im.currentSrc||im.src,n:list.length}),zoomAt:(s,x,y)=>zoomAt(s,x,y),reset:resetZ,next:()=>go(1),prev:()=>go(-1),close,clamp};
  sh();
}
const AB_SHARE_SVG='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
function abShareCopy(url){const ok=()=>toast('Link kopiert');const old=()=>{try{const ta=document.createElement('textarea');ta.value=url;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,url.length);const r=document.execCommand('copy');ta.remove();if(r)ok();else window.prompt(tr('Teilen'),url)}catch(_){try{window.prompt(tr('Teilen'),url)}catch(__){}}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(ok,old);return}}catch(_){}old()}
function abShareProd(id,name){const url=location.origin+'/#anzeige-'+encodeURIComponent(id),title=String(name||'about-buy.com');
  try{if(navigator.share){navigator.share({title:title,text:title,url:url}).catch(()=>{});return}}catch(_){}abShareCopy(url)}
function abMediaHint(M){M=M||[];const vids=M.filter(m=>m.v).length,pics=M.filter(m=>!m.v).length;if(!vids&&!pics)return'';const lab=vids?(vids===1?'▶ 1 Video':'▶ '+vids+' Videos'):(pics>1?'📷 '+pics+' Fotos':'📷');return `<span class="abmhint">`+lab+`</span>`}
function openProd(id){openProd0(id);const P=$('#fpanel'),e=getE().find(x=>x.id==id&&x.t=='produkt'),it=userProds().find(x=>x.eid==id);if(!P||!e||!it)return;const f=e.f||{};
  const na='<span class="na">keine Angabe</span>',srcs=firmMedia(f).filter(m=>!m.v).map(m=>m.u);
  const head=P.querySelector('.fp-ptitle')||P.querySelector('.fp-body')||P;if(srcs.length)head.insertAdjacentHTML('afterend',`<div class="abheroW"><img class="abhero" ${abCutSrcAttr(srcs[0])} alt="Produktbild" data-abfs="0" data-abcut="1" data-abn="${esc((it&&it.n)||'')}" data-abds="${esc((it&&it.ds)||'')}"><button type="button" class="abfsb" aria-label="Vollbild" title="Vollbild">⛶</button>${abMediaHint(firmMedia(f))}</div>`);
  const facts=`<div class="abfacts"><div><small>Preis</small><b>${abPriceHtml(it)}</b></div><div><small>Zustand</small><b>${f.zustand?`<span>${esc(f.zustand)}</span>`:na}</b></div><div><small>Lieferzeit</small><b>${it.lz!=null?`${abDaysH(it.lz)}`:(f.lieferzeit?esc(f.lieferzeit):na)}</b></div><div><small>📍 Ort</small><b>${(f.ort||f.plz)?esc(abOrtLine(f)):na}</b></div><div><small>Kategorie</small><b>${esc(it.k)}</b></div><div><small>Anbieter</small><b>${e.authorName?abAvImg(e.uid,20,false)+' ':''}${esc(e.authorName||'–')}</b></div></div>`;
  {const _fs=P.querySelector('.abheroW')||head;if(_fs)_fs.insertAdjacentHTML('afterend',facts)}
  {const sh=abShipOf(f);if(sh){const line=`<div class="abship-line" id="abship-line">${esc(abShipText(sh))}</div>`;const fa=P.querySelector('.abfacts');if(fa)fa.insertAdjacentHTML('afterend',line);else{const _h=P.querySelector('.abheroW')||head;if(_h)_h.insertAdjacentHTML('afterend',line)}}}
  const lbMeta={n:(it&&it.n)||'',ds:(it&&it.ds)||'',eid:id||(it&&it.eid)||''};const lbIx=u=>{const k=abCutMediaPath(u)||u;return Math.max(0,srcs.findIndex(s=>(abCutMediaPath(s)||s)===k))};
  P.querySelectorAll('.fgal a').forEach(a=>{const im=a.querySelector('img');if(!im)return;a.onclick=ev=>{ev.preventDefault();abLightbox(srcs,lbIx(im.getAttribute('data-abmedia')||im.getAttribute('src')||''),lbMeta)}});
  const hero=P.querySelector('.abhero');if(hero)hero.onclick=()=>abLightbox(srcs,0,lbMeta);const hfs=P.querySelector('.abfsb');if(hfs)hfs.onclick=ev=>{ev.preventDefault();ev.stopPropagation();abLightbox(srcs,0,lbMeta)};
  {const shH='<button type="button" class="abshb" id="abshb" aria-label="Teilen" title="Teilen">'+AB_SHARE_SVG+'</button>';const hw=P.querySelector('.abheroW');if(hw)hw.insertAdjacentHTML('beforeend',shH);else{const fx=P.querySelector('#fpx');if(fx)fx.insertAdjacentHTML('beforebegin',shH.replace('class="abshb"','class="abshb abshb-top"'))}const shb=P.querySelector('#abshb');if(shb)shb.onclick=ev=>{ev.preventDefault();ev.stopPropagation();abShareProd(id,(it&&it.n)||'')}}
  const abBody=P.querySelector('.fp-body')||P;{const slot=P.querySelector('.abheroW')||P.querySelector('.fp-ptitle')||P.querySelector('.fp-head');if(slot)slot.insertAdjacentHTML('afterend','<div class="abbig" id="abbig"></div>');else abBody.insertAdjacentHTML('beforeend','<div class="abbig" id="abbig"></div>')}const bg=$('#abbig');
  const paint=()=>{const st=likeState(it),fv=inMerk(it);bg.innerHTML=`<button type="button" class="btn abbl${st===1?' on':''}" id="abbl" aria-pressed="${st===1}">${st===1?'✓':'👍'} <span>Gefällt mir</span></button><button type="button" class="btn abbd${st===-1?' on':''}" id="abbd" aria-pressed="${st===-1}">${st===-1?'✓':'👎'} <span>Gefällt mir nicht</span></button><button type="button" class="btn abbf${fv?' on':''}" id="abbf" aria-pressed="${fv}" aria-label="${fv?'Aus den Favoriten entfernen':'Zu den Favoriten'}">${fv?'⭐':'☆'} <span>Favorit</span></button>`;
    $('#abbl').onclick=()=>{toggleVote(it,true);paint();if(window._abRepaint)_abRepaint()};$('#abbd').onclick=()=>{toggleVote(it,false);paint();if(window._abRepaint)_abRepaint()};$('#abbf').onclick=()=>{toggleMerk(it);paint();if(window._abRepaint)_abRepaint()}};paint();let rv=P.querySelector('#abrv');if(!rv){rv=document.createElement('div');rv.id='abrv';rv.className='abrv';(P.querySelector('.fp-body')||P).appendChild(rv)}abReviewsMount(rv,String(id),e.uid||'');try{abCutoutEnhance(P)}catch(_){}}
/* Favoriten-Knopf ueber Erfahrungen/News entfernt: Favoriten stehen jetzt bei den Produkten neben Gefaellt mir / Gefaellt mir nicht */
function lbar(){return''}
function bindLbar(root){(root||document).querySelectorAll('[data-lv]').forEach(a=>a.onclick=()=>showList(a.dataset.lv))}
/* --- SORTIEREN/FILTERN: Lieferzeit-Label Schnellste/Normale (Gefällt mir / Gefällt mir nicht), Zustand-Badge, Preis-Sortierung ohne Preis ans Ende --- */
let _abUC=null;function abU(){if(!_abUC){_abUC=userProds();setTimeout(()=>{_abUC=null},0)}return _abUC}
function abIsFreePrice(s){s=String(s||'').trim().toLowerCase().replace(/\s+/g,' ');if(!s)return true;if(/(?:^|[^a-zäöüß])(?:kostenlos|gratis|umsonst|free|zu\s*verschenken|to\s*verschenken|verschenke|verschenken)(?:$|[^a-zäöüß])/i.test(s))return true;let t=s.replace(/[^\d,.]/g,'');if(!t)return true;if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');const v=parseFloat(t);return isFinite(v)&&v===0}function abNoP(it){if(!it)return true;if(it.eid){const e=getE().find(x=>x.id==it.eid);if(e)return false}return it.p==null||it.p===''||!isFinite(+it.p)}
function abPC(a,b){return abNoP(a)-abNoP(b)||(+a.p||0)-(+b.p||0)}
function abProdOf(x,U){if(!x)return null;U=U||abU();if(x.eid){const u=U.find(y=>y.eid==x.eid);if(u)return u}return U.find(y=>y.n==x.n&&(y.s||'')==(x.s||'')&&(+y.p||0)==(+x.p||0))||null}
function abPZ(x){const p=abProdOf(x);return{img:(p&&p.img)||'',zs:(p&&p.zs)||x.zs||'',n:(p&&p.n)||x.n||'',ds:(p&&p.ds)||'',eid:(p&&p.eid)||x.eid||''}}
function zsB(zs,inl){return zs?`<span class="abzs ${zs=='Neu'?'n':'u'}${inl?' inl':''}">${esc(zs)}</span>`:''}
function abThumb(x){return x.img?`<span class="abth"><img ${abCutSrcAttr(x.img)} alt="${esc(x.n||x.name||'Bild')}" loading="lazy" data-abcut="1" data-abn="${esc(x.n||x.name||'')}" data-abds="${esc(x.ds||'')}" data-abeid="${esc(x.eid||'')}">${abObjBadgeHtml(x.eid)}${zsB(x.zs)}</span>`:zsB(x.zs,1)}
const AB_FK='ab_lf';
try{localStorage.removeItem('ab_myloc');localStorage.removeItem('ab_geoc')}catch(_){}
const abLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(_){return d}};
let abLF=Object.assign({s:'p',lz:0,o:0},abLS(AB_FK,{}));if(abLF.s!='lz')abLF.s='p';if(abLF.lz!='f'&&abLF.lz!='n')abLF.lz=0;if(typeof abLF.o!='string'||!abLF.o)abLF.o=0;delete abLF.r;
function abSaveLF(){try{localStorage.setItem(AB_FK,JSON.stringify(abLF))}catch(_){}}
abSaveLF();
/* Lieferzeit-Label aus f.lieferzeit des Anbieters (erste Zahl, Tage): <=2 => Schnellste, sonst/leer => Normale */
function abFast(x){return x.lz!=null&&isFinite(+x.lz)&&+x.lz<=2}
function abLzCmp(a,b){
  const ad=abUdDur(a),bd=abUdDur(b),am=ad==null,bm=bd==null;
  if(!am||!bm){if(am!=bm)return am-bm;if(ad!=bd)return ad-bd;return abPC(a,b)}
  const an=a.lz==null||!isFinite(+a.lz),bn=b.lz==null||!isFinite(+b.lz);
  if(an!=bn)return an-bn;if(!an&&+a.lz!=+b.lz)return +a.lz-+b.lz;return abPC(a,b);
}
function abPrep(arr,U){return arr.map(x=>{const p=abProdOf(x,U);return Object.assign(x,{zs:(p&&p.zs)||x.zs||'',img:(p&&p.img)||'',lz:lzOf(x)},(!x.eid&&p&&p.eid)?{eid:p.eid}:{})})}
let abOrtMap={},abOpenProdId='';
function abOrtKey(s){return String(s==null?'':s).normalize('NFC').replace(/\s+/g,' ').trim().toLocaleLowerCase('de-DE')}
function abOrtNorm(s){s=String(s==null?'':s).replace(/\s+/g,' ').trim();if(!s)return '';return s.split(/(\s+|-)/).map(w=>{if(!w||/^[\s-]+$/.test(w))return w;const lo=w.toLocaleLowerCase('de-DE');let i=0;for(;i<lo.length;i++){const ch=lo[i],up=ch.toLocaleUpperCase('de-DE');if(up!==ch&&up.length===1)return lo.slice(0,i)+up+lo.slice(i+1)}return lo}).join('')}
function abOrtShow(s){s=String(s==null?'':s).replace(/\s+/g,' ').trim();if(!s)return '';const k=abOrtKey(s);return abOrtMap[k]||abOrtNorm(s)}
function abOrtFix(s){s=String(s==null?'':s).replace(/\s+/g,' ').trim();if(!s)return Promise.resolve(s);return fetch('/api/ort/normalize',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orts:[s]})}).then(r=>r.json()).then(d=>{if(!(d&&d.ok&&d.map))return s;const k=abOrtKey(s);let out=d.map[s];if(!out){for(const x of Object.keys(d.map)){if(abOrtKey(x)===k){out=d.map[x];break}}}if(out){abOrtMap[k]=out;return out}return s}).catch(()=>s)}
function abOrtRepaint(){try{if(typeof render==='function')render()}catch(_){}try{if(abOpenProdId&&document.querySelector('#fsheet.open,#fsheet.show, #fsheet.op'))openProd(abOpenProdId)}catch(_){}}
function abOrtWarm(list){const raw=[];if(Array.isArray(list)&&list.length&&typeof list[0]==='string')list.forEach(s=>{if(s)raw.push(s)});else (typeof getE==='function'?getE():[]).forEach(e=>{const o=e&&e.f&&e.f.ort;if(o)raw.push(String(o))});const uniq=[],seen=new Set();raw.forEach(s=>{const t=String(s||'').replace(/\s+/g,' ').trim(),k=abOrtKey(t);if(t&&!seen.has(k)&&!abOrtMap[k]){seen.add(k);uniq.push(t)}});if(!uniq.length)return Promise.resolve(false);if(abOrtWarm._p)return abOrtWarm._p;abOrtWarm._p=fetch('/api/ort/normalize',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orts:uniq.slice(0,40)})}).then(r=>r.json()).then(d=>{let ch=false;if(d&&d.ok&&d.map){for(const k of Object.keys(d.map)){const out=String(d.map[k]||'').trim();if(!out)continue;const key=abOrtKey(k);if(abOrtMap[key]!==out){abOrtMap[key]=out;ch=true}}}if(ch)abOrtRepaint();return ch}).catch(()=>false).finally(()=>{abOrtWarm._p=null});return abOrtWarm._p}
function abOrtOf(x){if(!x)return '';const id=x.eid||(x.id&&String(x.id).indexOf('u_')==0?String(x.id).slice(2):'');if(id){const e=getE().find(y=>y.id==id);if(e&&e.f)return abOrtShow(e.f.ort||'')}const p=typeof abProdOf==='function'?abProdOf(x):null;if(p&&p.eid){const e=getE().find(y=>y.id==p.eid);if(e&&e.f)return abOrtShow(e.f.ort||'')}return ''}
function abOrtOk(x){const o=abOrtOf(x);if(abLF.o==='-')return !o;if(abLF.o)return o===abLF.o;return true}
function abFS(R){let L=R.filter(x=>{if(abLF.lz=='f'&&!abFast(x))return false;if(abLF.lz=='n'&&!(x.lz!=null&&isFinite(+x.lz)&&!abFast(x)))return false;return abOrtOk(x)});
  return L.slice().sort(abLF.s=='lz'?abLzCmp:abPC)}
function abLzS(x){if(x.lz==null||!isFinite(+x.lz))return `<span class="abdl n">🚚 <span>keine Angabe</span></span>`;if(+x.lz===0)return `<span class="abdl f">🚚 <span>Sofort / Abholung</span></span>`;return abFast(x)?`<span class="abdl f">🚚 <span>${abDays(+x.lz)}</span></span>`:`<span class="abdl n">🚚 <span>${abDays(+x.lz)}</span></span>`}
function abOrtChips(R){const c={};let none=0;R.forEach(x=>{const o=abOrtOf(x);if(!o)none++;else c[o]=(c[o]||0)+1});const ks=Object.keys(c).sort((a,b)=>a.localeCompare(b,'de'));if(!ks.length&&!none)return '';const pill=(v,t)=>`<button type="button" class="pill${String(abLF.o||0)==String(v)?' on':''}" data-ao="${esc(String(v))}">${t}</button>`;let h=`<div class="abfsel" role="group" aria-label="Ort"><span>📍 Ort</span>${pill(0,'Alle')}`;ks.forEach(k=>h+=pill(k,esc(k)+' ('+c[k]+')'));if(none)h+=pill('-','Ohne Ortsangabe');return h+'</div>'}
function abFltH(R,L,shop){const pill=(k,t)=>`<button type="button" class="pill${abLF.s==k?' on':''}" data-as="${k}">${t}</button>`,lzpill=(v,t)=>`<button type="button" class="pill${String(abLF.lz)==String(v)?' on':''}" data-alz="${v}">${t}</button>`;
  let h=`<div class="abflt">`+(shop?'':`<div class="absort"><span>Sortieren</span>:${pill('p','Preis')}${pill('lz','🚚 Schnellste zuerst')}</div>`)+
  `<div class="abfsel" role="group" aria-label="Lieferzeit"><span>🚚 Lieferzeit</span>${lzpill(0,'Alle')}${lzpill('f','Schnelle Lieferung (bis 2 Tage)')}${lzpill('n','Länger (mit Angabe)')}</div>`+abOrtChips(R);
  if(L.length<R.length)h+=`<p class="abhint abcnt2"><span>${L.length} von ${R.length} Einträgen angezeigt</span> <button type="button" class="btn s" id="abfreset">Filter zurücksetzen</button></p>`;
  return h+'</div>'}
function abShopFltH(items){if(abF!='like'&&abF!='dis')return '';const pool=(items||[]).filter(x=>likeState(x)===(abF=='like'?1:-1));const R=abPrep(pool.map(x=>Object.assign({},x)),items||abU());return abFltH(R,abFS(R),true)}
function abShopPass(it){if(!it)return false;if(abF=='like'&&likeState(it)!==1)return false;if(abF=='dis'&&likeState(it)!==-1)return false;if(abF=='fav'&&!inMerk(it))return false;if(abF=='like'||abF=='dis'){const x=Object.assign({},it,{lz:lzOf(it)});if(abLF.lz=='f'&&!abFast(x))return false;if(abLF.lz=='n'&&!(x.lz!=null&&isFinite(+x.lz)&&!abFast(x)))return false;if(!abOrtOk(it))return false}return true}
function abRerender(){const lv=$('#lview');if(lv&&lv.dataset.abl){lv.dataset.abl=='like'?showLikeList():showList('dis');return}if(typeof window._abRepaint==='function')window._abRepaint()}
function abBindFlt(v){v.querySelectorAll('.abflt [data-as]').forEach(b=>b.onclick=()=>{abLF.s=b.dataset.as;abSaveLF();abRerender()});
  v.querySelectorAll('.abflt [data-alz]').forEach(b=>b.onclick=()=>{const z=b.dataset.alz;abLF.lz=z=='f'||z=='n'?z:0;abSaveLF();abRerender()});
  v.querySelectorAll('.abflt [data-ao]').forEach(b=>b.onclick=()=>{const z=b.dataset.ao;abLF.o=(z&&z!=='0')?z:0;abSaveLF();abRerender()});
  const rs=$('#abfreset');if(rs)rs.onclick=()=>{abLF.lz=0;abLF.o=0;abSaveLF();abRerender()}}
function showLikeList(){const v=$('#view'),U=userProds(),R=rankOf(abPrep(liked.map((x,j)=>Object.assign({},x,{j})),U).sort(abPC));const L=abFS(R);
  const tot=L.reduce((a,x)=>a+(+x.p||0),0),open=L.filter(x=>!x.ck).reduce((a,x)=>a+(+x.p||0),0),done=L.filter(x=>x.ck).length;
  v.innerHTML=lbar()+`<div class="card" id="lview" data-abl="like"><button class="btn s" id="lback" style="margin-bottom:8px">← Zurück</button><h3>‘Gefällt mir’-Liste</h3><p class="abhint">Zum Abhaken beim Einkaufen – nach Preis oder schnellster Lieferung sortieren.</p>`+(R.length?abFltH(R,L):'')+(L.length?`<div class="abchk">`+L.map(x=>`<label class="abci${x.ck?' done':''}${(x.img||x.zs)?' hasth':''}"><input type="checkbox" data-ck="${x.j}" ${x.ck?'checked':''}>${rankBadge(x)}${abThumb(x)}<span class="abcn">${abTitleHtml(x.eid,x.n)}<small>${abLzS(x)}</small></span><b>${abPriceHtml(x)}</b>${abMerkBtn(x,x.j,'um')}<button type="button" class="btn s abx" data-ul="${x.j}" aria-label="Entfernen">✕</button></label>`).join('')+`</div><div class="abtot"><div><span>Abgehakt</span><b>${done} / ${L.length}</b></div><div><span>Noch offen</span><b>${eur0(open)}</b></div><div class="g"><span>Gesamt</span><b>${eur(tot)}</b></div></div>${abSelBtns(done,L.length)}`:(R.length?'<p>Keine Einträge für diese Filter.</p>':'<p>Noch keine Einträge.</p>'))+'</div>';
  bindLbar(v);abBindFlt(v);$('#lback').onclick=()=>{$('#q').value.trim()?rankSearch():(tab='Marktplatz',render())};
  v.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{const x=liked[c.dataset.ck];if(x){x.ck=c.checked?1:0;saveL()}showLikeList()});
  v.querySelectorAll('[data-ul]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();liked.splice(b.dataset.ul,1);saveL();toast('Aus der Gefällt mir-Liste entfernt');showLikeList()});
  abBindMerk(v,liked,'um',showLikeList);abBindSel(L,liked,saveL,showLikeList)}
function showList(kind){if(kind=='merk')return showMerk();if(kind=='like')return showLikeList();const v=$('#view'),U=userProds(),R=abPrep(disliked.map((x,j)=>Object.assign({},x,{j})),U).sort(abPC),L=abFS(R),
  row=x=>`<div class="li"><span class="abrow">${abThumb(x)}<span>${abTitleHtml(x.eid,x.n)}<br><small>${abLzS(x)}</small></span></span><span class="row"><b>${abPriceHtml(x)}</b>${abMerkBtn(x,x.j,'dm')}<button class="btn s" data-rs="${x.j}">Wiederherstellen</button></span></div>`;
  v.innerHTML=lbar()+`<div class="card" id="lview" data-abl="dis"><button class="btn s" id="lback" style="margin-bottom:8px">← Zurück</button><h3>‘Gefällt nicht’-Liste</h3>`+(R.length?abFltH(R,L):'')+(L.length?L.map(row).join(''):(R.length?'<p>Keine Einträge für diese Filter.</p>':'<p>Noch keine Einträge.</p>'))+'</div>';
  bindLbar(v);abBindFlt(v);$('#lback').onclick=()=>{$('#q').value.trim()?rankSearch():(tab='Marktplatz',render())};
  abBindMerk(v,disliked,'dm',()=>showList('dis'));
  v.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{disliked.splice(b.dataset.rs,1);saveL();toast('Wiederhergestellt');showList('dis')});try{abCutoutEnhance(v)}catch(_){}}
const MS={new:['Neueste zuerst',(a,b)=>b.t-a.t],old:['Älteste zuerst',(a,b)=>a.t-b.t],pa:['Preis aufsteigend',(a,b)=>(+(a.p==null||a.p===''||!isFinite(+a.p)))-(+(b.p==null||b.p===''||!isFinite(+b.p)))||(+a.p||0)-(+b.p||0)],pd:['Preis absteigend',(a,b)=>(+(b.p==null||b.p===''||!isFinite(+b.p)))-(+(a.p==null||a.p===''||!isFinite(+a.p)))||(+b.p||0)-(+a.p||0)],az:['Name A–Z',(a,b)=>a.n.localeCompare(b.n,'de')]};
function showMerk(){const v=$('#view'),L=merk.map(x=>(x.t=x.t||0,x)).slice().sort(MS[mSort][1]),dt=t=>t?new Date(t).toLocaleString(uiLoc(),{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'–';
v.innerHTML=lbar()+`<div class="card" id="lview"><button class="btn s" id="lback" style="margin-bottom:8px">← Zurück</button><h3>⭐ Favoriten</h3><div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">${Object.keys(MS).map(k=>`<button class="pill ${k==mSort?'on':''}" data-ms="${k}">${MS[k][0]}</button>`).join('')}</div>`+(L.length?L.map(x=>{const j=merk.indexOf(x);return`<div class="li"><span class="abrow">${abThumb(abPZ(x))}<span data-mo="${j}" style="cursor:pointer">${abTitleHtml(x.eid,x.n)}<br><small>${esc(x.s)}${x.o?', '+esc(x.o):''}<br>Hinzugefügt: ${dt(x.t)}</small></span></span><span class="row"><button class="btn r s" data-mr="${j}">Entfernen</button></span></div>`}).join(''):'<p>Noch keine Einträge.</p>')+'</div>';
bindLbar(v);$('#lback').onclick=()=>{$('#q').value.trim()?rankSearch():(tab='Marktplatz',render())};
v.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{mSort=b.dataset.ms;showMerk()});
v.querySelectorAll('[data-mo]').forEach(b=>b.onclick=()=>openDetail(merk[b.dataset.mo],b.closest('.li')));
v.querySelectorAll('[data-mr]').forEach(b=>b.onclick=()=>{merk.splice(b.dataset.mr,1);saveM();toast('Entfernt');showMerk()});try{abCutoutEnhance(v)}catch(_){}}
const AB_CAM_URL='https://www.amazon.de/dp/B01BSNPP7U';
function abCamNoticeHtml(){return `<details class="abcam"><summary>${tr('📷 Video als Beweis aufnehmen')}</summary><p>${tr('Nimm beim Empfang und Öffnen des Pakets immer ein durchgehendes Video auf: Versandetikett sichtbar, ungeöffnete Sendung, Auspacken und Funktion bzw. Mängel des Produkts. Das hilft dir als Nachweis in Streitfällen mit dem Verkäufer im Rahmen der about-buy-Käufergarantie.')}</p><p><a class="abcam-a" href="${AB_CAM_URL}" target="_blank" rel="nofollow sponsored noopener">${tr('📷 Kopfhalterung für Action-Cam bei Amazon kaufen')}</a></p></details>`}
function abStarsTxt(avg,n){const a=Math.round((+avg||0)*10)/10;const s=a.toFixed(1).replace('.',',');return '⭐ '+s+(n?(' ('+n+')'):'')}
const abRvAgg={};
function abOpenReviewsFor(it,card){if(!it)return;if(it.eid){try{openProd(it.eid)}catch(_){return}}else{try{openDetail(it,card)}catch(_){return}}const t0=Date.now();const tick=()=>{const btn=document.getElementById('abrv-write');const box=document.getElementById('abrv')||document.querySelector('#fpanel .abrv,.idetail .abrv');const empty=box&&box.querySelector('.abrv-empty');const loaded=!!(btn||(box&&box.querySelector('.abrv-own,.abrv-form'))||(box&&box.querySelector('h4')&&!(empty&&/Laden/.test(empty.textContent||''))));if(loaded&&(btn||box)){const el=btn||box;try{el.scrollIntoView({behavior:'smooth',block:'center'})}catch(_){try{el.scrollIntoView()}catch(__){}}if(btn){try{btn.focus({preventScroll:true})}catch(_){try{btn.focus()}catch(__){}}}return}if(Date.now()-t0<7000)requestAnimationFrame(tick)};requestAnimationFrame(()=>requestAnimationFrame(tick))}
function abCardRatingHtml(p){
  const pid=abReviewPid(p);
  const empty='<button type="button" class="abcr is-empty" title="Noch keine Bewertungen" aria-label="Bewertungen ansehen">☆ (0)</button>';
  if(!pid)return empty;
  const a=abRvAgg[pid];
  if(a&&(+a.n>0)){const t=abStarsTxt(a.avg,a.n);return '<button type="button" class="abcr" data-rvpid="'+esc(pid)+'" title="'+esc(t)+'" aria-label="Bewertungen ansehen">'+t+'</button>'}
  return '<button type="button" class="abcr is-empty" data-rvpid="'+esc(pid)+'" title="Noch keine Bewertungen" aria-label="Bewertungen ansehen">☆ (0)</button>';
}
function abCardRatingFill(el,a){
  if(!el)return;
  if(a&&(+a.n>0)){const t=abStarsTxt(a.avg,a.n);el.className='abcr';el.textContent=t;el.title=t;el.setAttribute('aria-label','Bewertungen ansehen')}
  else{el.className='abcr is-empty';el.textContent='☆ (0)';el.title='Noch keine Bewertungen';el.setAttribute('aria-label','Bewertungen ansehen')}
}
async function abReviewsHydrate(root){
  if(!root)return;
  const els=[...root.querySelectorAll('.abcr[data-rvpid]')];
  if(!els.length)return;
  els.forEach(el=>{const p=el.getAttribute('data-rvpid');if(Object.prototype.hasOwnProperty.call(abRvAgg,p))abCardRatingFill(el,abRvAgg[p])});
  const pids=[...new Set(els.map(el=>el.getAttribute('data-rvpid')||'').filter(p=>/^[A-Za-z0-9]{6,64}$/.test(p)&&!Object.prototype.hasOwnProperty.call(abRvAgg,p)))];
  if(!pids.length)return;
  try{
    for(let i=0;i<pids.length;i+=80){
      const chunk=pids.slice(i,i+80);
      const r=await fetch('/api/reviews?pids='+encodeURIComponent(chunk.join(',')),{headers:{'Accept':'application/json'}});
      const d=await r.json().catch(()=>({}));
      if(!r.ok||!d||!d.ok||!d.items||typeof d.items!=='object')return;
      chunk.forEach(pid=>{const it=d.items[pid];abRvAgg[pid]={avg:+((it&&it.avg)||0),n:+((it&&it.n)||0)}});
    }
    root.querySelectorAll('.abcr[data-rvpid]').forEach(el=>{const p=el.getAttribute('data-rvpid');if(Object.prototype.hasOwnProperty.call(abRvAgg,p))abCardRatingFill(el,abRvAgg[p])});
  }catch(_){}
}

function abReviewPid(it,e){const p=String((it&&(it.eid||it.id))||(e&&e.id)||'');return /^[A-Za-z0-9]{6,64}$/.test(p)?p:''}
async function abReviewsLoad(pid){
  const r=await fetch('/api/reviews?pid='+encodeURIComponent(pid),{headers:{'Accept':'application/json'}});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d||!d.ok)throw new Error((d&&d.error)||('HTTP '+r.status));
  if(d&&Number.isFinite(+d.n))abRvAgg[pid]={avg:+d.avg||0,n:+d.n};
  return d;
}

async function abReviewsSend(pid,stars,text,media){
  const tok=await getValidToken();if(!tok){openAuth('Bitte melde dich an, um zu bewerten.');return null}
  const name=(curUser&&(curUser.displayName||(curUser.email&&curUser.email.split('@')[0])))||'Nutzer';
  const body={pid,stars,text,name:String(name).slice(0,40)};if(media&&media.length)body.media=media;
  const r=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d||!d.ok)throw new Error((d&&d.error)||('HTTP '+r.status));
  if(d&&Number.isFinite(+d.n))abRvAgg[pid]={avg:+d.avg||0,n:+d.n};
  return d;
}
const ABRV_MAXI=5,ABRV_IMG_MB=10,ABRV_VID_MB=50,ABRV_VID_S=60;
const abRvUrlOk=u=>/^\/media\/[A-Za-z0-9_-]{1,128}\/[A-Za-z0-9]{6,64}$/.test(String(u||''));
async function abRvShrink(f){
  if(!/^image\/(jpeg|png|webp)$/.test(f.type||''))return f;
  const url=URL.createObjectURL(f);
  try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('decode'));i.src=url});
    const w=im.naturalWidth,h=im.naturalHeight,mx=2048;if(!w||!h)return f;if(Math.max(w,h)<=mx&&f.size<=1.5*1024*1024)return f;
    const s=Math.min(1,mx/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));if(!b||b.size>=f.size)return f;
    return new File([b],(f.name||'foto').replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'});
  }catch(_){return f}finally{URL.revokeObjectURL(url)}
}
function abRvVidDur(f){return new Promise(res=>{const v=document.createElement('video'),u=URL.createObjectURL(f);let t=setTimeout(()=>{URL.revokeObjectURL(u);res(NaN)},8000);v.preload='metadata';v.muted=true;v.onloadedmetadata=()=>{clearTimeout(t);const d=v.duration;URL.revokeObjectURL(u);res(d)};v.onerror=()=>{clearTimeout(t);URL.revokeObjectURL(u);res(NaN)};v.src=u})}
async function abRvUpload(items,onp){
  const tok=await getValidToken();if(!tok||!curUser)throw new Error('login');
  const uid=curUser.uid,total=items.reduce((a,x)=>a+x.f.size,0)||1;let done=0;const out=[];
  for(const it of items){
    const f=it.f,rid='rv'+Array.from(crypto.getRandomValues(new Uint8Array(14)),b=>'abcdefghijkmnopqrstuvwxyz23456789'[b%33]).join(''),base='/api/media/'+encodeURIComponent(uid)+'/'+rid;
    const n=Math.ceil(f.size/MED_CHUNK)||1;
    for(let c=0;c<n;c++){const part=f.slice(c*MED_CHUNK,Math.min(f.size,(c+1)*MED_CHUNK));
      const r=await fetch(base+'/'+c,{method:'PUT',headers:{Authorization:'Bearer '+await getValidToken(),'Content-Type':'application/octet-stream'},body:part});
      if(!r.ok)throw new Error('upload');done+=part.size;if(onp)onp(Math.round(done/total*100))}
    const r=await fetch(base+'/done',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await getValidToken()},body:JSON.stringify({type:f.type,size:f.size,name:String(f.name||'').slice(0,120)})});
    const d=await r.json().catch(()=>({}));if(!r.ok||!d.url)throw new Error('upload');
    out.push({url:d.url,type:it.k});
  }
  return out;
}
function abRvLightbox(srcs,k){
  let i=k||0;const list=(srcs||[]).filter(abRvUrlOk);if(!list.length)return;
  const d=document.createElement('div');d.className='abrv-lb';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML=`<img alt=""><button type="button" class="btn s abrv-lbx" aria-label="Schließen">✕</button>${list.length>1?'<button type="button" class="btn s abrv-lbp" aria-label="Vorheriges Bild">‹</button><button type="button" class="btn s abrv-lbn" aria-label="Nächstes Bild">›</button>':''}`;
  document.body.appendChild(d);const im=d.querySelector('img'),sh=()=>{im.src=list[i]};sh();
  const close=()=>{d.remove();document.removeEventListener('keydown',kh,true)};
  const kh=ev=>{if(ev.key==='Escape'){ev.stopPropagation();close()}else if(ev.key==='ArrowRight'&&list.length>1){i=(i+1)%list.length;sh()}else if(ev.key==='ArrowLeft'&&list.length>1){i=(i-1+list.length)%list.length;sh()}};
  document.addEventListener('keydown',kh,true);
  d.onclick=ev=>{if(ev.target.closest('.abrv-lbp')){i=(i-1+list.length)%list.length;sh();return}if(ev.target.closest('.abrv-lbn')){i=(i+1)%list.length;sh();return}if(ev.target===im)return;close()};
}
function abRvStars(n){n=Math.max(0,Math.min(5,Math.round(+n||0)));return '★'.repeat(n)+'☆'.repeat(5-n)}
function abRvItemHtml(r){
  const med=Array.isArray(r.media)?r.media.filter(m=>m&&abRvUrlOk(m.url)):[];
  const imgs=med.filter(m=>m.type==='image'),vids=med.filter(m=>m.type==='video');
  const mh=med.length?`<div class="abrv-media">${imgs.map((m,i)=>`<button type="button" class="abrv-th" data-lb="${i}" aria-label="Foto"><img src="${esc(m.url)}" alt="" loading="lazy"></button>`).join('')}${vids.map(m=>`<video class="abrv-vid" src="${esc(m.url)}" controls playsinline preload="metadata"></video>`).join('')}</div>`:'';
  return `<div class="abrv-item" data-imgs="${esc(JSON.stringify(imgs.map(m=>m.url)))}"><div><span class="abrv-st" aria-label="${+r.stars||0} / 5">${abRvStars(r.stars)}</span> <b>${esc(r.name||'Nutzer')}</b></div>${r.text?`<div>${esc(r.text)}</div>`:''}${mh}<div class="abrv-meta">${r.d?new Date(r.d).toLocaleDateString(uiLoc()):''}</div></div>`;
}
function abRvSummaryHtml(d){
  const rv=Array.isArray(d.reviews)?d.reviews:[];
  const total=Math.max(+d.n||0,rv.length);
  if(!total)return '<p class="abrv-sum">Noch keine Bewertungen</p>';
  const cnt=[0,0,0,0,0,0];rv.forEach(r=>{const s=Math.max(1,Math.min(5,Math.round(+r.stars||0)));cnt[s]++});
  const base=rv.length||1,avg=(+d.avg||0)||(rv.reduce((a,r)=>a+(+r.stars||0),0)/base);
  const avgTxt=(Math.round(avg*10)/10).toLocaleString(uiLoc(),{minimumFractionDigits:1,maximumFractionDigits:1});
  const rows=[5,4,3,2,1].map(s=>{const c=cnt[s],p=Math.round(c/base*100);return `<div class="abrv-row"><span class="abrv-rl" aria-hidden="true">${s} ★</span><span class="abrv-rt" role="img" aria-label="${s} ★: ${c}"><i style="width:${p}%"></i></span><span class="abrv-rc">${c}</span></div>`}).join('');
  return `<div class="abrv-sumbox"><div class="abrv-avg"><span class="abrv-avgn">${avgTxt}</span><span class="abrv-avgs" aria-hidden="true">${abRvStars(avg)}</span><span class="abrv-avgc"><b>${total}</b> <span>${total===1?'Bewertung':'Bewertungen'}</span></span></div><div class="abrv-rows">${rows}</div></div>${total>rv.length?'<p class="abrv-note">Verteilung basiert auf den neuesten Bewertungen (max. 50).</p>':''}`;
}
function abRvListHtml(d){
  const rv=(Array.isArray(d.reviews)?d.reviews:[]).slice().sort((a,b)=>((+b.stars||0)-(+a.stars||0))||((+b.d||0)-(+a.d||0)));
  if(!rv.length)return '<p class="abrv-empty">Noch keine Bewertungen – sei die erste Person.</p>';
  const G=[['up','👍','Gefällt mir',r=>r.stars>=4],['mid','😐','Neutral',r=>Math.round(r.stars)===3],['down','👎','Gefällt mir nicht',r=>r.stars<=2]];
  return '<div class="abrv-list">'+G.map(([k,ic,l,f])=>{const it=rv.filter(f);if(!it.length)return '';return `<section class="abrv-grp abrv-g-${k}"><h5>${ic} ${l} (${it.length})</h5>${it.map(abRvItemHtml).join('')}</section>`}).join('')+'</div>';
}
const ABRV_QUICK='<div class="abrv-quick"><div class="abrv-mbtn"><button type="button" class="btn s" data-mq="pc">📷 Foto aufnehmen</button><button type="button" class="btn s" data-mq="vc">🎥 Video aufnehmen</button><button type="button" class="btn s" data-mq="pu">🖼️ Fotos hochladen</button><button type="button" class="btn s" data-mq="vu">🎞️ Video hochladen</button></div><input type="file" id="abrv-q-pc" accept="image/*" capture="environment" hidden><input type="file" id="abrv-q-vc" accept="video/*" capture="environment" hidden><input type="file" id="abrv-q-pu" accept="image/*" multiple hidden><input type="file" id="abrv-q-vu" accept="video/*" hidden><p class="abrv-hint">Bis zu 5 Fotos (je 10 MB) und 1 Video (max. 60 s, 50 MB).</p></div>';
function abReviewsMount(host,pid,ownerUid){
  if(!host||!pid)return;
  let box=host.querySelector('.abrv');
  if(!box){box=document.createElement('div');box.className='abrv';host.appendChild(box)}
  let pick=0, showForm=false, med=[], pendF=null, pendK='';
  const dropMed=()=>{med.forEach(m=>{try{URL.revokeObjectURL(m.u)}catch(_){}});med=[]};
  const paint=async()=>{
    box.innerHTML='<h4>⭐ Bewertungen</h4><p class="abrv-empty">Laden…</p>';
    let d;try{d=await abReviewsLoad(pid)}catch(ex){box.innerHTML='<h4>⭐ Bewertungen</h4><p class="abrv-empty">Bewertungen gerade nicht verfügbar.</p>';return}
    const mine=!!(curUser&&ownerUid&&curUser.uid===ownerUid);
    let action='';
    if(mine){
      action='<p class="abrv-own" role="status">Dieses Angebot ist deins – eigene Angebote können nicht bewertet werden.</p>';
    }else{
      action='<button type="button" class="btn" id="abrv-write" style="width:100%;margin:6px 0 10px">✍️ Bewertung schreiben</button>';
      if(showForm&&curUser){
        action+=`<div class="abrv-form" id="abrv-form"><div class="abrv-stars" id="abrv-stars">${[1,2,3,4,5].map(i=>`<button type="button" data-s="${i}" aria-label="${i} Sterne">⭐</button>`).join('')}</div>
      <textarea id="abrv-text" maxlength="400" placeholder="Kurzer Kommentar (optional)"></textarea>
      <div class="abrv-mbtn"><button type="button" class="btn s" data-mp="pc">📷 Foto aufnehmen</button><button type="button" class="btn s" data-mp="vc">🎥 Video aufnehmen</button><button type="button" class="btn s" data-mp="pu">🖼️ Fotos hochladen</button><button type="button" class="btn s" data-mp="vu">🎞️ Video hochladen</button></div>
      <input type="file" id="abrv-pc" accept="image/*" capture="environment" hidden><input type="file" id="abrv-vc" accept="video/*" capture="environment" hidden><input type="file" id="abrv-pu" accept="image/*" multiple hidden><input type="file" id="abrv-vu" accept="video/*" hidden>
      <p class="abrv-hint">Bis zu 5 Fotos (je 10 MB) und 1 Video (max. 60 s, 50 MB).</p>
      <div class="abrv-prev" id="abrv-prev"></div>
      <button type="button" class="btn p" id="abrv-send">Bewertung senden</button>
      <p class="nfmuted" id="abrv-msg" style="margin:0"></p></div>`;
      }else{action+=ABRV_QUICK}
    }
    box.innerHTML=`<h4>⭐ Bewertungen</h4>${abRvSummaryHtml(d)}${action}${abRvListHtml(d)}`;
    box.querySelectorAll('.abrv-th').forEach(b=>b.onclick=()=>{let l=[];try{l=JSON.parse(b.closest('.abrv-item').dataset.imgs||'[]')}catch(_){}abRvLightbox(l,+b.dataset.lb||0)});
    const write=box.querySelector('#abrv-write');
    if(write)write.onclick=()=>{
      if(!curUser){openAuth('Bitte melde dich an, um zu bewerten.');return}
      if(mine)return;
      showForm=true;paint();
    };
    /* Schnell-Knoepfe unter "Bewertung schreiben": Gast -> Anmeldung; angemeldet -> Datei waehlen, dann oeffnet sich das Formular mit der Auswahl */
    box.querySelectorAll('[data-mq]').forEach(b=>b.onclick=()=>{if(!curUser){openAuth('Bitte melde dich an, um zu bewerten.');return}if(mine)return;const inp=box.querySelector('#abrv-q-'+b.dataset.mq);if(inp){inp.value='';inp.click()}});
    [['pc','image'],['vc','video'],['pu','image'],['vu','video']].forEach(([qid,k])=>{const inp=box.querySelector('#abrv-q-'+qid);if(inp)inp.onchange=()=>{const fl=Array.from(inp.files||[]);if(!fl.length)return;pendF=fl;pendK=k;showForm=true;paint()}});
    const form=box.querySelector('#abrv-form');
    if(form){try{form.scrollIntoView({behavior:'smooth',block:'nearest'});const ta=box.querySelector('#abrv-text');if(ta)ta.focus()}catch(_){}}
    const stars=box.querySelector('#abrv-stars');
    if(stars){stars.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{pick=+b.dataset.s;stars.querySelectorAll('[data-s]').forEach(x=>x.classList.toggle('on',+x.dataset.s<=pick))});if(pick)stars.querySelectorAll('[data-s]').forEach(x=>x.classList.toggle('on',+x.dataset.s<=pick))}
    const msgEl=()=>box.querySelector('#abrv-msg');
    const say=t=>{const m=msgEl();if(m)m.textContent=t?tr(t):''};
    const drawPrev=()=>{const pv=box.querySelector('#abrv-prev');if(!pv)return;
      pv.innerHTML=med.map((m,i)=>`<div class="abrv-pi">${m.k==='image'?`<img src="${m.u}" alt="">`:`<video src="${m.u}" muted playsinline preload="metadata"></video><span class="abrv-pv">🎥</span>`}<button type="button" class="abrv-px" data-rm="${i}" aria-label="Entfernen">✕</button></div>`).join('');
      pv.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const m=med.splice(+b.dataset.rm,1)[0];if(m)try{URL.revokeObjectURL(m.u)}catch(_){}drawPrev()})};
    const addFiles=async(files,want)=>{
      say('');
      for(const f0 of Array.from(files||[])){
        const k=String(f0.type||'').split('/')[0];
        if((k!=='image'&&k!=='video')||(want&&k!==want)){say('Dateityp nicht unterstützt.');continue}
        if(k==='image'){
          if(med.filter(m=>m.k==='image').length>=ABRV_MAXI){say('Maximal 5 Fotos.');break}
          if(f0.size>ABRV_IMG_MB*1024*1024){say('Foto zu groß (max. 10 MB).');continue}
          const f=await abRvShrink(f0);if(f.size>ABRV_IMG_MB*1024*1024){say('Foto zu groß (max. 10 MB).');continue}
          med.push({f,k,u:URL.createObjectURL(f)});
        }else{
          if(med.some(m=>m.k==='video')){say('Nur 1 Video erlaubt.');continue}
          if(f0.size>ABRV_VID_MB*1024*1024){say('Video zu groß (max. 50 MB).');continue}
          const dur=await abRvVidDur(f0);if(dur>ABRV_VID_S+0.5){say('Video zu lang (max. 60 Sekunden).');continue}
          med.push({f:f0,k,u:URL.createObjectURL(f0)});
        }
      }
      drawPrev();
    };
    if(form){
      box.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{const inp=box.querySelector('#abrv-'+b.dataset.mp);if(inp){inp.value='';inp.click()}});
      [['pc','image'],['vc','video'],['pu','image'],['vu','video']].forEach(([id,k])=>{const inp=box.querySelector('#abrv-'+id);if(inp)inp.onchange=()=>addFiles(inp.files,k)});
      drawPrev();
      if(pendF){const fl=pendF,k=pendK;pendF=null;addFiles(fl,k)}
    }
    const send=box.querySelector('#abrv-send');
    if(send)send.onclick=async()=>{
      const msg=msgEl();
      if(!pick){if(msg)msg.textContent=tr('Bitte Sterne wählen (1–5).');return}
      const text=(box.querySelector('#abrv-text')||{}).value||'';
      send.disabled=true;if(msg)msg.textContent=tr('Senden…');
      let up=[];
      try{
        if(med.length){up=await abRvUpload(med,p=>{if(msg)msg.textContent=tr('Medien werden hochgeladen…')+' '+p+' %'});if(msg)msg.textContent=tr('Senden…')}
        await abReviewsSend(pid,pick,text,up);toast('Bewertung gespeichert');pick=0;showForm=false;dropMed();await paint()}
      catch(ex){const e=String(ex&&ex.message||ex);
        if(up.length&&curUser)up.forEach(x=>{const m=String(x.url).match(/^\/media\/([^/]+)\/([A-Za-z0-9]+)$/);if(m&&m[1]===curUser.uid)getValidToken().then(t=>fetch('/api/media/'+m[1]+'/'+m[2],{method:'DELETE',headers:{Authorization:'Bearer '+t}})).catch(()=>{})});
        toast(/login/i.test(e)?'Bitte anmelden':(/own/i.test(e)?'Eigenes Angebot nicht bewertbar':(/rate/i.test(e)?'Zu viele Bewertungen – bitte warten':(/upload/i.test(e)?'Medien-Upload fehlgeschlagen.':'Bewertung fehlgeschlagen'))));if(msg)msg.textContent=e;send.disabled=false}
    };
  };
  paint();
}

function openDetail(it,rk,auto){abMarkViewed(it);if(rk&&rk.classList)rk.classList.add('viewed');const x=Object.assign({col:'#64748b'},it);let face=0;document.querySelectorAll('.idetail').forEach(e=>e.remove());const P=document.createElement('div');P.className='card idetail';P.style.cssText='margin:10px 0;border:2px solid #2563eb';const V=$('#view');(rk&&V.contains(rk))?rk.after(P):V.prepend(P);
P.innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">Produktdetails</h2><span class="row"><button class="btn s" id="dfs" title="Vollbild">⛶ Vollbild</button><button class="btn s" id="dx" aria-label="Schließen">✕</button></span></div><div class="row" style="margin:8px 0">${['Vorderseite','Gebinde','Etikett'].map((f,k)=>`<button class="pill ${k?'':'on'}" data-df="${k}">${f}</button>`).join('')}</div><div id="dv">${vis(x,0)}</div><h3 style="margin:8px 0 2px">${abTitleHtml(x.eid,x.n)}</h3><div style="font-size:14px;color:#555">Anbieter: ${esc(x.s||'–')}<br>Ort: ${esc(x.o||'–')}</div><div class="price" style="font-size:22px;margin:6px 0">${abPriceHtml(x)}</div><div class="row"><button class="btn g" id="dl">👍 Gefällt</button><button class="btn r" id="dd">👎 Gefällt nicht</button></div><div class="abcartrow">${abQtyBox({id:'dcqty',v:1,max:abQtyMax(x),price:+x.p||0})}<span class="abqty-tot">${eur(+x.p||0)}</span><button class="btn" id="dc">In den Warenkorb</button><button class="btn s" id="dm">${inMerk(x)?'✓ In den Favoriten':'⭐ Zu den Favoriten'}</button><div class="abqty-hint"></div></div>${abCamNoticeHtml()}<div class="abrv" id="abrv"></div>`;
if(!auto)P.scrollIntoView({behavior:'smooth',block:'nearest'});if(!auto)P.classList.add('fs');const fsb=P.querySelector('#dfs'),fsU=()=>fsb.textContent=P.classList.contains('fs')?'⤡ Klein':'⛶ Vollbild';fsU();fsb.onclick=()=>{P.classList.toggle('fs');fsU()};const close=()=>{if(P.classList.contains('fs')&&auto){P.classList.remove('fs');fsU()}else P.remove()};P.querySelector('#dx').onclick=close;
P.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{face=+b.dataset.df;P.querySelectorAll('[data-df]').forEach(y=>y.classList.toggle('on',y==b));$('#dv').innerHTML=vis(x,face)});
abQtyBind(P);const dcGo=()=>{if(abCartNeedLogin())return;const r=abQtyApply(P.querySelector('.abqty'));add(it,r.v||1)};P.querySelector('#dc').onclick=dcGo;const dci=P.querySelector('#dcqty');if(dci)dci.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();dcGo()}});P.querySelector('#dm').onclick=e=>{toggleMerk(it);e.target.textContent=inMerk(it)?'✓ In den Favoriten':'⭐ Zu den Favoriten'};const vt=l=>{close();const b=rk&&rk.querySelector(l?'[data-lk]':'[data-dk]');if(b&&document.body.contains(b))b.click();else{decide(it,l);toast(l?'👍 Gemerkt':'👎 Ausgeblendet')}};$('#dl').onclick=()=>vt(true);$('#dd').onclick=()=>vt(false);const _pid=abReviewPid(it);if(_pid)abReviewsMount(P.querySelector('#abrv')||P,_pid,it.uid||''); else {const z=P.querySelector('#abrv');if(z)z.remove()}}
const AB_COL={beige:['beige','creme','crème','cream','sand','ecru','elfenbein','ivory','champagner','taupe','nude','camel','khaki','cappuccino','latte','hellbraun','offwhite','off-white','naturweiß','natur'],braun:['braun','brown','schoko','mokka','cognac','camel','haselnuss','kaffee','taupe','beige'],weiß:['weiß','weiss','white','creme','elfenbein','offwhite','naturweiß'],schwarz:['schwarz','black','anthrazit','graphit'],grau:['grau','grey','gray','anthrazit','silber','silver','taupe','graphit'],blau:['blau','blue','navy','marine','türkis','petrol','azur','himmelblau'],rot:['rot','red','bordeaux','weinrot','burgund','koralle','kirschrot'],grün:['grün','gruen','green','oliv','mint','salbei','tannengrün','khaki'],gelb:['gelb','yellow','senf','zitronengelb','ocker'],rosa:['rosa','pink','rosé','rose','altrosa','magenta','pfirsich'],lila:['lila','violett','purple','flieder','lavendel','aubergine'],orange:['orange','apricot','terrakotta','kupfer'],gold:['gold','golden','messing','champagner'],silber:['silber','silver','chrom']};
const AB_CA={weiss:'weiß',white:'weiß',cream:'beige',creme:'beige','crème':'beige',ecru:'beige',elfenbein:'beige',sand:'beige',taupe:'beige',nude:'beige',camel:'beige',brown:'braun',black:'schwarz',grey:'grau',gray:'grau',blue:'blau',red:'rot',gruen:'grün',green:'grün',yellow:'gelb',pink:'rosa',violett:'lila',purple:'lila',silver:'silber'};
function abColKey(t){t=String(t||'').toLowerCase();for(const p of['hell','dunkel','light','dark'])if(t.startsWith(p)&&t.length>p.length+2){t=t.slice(p.length).replace(/^[-\s]/,'');break}if(AB_COL[t])return t;if(AB_CA[t])return AB_CA[t];const s=t.replace(/(es|er|en|em|e)$/,'');return AB_COL[s]?s:(AB_CA[s]||'')}
function abColVariants(t){const k=abColKey(t);if(!k)return null;const b=AB_COL[k],o=[];b.forEach(w=>{o.push(w,'hell'+w,'dunkel'+w,'hell-'+w,'dunkel-'+w)});o.push('hell','dunkel','light','dark','pastell','natur');return[...new Set(o)]}
const AB_INTENT=[[/^(handy|handys|smartphone|smartphones|mobiltelefon|mobiltelefone|telefon|phone|phones|cellphone|mobile)$/,/(handy|smartphone|mobiltelefon|iphone|galaxy|samsung|pixel|xiaomi|redmi|huawei|oneplus|motorola|nokia|xperia|(^|[^a-z0-9])(s|note)\s?\d{1,2}(\s?(plus|ultra|fe|edge|lite|\+))?($|[^a-z0-9]))/]];
function abIntent(t,text){t=String(t||'').trim().toLowerCase();text=String(text||'').toLowerCase();for(const[qr,tr]of AB_INTENT)if(qr.test(t))return tr.test(text);return false}
function abNz(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss')}
function abLev(a,b,mx){if(Math.abs(a.length-b.length)>mx)return mx+1;const n=b.length;let p2=null,p=[];for(let j=0;j<=n;j++)p.push(j);for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=n;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));if(p2&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])v=Math.min(v,p2[j-2]+1);c.push(v);if(v<lo)lo=v}if(lo>mx)return mx+1;p2=p;p=c}return p[n]}
const AB_INTW=['handy','handys','smartphone','smartphones','mobiltelefon','telefon','phone','phones'];
function abTokOk(t,text,W){if(text.includes(t)||abIntent(t,text))return 2;if(t.length<4)return 0;const mx=t.length>=8?2:1;for(const w of AB_INTW)if(abLev(t,w,1)<=1&&abIntent(w,text))return 1;for(const w of W){if(w.length<3)continue;if(abLev(t,w,mx)<=mx||(w.length>=4&&t.startsWith(w))||w.startsWith(t))return 1}return 0}
function abScore(text,q){q=abNz(q).trim();if(!q)return 1;text=abNz(text);if(text.includes(q))return 3;if(abQM(text,q))return 2;const T=q.split(/[\s,\/]+/).filter(Boolean);if(!T.length)return 0;const W=text.split(/[^a-z0-9+]+/).filter(Boolean);let s=0;for(const t of T){const r=abTokOk(t,text,W);if(!r)return 0;s+=r}return s==2*T.length?2:1}
let abSemSeq=0,abSemMsg={ss:-1,t:''},abSemRes=null;
async function abSemRun(raw,ss){const fail=t=>{if(ss!==abSemSeq)return;abSemMsg={ss,t};const e=document.getElementById('absem');if(e&&e.dataset.ss==String(ss)){e.textContent=t;e.classList.add('off')}};
const qn=raw.trim().slice(0,100);if(qn.length<2)return;
try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),25000);const r=await fetch('/api/search/semantic',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q:qn}),signal:ctl.signal});clearTimeout(tm);const d=await r.json().catch(()=>({}));
if(ss!==abSemSeq||$('#q').value.trim()!==raw)return;
if(!d||d.ok!==true||!Array.isArray(d.hits)){fail(d&&d.reason=='limit'?'Intelligente Suche: Limit erreicht – lokale Ergebnisse':'Intelligente Suche gerade nicht verfügbar – lokale Ergebnisse');return}
const vis=new Set(userProds().map(p=>String(p.eid))),h=new Map();d.hits.slice(0,30).forEach(x=>{if(x&&typeof x.id=='string'&&vis.has(x.id)&&isFinite(+x.score))h.set(x.id,Math.max(0,Math.min(100,+x.score)))});
abSemRes={seq:ss,q:raw,h};const v=$('#view');if(tab!=='Marktplatz'||!v)return;if(v.querySelector('#absem[data-ss="'+ss+'"]'))rankSearch(0,abSemRes)}catch(_){fail('Intelligente Suche gerade nicht verfügbar – lokale Ergebnisse')}}
function abQM(text,q){text=String(text||'').toLowerCase();q=String(q||'').trim().toLowerCase();if(!q||text.includes(q))return true;if(abIntent(q,text))return true;const T=q.split(/[\s,\/]+/).filter(Boolean);if(!T.some(abColKey))return false;return T.every(t=>{const v=abColVariants(t);return v?v.some(w=>text.includes(w)):text.includes(t)})}
function rankSearch(media,sem){const raw=$('#q').value.trim(),q=raw.toLowerCase();if(!q)return;abRQPush(raw);if(abIdea&&abIdea.mode==='q'&&abIdea.v.toLowerCase()!=q)abIdea=null;if(sem&&(sem.seq!==abSemSeq||sem.q!==raw))return;const ss=sem?sem.seq:++abSemSeq,mc=$('#cat').value;
if(!media&&newsWords.some(w=>q.includes(w))){setCat('News');tab='News';render();return}
tab='Marktplatz';if($('#cat').value=='News')$('#cat').value='';renderTabs();const v=$('#view');
if(!sem)v.innerHTML=media?'<div class="card" data-absq="'+ss+'">📷 <b class="ai">KI erkennt Artikel…</b> <small>(Demo)</small></div>':'<div class="card" data-absq="'+ss+'">⏳ <b class="ai">KI vergleicht Angebote…</b></div>';if(!media&&!sem)abSemRun(raw,ss);
const EN={stain:'fleckenentferner',stains:'fleckenentferner',remover:'fleckenentferner',removal:'fleckenentferner',cleaning:'fleckenentferner',cleaner:'fleckenentferner',cleaninghacks:'fleckenentferner',vitamin:'vitamin',cable:'kabel',cables:'kabel',charger:'kabel',coffee:'kaffee',paper:'papier',gloves:'handschuhe',glove:'handschuhe',headphones:'kopfhörer',earbuds:'kopfhörer',mug:'tasse',cup:'tasse',game:'spiele',games:'spiele'};
const toks0=q.replace(/#/g,' ').split(/[\s\-_,\/]+/).filter(t=>t.length>1);const toks=[...new Set(toks0.flatMap(t=>EN[t]?[t,EN[t]]:(abColVariants(t)?[t].concat(abColVariants(t)):[t])))].filter(t=>!['the','and','for','with','tried','viral','hack','testing','shorts','this','how','to','my'].includes(t));
const m=t=>{t=t.toLowerCase();return toks.some(k=>t.includes(k)||(k.length>3&&t.includes(k.slice(0,-1))))};
setTimeout(()=>{if(ss!==abSemSeq)return;if(!sem&&abSemRes&&abSemRes.seq===ss&&abSemRes.q===raw)sem=abSemRes;let items=[];Object.keys(copilot).forEach(k=>{const hit=toks.some(t=>t.includes(k)||k.includes(t));copilot[k].forEach(it=>{if(hit||m(it.n+' '+it.s))items.push(it)})});
products.forEach(p=>{if(m(p.n+' '+p.s))items.push({n:p.n,s:p.s,o:'Online',p:p.p,k:p.k})});
userProds().forEach(p=>{if(m(p.n+' '+p.s+' '+p.k+' '+(p.ds||''))||toks0.some(t=>abIntent(t,p.n+' '+(p.ds||'')))||abScore(p.n+' '+p.s+' '+p.k+' '+(p.ds||''),raw)>0||(sem&&sem.h.has(String(p.eid))))items.push({n:p.n,s:p.s,o:'',p:p.p,k:p.k,eid:p.eid,zs:p.zs,lz:p.lz})});
if(mc&&mc!='Alle'&&mc!='News'){const mcl=mc.toLowerCase();items=items.filter(it=>String(it.k||'').toLowerCase()==mcl)}const sc=it=>sem&&it.eid?(sem.h.get(String(it.eid))||0):0;if(sem)items=items.filter(it=>it.eid&&sem.h.has(String(it.eid)));items.sort((x,y)=>abPC(x,y)||(sc(y)-sc(x)));
const firms=getE().filter(e=>e.t=='firma'&&m([e.f.name,e.f.branche,e.f.ort,e.f.beschreibung].join(' ')));const fhtml=firms.length?`<h3>🏢 Gefundene Firmen</h3>`+firmaGroups(firms):'';
if(!items.length&&firms.length){v.innerHTML=lbar()+fhtml;bindLbar(v);bindMine();return}
if(!items.length){v.innerHTML=`<div class="card">🤷 Keine passenden Angebote zu „${esc(raw)}“ gefunden.${media?'':`<p class="absem" id="absem" data-ss="${ss}" style="font-size:12px;color:#475569;margin:6px 0 0">${sem?'✨ Intelligente Suche (Alva AI): keine passenden Angebote':esc(abSemMsg.ss===ss?abSemMsg.t:'✨ Intelligente Suche läuft…')}</p>`}</div>`;return}
rankOf(items);const sortLab=tr(sem?'Sortiert: Preis aufsteigend · passende Treffer per Alva AI':'Sortiert: Preis aufsteigend · gleicher Preis = gleicher Platz');const abLp=abLieferPlatzMap(items);
const groups=[];items.forEach((it,i)=>{const g=groups[groups.length-1];if(g&&g.pl===it.pl)g.r.push(i);else groups.push({pl:it.pl,r:[i]})});
const row=i=>{const it=items[i];return`<div class="rk ${it.pl<=3?'m'+it.pl:''}${likeCls(it)}" data-ri="${i}"><div class="li"><span class="pl">${rankBadge(it)}${abThumb(Object.assign({},it,abPZ(it)))}<span>${abTitleHtml(it.eid,it.n)}<br><small>${esc([it.s,it.o].filter(Boolean).join(', '))}</small>${it.an?`<div class="abeq">${esc((tr('Gleicher Preis: {0} Anbieter')||'').split('{0}').join(String(it.an)))}</div>`:''}</span></span><span class="row"><b>${abPriceHtml(it)}</b>${it.an?`<small class="abgp">${esc(tr('gleicher Platz'))}</small>`:''}</span></div>${abLieferPlatz(it,items,abLp)}</div>`};
const fresh=abLastQ!==raw;abLastQ=raw;
v.innerHTML=lbar()+fhtml+`<div class="ablive${fresh&&items.length>1?'':' done'}" id="ablive"><span class="ablv-dot"></span><b>Live KI-Recherche</b><span class="ab-p">⏸ Pause</span><span class="ab-done">✓ Fertig</span><span class="abcnt">${items.length} <span>Treffer</span></span><button type="button" class="btn s" id="abgo">▶ Weiter</button><button type="button" class="btn s" id="abend">⏭ Bis zum Ende</button></div>`+abTabs(items)+abShopFltH(items)+(media?'':`<p class="absem${sem?'':(abSemMsg.ss===ss?' off':'')}" id="absem" data-ss="${ss}" style="font-size:12px;color:#475569;margin:6px 0">${sem?'✨ Intelligente Suche (Alva AI): '+items.filter(it=>sc(it)>0).length+' passende Angebote, nach Preis aufsteigend sortiert':esc(abSemMsg.ss===ss?abSemMsg.t:'✨ Intelligente Suche läuft…')}</p>`)+`<p class="absortline">Suche: „${esc(raw)}“ <span class="abchip">${esc(sortLab)}</span><span class="ablzhint" data-noi18n="">${esc(abLzHintShort())}</span></p><div class="abres" id="abres" data-abf="${abF}">`+groups.map(g=>g.r.length>1?`<div class="rkg"><div class="rkgh"><span>${g.pl}. Platz</span> · <span>${g.r.length} Anbieter</span></div>${g.r.map(row).join('')}</div>`:row(g.r[0])).join('')+`</div><p class="abnone" id="abnone" hidden>Noch keine Einträge.</p>`;
bindLbar(v);bindMine();bindVotes(v,items);bindTabs(v,items);
v.querySelectorAll('.rk').forEach(rk=>{rk.style.cursor='pointer';rk.onclick=e=>{if(e.target.closest('button'))return;const it=items[rk.dataset.ri];if(it.eid)openProd(it.eid);else openDetail(it,rk)}});try{abCutoutEnhance(v)}catch(_){}
if(fresh)abReveal(v)},sem?0:900)}
$('#mbtn').onclick=()=>$('#mfile').click();
$('#mfile').onchange=()=>handleMedia($('#mfile').files[0]);
function handleMedia(f){if(!f)return;const u=URL.createObjectURL(f),isV=f.type.startsWith('video');
$('#mchip').innerHTML=`<span class="mchip">${isV?`<video ${abAttr('src',u)} muted autoplay loop playsinline></video>`:`<img ${abAttr('src',u)} alt="Bild">`}<small>Demo</small><button type="button" id="mx" aria-label="Entfernen">✕</button></span>`;
$('#mx').onclick=()=>{URL.revokeObjectURL(u);$('#mchip').innerHTML='';$('#mfile').value=''};
let q=$('#q').value.trim();if(!q){q=f.name.replace(/\.[^.]+$/,'').replace(/^(IMG|VID|PXL|DSC|MOV)[_-]?\d*[_-]?/i,'').replace(/[_\-.\d]+/g,' ').trim()}
if(!q||q.length<3)q=(prompt('Welcher Artikel ist zu sehen? (Demo – keine echte Bilderkennung)')||'').trim();
if(!q){toast('Keine Suche – bitte Begriff eingeben');return}$('#q').value=q;toast('📷 Demo: Artikel „'+q+'“');rankSearch(1)}
(()=>{const sb=document.querySelector('.search');let dc=0;const hasF=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');const off=()=>{dc=0};sb.classList.add('drop');
addEventListener('dragenter',e=>{if(!hasF(e))return;e.preventDefault();dc++;sb.classList.add('drop')});
addEventListener('dragover',e=>{if(!hasF(e))return;e.preventDefault();e.dataTransfer.dropEffect='copy';sb.classList.add('drop')});
addEventListener('dragleave',e=>{if(!hasF(e))return;if(--dc<=0)off()});
addEventListener('drop',e=>{if(!hasF(e))return;e.preventDefault();off();const f=[...e.dataTransfer.files].find(x=>/^(image|video)\//.test(x.type));if(!f){toast('Nur Bilder oder Videos werden unterstützt');return}handleMedia(f)})})();
const YT=/(?:youtube\.com\/(?:watch\?[^ ]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i;
async function ytSearch(){const q=$('#q'),m=(q.value||'').match(YT);if(!m)return rankSearch();const url='https://www.youtube.com/watch?v='+m[1];toast('▶️ YouTube-Link erkannt – lese Videoinfos…');
try{const r=await fetch('https://noembed.com/embed?url='+encodeURIComponent(url));const d=await r.json();if(!d||!d.title)throw 0;
const ctx=(d.title+' '+(d.author_name||'')).replace(/[#|\-–—:()\[\]!?"']/g,' ').replace(/\s+/g,' ').trim();q.value=ctx;toast('Video: „'+d.title+'“ – Suche gestartet (Video wird nicht abgespielt)');}catch(e){toast('Videoinfos nicht abrufbar – bitte Suchbegriff eingeben');return}
rankSearch()}
$('#q').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();ytSearch()}};$('#qbtn').onclick=ytSearch;
$('#q').addEventListener('paste',()=>setTimeout(()=>{if(YT.test($('#q').value))ytSearch()},0));
addEventListener('dragover',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].some(t=>t=='text/uri-list'||t=='text/plain'))e.preventDefault()});
addEventListener('drop',e=>{const t=e.dataTransfer&&(e.dataTransfer.getData('text/uri-list')||e.dataTransfer.getData('text/plain'));if(t&&YT.test(t)){e.preventDefault();$('#q').value=t.trim();ytSearch()}});
$('#cat').onchange=()=>{if(abIdea&&abIdea.mode==='k'&&String($('#cat').value||'')!==abIdea.v)abIdea=null;if(abIdea&&abIdea.mode==='q')abIdea=null;abSemSeq++;tab=$('#cat').value=='News'?'News':'Marktplatz';render()};
function openSheet(){$('#sheet').classList.add('open');$('#panel').innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0" class="ai">Alva AI</h2><button class="btn s" id="x" aria-label="Schließen">✕</button></div>
<div class="sec"><b>📷 Fotosuche</b><p style="font-size:13px;color:#666">Foto aufnehmen oder hochladen, um ähnliche Produkte zu finden.</p><input type="file" accept="image/*" capture="environment" id="foto"><div id="prev"></div></div>`;
$('#x').onclick=()=>$('#sheet').classList.remove('open');
$('#foto').onchange=e=>{const f=e.target.files[0];if(!f)return;$('#prev').innerHTML=`<img ${abAttr('src',URL.createObjectURL(f))} alt="${esc(f.name||f.fileName||'Foto')}" style="max-width:100%;max-height:200px;border-radius:12px;margin-top:8px"><p style="font-size:13px;color:#666">Demo: Bilderkennung ist in diesem Prototyp nicht aktiv. </p>`};}
function vis(it,face){const c=it.col;if(face==0)return`<svg class="vis" viewBox="0 0 300 180" width="100%"><rect width="300" height="180" fill="#f1f5f9"/><rect x="100" y="25" width="100" height="130" rx="14" fill="${c}"/><text x="150" y="95" text-anchor="middle" fill="#fff" font-size="13" font-family="sans-serif">${esc(it.s.split(' ')[0])}</text></svg>`;
if(face==1)return`<svg class="vis" viewBox="0 0 300 180" width="100%"><rect width="300" height="180" fill="#fef9c3"/><rect x="60" y="50" width="180" height="100" fill="#d6a76c"/><polygon points="60,50 90,25 270,25 240,50" fill="#e8c08a"/><polygon points="240,50 270,25 270,125 240,150" fill="#b98a52"/><text x="150" y="105" text-anchor="middle" font-size="12" font-family="sans-serif">Gebinde · 10 St.</text></svg>`;
return`<svg class="vis" viewBox="0 0 300 180" width="100%"><rect width="300" height="180" fill="#fff"/><rect x="30" y="20" width="240" height="140" rx="8" fill="none" stroke="#111"/><text x="45" y="50" font-size="12" font-family="sans-serif">${esc(it.n.slice(0,34))}</text><text x="45" y="75" font-size="11" font-family="sans-serif">${esc(it.s)}</text><text x="45" y="95" font-size="11" font-family="sans-serif">${esc(it.o)}</text>${[...Array(30)].map((_,i)=>`<rect x="${45+i*7}" y="110" width="${i%3?2:4}" height="35" fill="#111"/>`).join('')}</svg>`}
$('#sheet').onclick=e=>{if(e.target.id=='sheet')$('#sheet').classList.remove('open')};

const TYPES={firma:{l:'Firma',i:'🏢',f:[['name','Name'],['kategorie','Kategorie','kat'],['branche','Branche'],['ort','Ort'],['beschreibung','Beschreibung','ta'],['kontakt','Kontakt (E-Mail oder Telefonnummer)','contact'],['website','Webseite (optional)']]},
erfahrung:{l:'Erfahrungen',i:'⭐',f:[['firma','Firma/Händler'],['bewertung','Bewertung','stars'],['text','Text','ta']]},
warnung:{l:'Warnungen',i:'⚠️',f:[['betreff','Betreff'],['firma','Firma/Webseite'],['beschreibung','Beschreibung','ta'],['schweregrad','Schweregrad',['Niedrig','Mittel','Hoch','Kritisch']]]},
blog:{l:'Blogbeitrag',i:'✍️',f:[['titel','Titel'],['kategorie','Kategorie',['Allgemein','Shopping','Technik','Business','Tipps']],['text','Text','ta']]},
news:{l:'News',i:'📰',f:[['titel','Titel'],['kategorie','Kategorie',['Lokal','Wirtschaft','Technik','Politik','Sport','Sonstiges']],['ort','Ort'],['text','Text','ta']]},
produkt:{l:'Produkt',i:'🛍️',f:[['name','Produktname'],['preis','Preis (€)'],['kategorie','Kategorie','pkat'],['zustand','Zustand','zst'],['status','Verfügbarkeit',['Verfügbar','Reserviert','Verkauft']],['lieferzeit','Lieferzeit','lz'],['beschreibung','Beschreibung','ta'],['ort','Ort'],['kontakt','Kontakt']]}};
let mineFilter='';

try{cloudEntries=JSON.parse(localStorage.getItem('mb_cloud_cache')||'[]')}catch(_){cloudEntries=[]}
try{abKeepBgScan(cloudEntries)}catch(_){}

function isMine(e){
  if(!curUser)return false;
  return e.uid===curUser.uid || (e.email && curUser.email && e.email.toLowerCase()===curUser.email.toLowerCase());
}

function getE(){
  const loc=getLocalLegacy();
  const map=new Map();
  cloudEntries.forEach(e=>map.set(e.id,e));
  loc.forEach(e=>{if(!map.has(e.id))map.set(e.id,e)});
  return [...map.values()].filter(e=>TYPES[e.t]).sort((a,b)=>b.d-a.d);
}

function getMineE(){
  if(!curUser)return[];
  return getE().filter(e=>isMine(e)||!e.uid);
}

function firmaCard(e,canManage){
  const f=e.f,n=f.name||'Firma',own=isMine(e);
  return`<div class="card entry" style="display:flex;gap:14px;align-items:flex-start"><div style="flex:none;width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#2563eb,#9333ea);color:#fff;font-weight:800;font-size:24px;display:flex;align-items:center;justify-content:center">${esc(n.trim().charAt(0).toUpperCase())}</div><div style="flex:1"><div class="row" style="justify-content:space-between;margin-bottom:2px"><h3 style="margin:0">${esc(n)}</h3>${own?`<span class="badge own">✓ Mein Eintrag</span>`:(e.authorName?`<small style="color:#888">${abAvImg(e.uid,18,true)} ${esc(e.authorName)}</small>`:'')}</div><div style="font-size:13px;color:#555"><span class="badge" style="background:#FFEDD5;color:#C2410C">${catIco(firmCat(f))} ${firmCat(f)}</span> ${f.branche?`<span class="badge">🏷️ ${esc(f.branche)}</span> `:''}${(f.ort||f.plz)?'📍 '+esc(abOrtLine(f)):''}</div>${f.beschreibung?`<p style="font-size:14px;margin:8px 0">${esc(f.beschreibung)}</p>`:''}${f.kontakt?`<div style="font-size:13px">✉️ ${esc(f.kontakt)}</div>`:''}${webHref(f.website)?`<div style="font-size:13px">🌐 <a ${abAttr('href',esc(webHref(f.website)))} target="_blank" rel="noopener nofollow">${esc(webShow(f.website))}</a></div>`:''}${f.bild?`<img ${abAttr('src',f.bild)} alt="${esc(f.name||f.titel||'Bild')}" style="max-width:100%;border-radius:12px;margin-top:8px">`:''}${canManage?`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn s s2" data-edit="${e.id}">✏️ Bearbeiten</button><button class="btn r s2" data-del="${e.id}">🗑 Löschen</button></div>`:''}</div></div>`;
}

function entryMediaHtml(f){const M=typeof firmMedia==='function'?firmMedia(f):[];let h=M.map(m=>m.v?abVideoTag(m,'controls playsinline preload="metadata"'):`<img ${abCutSrcAttr(m.u)} alt="${esc(m.n||(f&&(f.name||f.titel))||'Bild')}" data-abcut="1" data-abn="${esc((f&&(f.name||f.titel))||m.n||'')}" data-abds="${esc(String((f&&f.beschreibung)||'').slice(0,500))}">`).join('');if(!h&&f&&f.bild)h=`<img ${abCutSrcAttr(f.bild)} alt="${esc(f.name||f.titel||'Bild')}" data-abcut="1" data-abn="${esc(f.name||f.titel||'')}">`;return h?`<div class="emedia">${h}</div>`:''}
function entryHtml(e,canManage){
  const T=TYPES[e.t],f=e.f,own=isMine(e);
  const manage=canManage!==undefined?canManage:(tab=='Meine Einträge'&&own);
  if(e.t=='firma')return firmaCard(e,manage);
  const title=f.name||f.gewerbename||f.titel||f.betreff||f.firma||T.l;
  const body=T.f.filter(x=>x[2]!='img'&&!['name','gewerbename','titel','betreff'].includes(x[0])&&f[x[0]]).map(x=>x[2]=='stars'?`<div><small>${x[1]}:</small> <span class="stars">${'★'.repeat(+f[x[0]])}${'☆'.repeat(5-f[x[0]])}</span></div>`:`<div><small>${x[1]}:</small> ${esc(x[0]==='ort'?abOrtLine(f):String(f[x[0]]))}</div>`).join('');
  return`<div class="card entry"><div class="row" style="justify-content:space-between"><span class="badge">${T.i} ${T.l}</span><span class="row">${own?`<span class="badge own">✓ Mein Eintrag</span>`:(e.authorName?`<small style="color:#888">${abAvImg(e.uid,18,true)} ${esc(e.authorName)}</small>`:'')}<small style="color:#888">${new Date(e.d).toLocaleDateString(uiLoc())}</small></span></div><h3 style="margin:8px 0">${esc(title)}</h3>${entryMediaHtml(f)}<div style="font-size:14px;white-space:pre-wrap">${body}</div>${manage?`<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn s s2" data-edit="${e.id}">✏️ Bearbeiten</button><button class="btn r s2" data-del="${e.id}">🗑 Löschen</button></div>`:''}</div>`;
}

function firmaGroups(L,canManage){const g={};L.forEach(e=>{const b=(e.f.branche||'Sonstige').trim();(g[b]=g[b]||[]).push(e)});return Object.keys(g).sort((a,b)=>a.localeCompare(b,'de')).map(b=>`<div style="font-weight:700;color:#2563eb;margin:10px 0 6px">🏷️ ${esc(b)} (${g[b].length})</div>`+g[b].map(e=>entryHtml(e,canManage)).join('')).join('')}
let fBr='';
function firmaFilter(L,showAllIfEmpty,canManage){
  const g={};L.forEach(e=>{const b=(e.f.branche||'Sonstige').trim();g[b]=(g[b]||0)+1});
  const ks=Object.keys(g).sort((a,b)=>a.localeCompare(b,'de'));
  if(fBr&&!g[fBr])fBr='';
  const shown=fBr?L.filter(e=>(e.f.branche||'Sonstige').trim()==fBr):(showAllIfEmpty?L:[]);
  return`<div class="tabs" style="margin-bottom:8px">${ks.map(b=>`<button class="pill ${fBr==b?'on':''}" data-fb="${esc(b)}">🏷️ ${esc(b)} (${g[b]})</button>`).join('')}</div>`+(shown.length?shown.map(e=>entryHtml(e,canManage)).join(''):'<p style="font-size:13px;color:#888">Wähle eine Branche, um die Firmen zu sehen.</p>');
}

const DIR_CATS=[['Elektronik','📱'],['Mode','👗'],['Computer','💻'],['Haushalt','🏠'],['Dienstleistungen','🛠️'],['Lebensmittel','🥖'],['Sonstiges','📦']];
const DIR_RULES=[['Computer',/computer|software|\bit\b|edv|\bki\b|\bai\b|tech|digital|\bweb|\bapp|\bpc\b|laptop|programm|hosting|cloud/],['Elektronik',/elektr|electr|handy|smartphone|\btv\b|hifi|kabel|kamera|audio/],['Mode',/mode|kleid|fashion|schuh|textil|beklei|boutique|schmuck|accessoire/],['Lebensmittel',/lebensm|food|restaurant|bäck|baeck|café|cafe|kaffee|getränk|imbiss|metzger|catering|gastro|supermarkt|obst|gemüse/],['Haushalt',/haushalt|möbel|moebel|küche|kueche|garten|wohn|deko|haushalts|einricht/],['Dienstleistungen',/dienst|service|beratung|handwerk|agentur|reparatur|friseur|transport|logistik|versicher|anwalt|steuer|reinig|umzug|pflege|bau/]];
function firmCat(f){f=f||{};if(f.kategorie&&DIR_CATS.some(c=>c[0]===f.kategorie))return f.kategorie;const t=((f.branche||'')+' '+(f.name||'')+' '+(f.beschreibung||'')).toLowerCase();for(const[c,re]of DIR_RULES)if(re.test(t))return c;return'Sonstiges'}
const catIco=c=>(DIR_CATS.find(x=>x[0]===c)||['','📦'])[1];
function katSel(k,ef,editEntry){const val=ef[k]||(editEntry?firmCat(ef):'');return`<select name="${k}"><option value="">Kategorie wählen…</option>${DIR_CATS.map(([c,i])=>`<option value="${c}" ${val===c?'selected':''}>${i} ${c}</option>`).join('')}</select>`}
function firmMedia(f){const out=[];(Array.isArray(f&&f.media)?f.media:[]).forEach(x=>{try{abKeepBgRemember(x)}catch(_){}const raw=(abStudioPreferSrc(x)?x.srcPath:(x&&x.url||''));const m=String(raw||'').match(/^(?:https?:\/\/[^\/?#]+)?(\/media\/[A-Za-z0-9_-]{1,128}\/[A-Za-z0-9]{1,64})$/);if(m)out.push({u:m[1],v:x.type==='video'||/^video\//.test(String(x.type||'')),n:String(x.name||''),ts:+x.trimStart||0,te:+x.trimEnd||0,keep:abStudioKeepBg(x)})});return out}
function firmLogo(f){const im=firmMedia(f).find(x=>!x.v);if(im)return im.u;if(typeof f.bild==='string'&&/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(f.bild))return f.bild;return''}
function webHref(w){w=String(w||'').trim();if(!w)return'';if(!/^https?:\/\//i.test(w))w='https://'+w;try{const u=new URL(w);return/^https?:$/.test(u.protocol)&&u.hostname.includes('.')?u.href:''}catch(_){return''}}
const webShow=w=>String(w||'').trim().replace(/^https?:\/\//i,'').replace(/\/$/,'');
function contactHtml(c){c=String(c||'').trim();if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c))return`<a ${abAttr('href','mailto:'+esc(c))}>${esc(c)}</a>`;if(/^\+?[\d\s\/().-]{6,}$/.test(c))return`<a ${abAttr('href','tel:'+esc(c.replace(/[^\d+]/g,'')))}>${esc(c)}</a>`;return esc(c)}
let DIR={q:'',cat:'',ort:'',media:false,sort:'az'},mkOther='';
const dirFirms=()=>getE().filter(e=>e.t=='firma');
const ortKey=o=>String(o||'').trim().toLowerCase();
function logoHtml(f,big){const n=(f.name||'Firma').trim(),l=firmLogo(f);return`<div class="flogo${big?' big':''}">${l?`<img ${abCutSrcAttr(l)} alt="Bild" loading="lazy">`:esc(n.charAt(0).toUpperCase())}</div>`}
function dirFilter(){const ql=DIR.q.trim().toLowerCase();let L=dirFirms().filter(e=>{const f=e.f||{},c=firmCat(f);if(DIR.cat&&c!==DIR.cat)return false;if(DIR.ort&&ortKey(f.ort)!==DIR.ort)return false;if(DIR.media&&!firmMedia(f).length)return false;if(ql&&!abQM([f.name,f.branche,f.ort,f.beschreibung,f.kontakt,f.website,c,tr(c)].join(' '),ql))return false;return true});
  if(DIR.sort==='new')L.sort((a,b)=>b.d-a.d);else L.sort((a,b)=>String(a.f.name||'').localeCompare(String(b.f.name||''),uiLoc(),{sensitivity:'base'}));return L}
function firmCardHtml(e){const f=e.f||{},n=f.name||'Firma',c=firmCat(f),M=firmMedia(f);
  return`<article class="fcard" data-fid="${esc(e.id)}" tabindex="0" role="button" aria-label="${esc(n)}">${logoHtml(f)}<div class="fbody"><div class="fname"><span>${esc(n)}</span>${isMine(e)?'<span class="badge own">✓ <span>Mein Eintrag</span></span>':''}</div><div class="fmeta"><span class="fcat">${catIco(c)} <span>${c}</span></span>${f.branche?`<span>🏷️ ${esc(f.branche)}</span>`:''}${(f.ort||f.plz)?`<span>📍 ${esc(abOrtLine(f))}</span>`:''}${M.length?`<span>📷 ${M.length}</span>`:''}</div>${f.beschreibung?`<p class="fdesc">${esc(f.beschreibung)}</p>`:''}<div class="fact"><span>Profil ansehen</span> <span class="farr">→</span></div></div></article>`}
function dirResultsHtml(){const all=dirFirms();if(!all.length)return'<div class="dir-empty">🏢 <span>Noch keine Firmen im Verzeichnis.</span></div>';const L=dirFilter();
  return`<div class="dir-count">🏢 <span>Firmen</span> <span>(${L.length})</span></div>`+(L.length?`<div class="flist">${L.map(firmCardHtml).join('')}</div>`:`<div class="dir-empty"><p style="margin:0 0 10px">🔎 <span>Keine Firmen gefunden.</span></p><button type="button" class="btn s" id="dirreset">Filter zurücksetzen</button></div>`)}
function dirHtml(){const all=dirFirms(),cnt={};all.forEach(e=>{const c=firmCat(e.f);cnt[c]=(cnt[c]||0)+1});
  const orte={};all.forEach(e=>{const k=ortKey(e.f.ort);if(k&&!orte[k])orte[k]=abOrtShow(e.f.ort)});if(DIR.ort&&!orte[DIR.ort])DIR.ort='';
  const chip=(c,i,n)=>`<button type="button" class="dchip ${DIR.cat===c?'on':''}" data-dc="${c}" aria-pressed="${DIR.cat===c}"><span aria-hidden="true">${i}</span><span>${c||'Alle'}</span><b>${n}</b></button>`;
  return`<section class="dir" id="dir"><div class="dir-head"><div><h2>🏢 <span>Firmenverzeichnis</span></h2><p>Firmen, Händler & Dienstleister nach Kategorie finden</p></div><button type="button" class="btn dir-add" id="diradd">+ <span>Firma eintragen</span></button></div>
  <div class="dir-search" role="search"><span class="ico" aria-hidden="true">🔍</span><input id="dirq" type="search" autocomplete="off" placeholder="Firmen durchsuchen: Name, Branche, Ort…" aria-label="Firmen durchsuchen: Name, Branche, Ort…" value="${esc(DIR.q)}"></div>
  <div class="dir-cats" role="group" aria-label="Kategorien">${chip('','🗂️',all.length)}${DIR_CATS.map(([c,i])=>chip(c,i,cnt[c]||0)).join('')}</div>
  <div class="dir-filters"><select id="dirort" aria-label="Ort"><option value="">📍 Alle Orte</option>${Object.keys(orte).sort((a,b)=>orte[a].localeCompare(orte[b],uiLoc())).map(k=>`<option value="${esc(k)}" ${DIR.ort===k?'selected':''}>${esc(orte[k])}</option>`).join('')}</select><label class="dir-chk"><input type="checkbox" id="dirmed" ${DIR.media?'checked':''}> <span>Nur mit Fotos/Videos</span></label><select id="dirsort" aria-label="Sortieren"><option value="az" ${DIR.sort==='az'?'selected':''}>A–Z</option><option value="new" ${DIR.sort==='new'?'selected':''}>Neueste zuerst</option></select></div>
  <div id="dirres">${dirResultsHtml()}</div></section>`}
function otherHtml(){const oth=getE().filter(e=>e.t!='firma'&&e.t!='produkt');if(!oth.length)return'';const ks=Object.keys(TYPES).filter(k=>k!='firma'&&oth.some(e=>e.t==k));if(mkOther&&!ks.includes(mkOther))mkOther='';const list=oth.filter(e=>!mkOther||e.t==mkOther);
  return`<h3 class="dir-more">📝 <span>Weitere Einträge</span></h3><div class="tabs"><button class="pill ${mkOther?'':'on'}" data-xo="">Alle (${oth.length})</button>${ks.map(k=>`<button class="pill ${mkOther==k?'on':''}" data-xo="${k}">${TYPES[k].i} ${TYPES[k].l} (${oth.filter(e=>e.t==k).length})</button>`).join('')}</div>`+list.map(e=>entryHtml(e,false)).join('')}
function mktEntriesHtml(){return dirHtml()+otherHtml()}
function bindDirRes(){document.querySelectorAll('#dirres [data-fid]').forEach(c=>{c.onclick=()=>openFirm(c.dataset.fid);c.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openFirm(c.dataset.fid)}}});const r=$('#dirreset');if(r)r.onclick=()=>{DIR={q:'',cat:'',ort:'',media:false,sort:DIR.sort};render()}}
function bindDir(){const d=$('#dir');if(!d)return;const upd=()=>{const r=$('#dirres');if(r){r.innerHTML=dirResultsHtml();bindDirRes()}};
  const q=$('#dirq');q.oninput=()=>{DIR.q=q.value;upd()};q.onfocus=()=>{DIR.f=true};q.onblur=()=>setTimeout(()=>{if(document.activeElement!==$('#dirq'))DIR.f=false},0);if(DIR.f&&document.activeElement!==q){try{q.focus({preventScroll:true});q.setSelectionRange(q.value.length,q.value.length)}catch(_){}}
  d.querySelectorAll('[data-dc]').forEach(b=>b.onclick=()=>{DIR.cat=b.dataset.dc;d.querySelectorAll('[data-dc]').forEach(x=>{const on=x.dataset.dc===DIR.cat;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});upd()});
  $('#dirort').onchange=e=>{DIR.ort=e.target.value;upd()};$('#dirmed').onchange=e=>{DIR.media=e.target.checked;upd()};$('#dirsort').onchange=e=>{DIR.sort=e.target.value;upd()};
  $('#diradd').onclick=()=>{$('#gsheet').classList.add('open');openForm('firma')};
  document.querySelectorAll('[data-xo]').forEach(b=>b.onclick=()=>{mkOther=b.dataset.xo;render()});
  bindDirRes()}
const PCATS=['Kabel & Elektronik','Büro & Papier','Kaffee & Getränke','Arbeitsschutz','Spiele & Apps','Geschenke','Sonstiges'];
function abCatNorm(s){s=String(s==null?'':s).replace(/[<>"`\\{}\[\]|^~]/g,'').replace(/\s+/g,' ').trim().slice(0,40).trim();return s?s.charAt(0).toUpperCase()+s.slice(1):''}
function abCats(){const m=new Map();getE().forEach(e=>{if(!e||e.t!='produkt')return;const f=e.f||{};if(f.status==='Verkauft')return;const k=abCatNorm(f.kategorie)||'Sonstiges',key=k.toLowerCase(),o=m.get(key);if(o)o.n++;else m.set(key,{k,n:1})});return[...m.values()].sort((a,b)=>a.k.localeCompare(b.k,'de'))}
function abCatSync(){const e=document.getElementById('cat');if(!e)return;const cur=e.value||'',T=x=>typeof tr=='function'?tr(x):x,opts=[['',T('Alle')]].concat(abCats().map(x=>[x.k,x.k+' ('+abFmtN(x.n)+')'])),sig=JSON.stringify(opts);if(e.dataset.sig!==sig){e.dataset.sig=sig;e.innerHTML=opts.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')}const hit=opts.find(o=>o[0].toLowerCase()===cur.toLowerCase());e.value=hit?hit[0]:''}
/* --- AMAZON-STYLE: Zuletzt gesucht + Ideen für dich --- */
function abRQShowOn(){try{const v=localStorage.getItem('ab_rq_show');if(v==='0'||v==='false'||v==='off')return false;return true}catch(_){return true}}
function abRQShowSet(on){try{localStorage.setItem('ab_rq_show',on?'1':'0')}catch(_){}}
const AB_RQ_KEY='ab_rq';
let abRQ=(()=>{try{const a=JSON.parse(localStorage.getItem(AB_RQ_KEY)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.q).slice(0,8):[]}catch(_){return[]}})();
let abIdea=null;
function abRQSave(){try{localStorage.setItem(AB_RQ_KEY,JSON.stringify(abRQ.slice(0,8)))}catch(_){} }
function abRQPush(q){if(!abRQShowOn())return;q=String(q||'').trim().replace(/\s+/g,' ');if(q.length<2)return;if(typeof YT!=='undefined'&&YT.test&&YT.test(q))return;const k=q.toLowerCase();abRQ=[{q:q,t:Date.now()},...abRQ.filter(x=>String(x.q).toLowerCase()!=k)].slice(0,8);abRQSave();try{if(typeof syncUserPrefs==='function')syncUserPrefs()}catch(_){}}
function abAmzRank(it){let raw='';try{if(it&&it.eid){const e=getE().find(x=>x.id==it.eid);raw=String((e&&e.f&&e.f.preis)||'')}else raw=String(it&&it.p!=null&&it.p!==''?it.p:'')}catch(_){raw=''}const s=String(raw).trim();if(/auf\s*anfrage|(?:^|[^a-zäöüß])(?:vb|vhb)(?:$|[^a-zäöüß])/i.test(s))return 2;if(typeof abIsFreePrice==='function'&&abIsFreePrice(s))return 0;if(!s)return 0;return 1}
function abAmzPC(a,b){return abAmzRank(a)-abAmzRank(b)||(+a.p||0)-(+b.p||0)}
function abMatchProds(term,cat){const U=userProds(),t=String(term||'').toLowerCase(),c=String(cat||'').toLowerCase();return U.filter(p=>{if(c)return String(p.k||'').toLowerCase()===c;if(!t)return true;return abScore(p.n+' '+p.s+' '+(p.k||'')+' '+(p.ds||''),t)>0}).slice().sort(abAmzPC)}
function abIdeaOrder(){const cats=abCats(),score=new Map(cats.map(c=>[c.k.toLowerCase(),0]));abRQ.forEach((x,i)=>{const q=String(x.q||'').toLowerCase();cats.forEach(c=>{const k=c.k.toLowerCase();if(k.includes(q)||q.includes(k)||abScore(c.k,q)>0)score.set(k,(score.get(k)||0)+12-i)})});try{(liked||[]).forEach(it=>{const p=abProdOf(it);if(p&&p.k){const k=String(p.k).toLowerCase();if(score.has(k))score.set(k,(score.get(k)||0)+4)}})}catch(_){}
return cats.slice().sort((a,b)=>(score.get(b.k.toLowerCase())||0)-(score.get(a.k.toLowerCase())||0)||b.n-a.n||a.k.localeCompare(b.k,'de'))}
function abProdStills(p){const out=[],seen=new Set();const add=u=>{u=String(u||'').trim();if(!u||seen.has(u))return;seen.add(u);out.push(u)};(p&&p.imgs||[]).forEach(add);if(p&&p.img)add(p.img);return out}
const AB_AZ_PIX_KEY='ab_az_pix';const _abAzPixChosen=new Map();function abAzPixMap(){try{const o=JSON.parse(sessionStorage.getItem(AB_AZ_PIX_KEY)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(_){return{}}}function abAzPixSave(m){try{sessionStorage.setItem(AB_AZ_PIX_KEY,JSON.stringify(m))}catch(_){}}function abAzCollect(prods){const slides=[],seen=new Set();(prods||[]).forEach(p=>{if(!p)return;const id=String(p.eid||p.id||'')||('n:'+String(p.n||'').toLowerCase());if(id&&seen.has(id))return;const stills=abProdStills(p).filter(Boolean);if(!stills.length)return;if(id)seen.add(id);const m=abAzPixMap();let i=_abAzPixChosen.has(id)?_abAzPixChosen.get(id):((+m[id]||0)%stills.length);if(!_abAzPixChosen.has(id)){_abAzPixChosen.set(id,i);m[id]=i+1;abAzPixSave(m)}slides.push({u:stills[i],stills:stills.slice(),pix:i,e:p.e||'🛍️',n:p.n||'',ds:p.ds||'',eid:p.eid||''})});if(!slides.length){const p=(prods||[]).find(x=>x);if(p)slides.push({u:'',e:p.e||'🛍️'})}return slides.slice(0,24)}
function abAzFeatHtml(prods,title){if(!prods||!prods.length)return'';const L=abAzCollect(prods);if(L.filter(s=>s.u).length<2)return'';const sub=abFmtN(prods.length)+(prods.length===1?' Angebot':' Angebote');return `<div class="abaz-feat seg-prod">${abAzTile(title||'Produkte',sub,prods,'data-azfeat="1"')}</div>`}
function abAzFewHtml(prods,title){return abAzFeatHtml(prods,title)}
const AB_AZ_HINT='<span class="abaz-hint" aria-hidden="true">👆 Klick hier</span>';
function abAzTile(title,sub,prods,attr){
  const L=abAzCollect(prods);
  const offerN=(prods||[]).filter(Boolean).length;
  const stillN=L.filter(s=>s&&s.u).length;
  const show=offerN>=2&&stillN>=2;
  let body;
  if(!show){
    const s=L[0];
    body=`<div class="abaz-slide abaz-slide-1">${s?(s.u?`<img ${abCutSrcAttr(s.u)} alt="${esc(s.n||'Produktbild')}" loading="eager" decoding="async" data-abcut="1" data-abn="${esc(s.n||'')}" data-abds="${esc(s.ds||'')}" data-abeid="${esc(s.eid||'')}" data-abaz-stills="${esc(JSON.stringify((s.stills&&s.stills.length?s.stills:[s.u]).filter(Boolean)))}" data-abaz-pix="${s.pix!=null?s.pix:0}">`:`<span class="abaz-ph">${s.e||'🛍️'}</span>`):`<span class="abaz-ph empty"></span>`}${AB_AZ_HINT}</div>`;
  }else{
    body=`<div class="abaz-slide" data-abaz-ss="${L.length}">${L.map((s,i)=>s.u?`<img ${abCutSrcAttr(s.u)} alt="${esc(s.n||'Produktbild')}" loading="eager" decoding="async" class="${i?'':'on'}" data-i="${i}" data-abcut="1" data-abn="${esc(s.n||'')}" data-abds="${esc(s.ds||'')}" data-abeid="${esc(s.eid||'')}" data-abaz-stills="${esc(JSON.stringify((s.stills&&s.stills.length?s.stills:[s.u]).filter(Boolean)))}" data-abaz-pix="${s.pix!=null?s.pix:0}">`:`<span class="abaz-ph ${i?'':'on'}" data-i="${i}">${s.e||'🛍️'}</span>`).join('')}<div class="abaz-load" hidden><div class="abaz-load-bar"><span class="abaz-load-fill"></span></div><div class="abaz-load-lbl"></div></div><div class="abaz-tick" aria-hidden="true"><span></span></div>${AB_AZ_HINT}</div>`;
  }
  return `<button type="button" class="abaz-card" ${attr}><div class="abaz-h">${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</div>${body}</button>`
}
function abAzHtml(){if(typeof tab!=='undefined'&&tab!='Marktplatz')return'';if(typeof abRub!=='undefined'&&abRub)return'';const recent=abRQ.map(x=>{const L=abMatchProds(x.q,null);return L.length?abAzTile(x.q,abFmtN(L.length)+' Treffer',L,`data-azq="${esc(x.q)}"`):null}).filter(Boolean);
const discL=userProds().filter(p=>p.disc>0);const ideas=abIdeaOrder().slice(0,10).map(c=>{const L=abMatchProds(null,c.k);return L.length?abAzTile(c.k,abFmtN(c.n)+(c.n===1?' Angebot':' Angebote'),L,`data-azk="${esc(c.k)}"`):null}).filter(Boolean);
if(discL.length)ideas.unshift(abAzTile('Angebote mit Rabatt',abFmtN(discL.length)+(discL.length===1?' Angebot':' Angebote'),discL.slice().sort(abAmzPC),'data-azd="1"'));
if(!recent.length&&!ideas.length)return'';
const rail=(id,title,cards)=>cards.length?`<section class="abaz-sec"><div class="abaz-top"><h3>${title}</h3><div class="abaz-nav"><button type="button" class="btn s abaz-prev" data-azrail="${id}" aria-label="Zurück">‹</button><button type="button" class="btn s abaz-next" data-azrail="${id}" aria-label="Weiter">›</button></div></div><div class="abaz-rail" id="${id}">${cards.join('')}</div></section>`:'';
return `<div class="abaz seg-prod">${rail('abaz-rq','Zuletzt gesucht',abRQShowOn()?recent:[])}${rail('abaz-id','💡 Ideen für dich',ideas)}</div>`}
function abAzChip(){if(!abIdea)return'';return `<div class="abaz-chiprow seg-prod"><button type="button" class="abchip on" id="abaz-clear" aria-label="Filter zurücksetzen">${esc(abIdea.label)} · günstigste zuerst ✕</button></div>`}

const AB_CUT_MEM=new Map();
function abCutMediaPath(src){const m=String(src||'').match(/^(?:https?:\/\/[^\/?#]+)?(\/(?:media|cutout)\/[A-Za-z0-9_-]{1,128}\/[A-Za-z0-9]{6,64})(?:\?.*)?$/i);return m?m[1].replace(/^\/cutout\//,'/media/'):''}
function abCutDisplaySrc(u){const p=abCutMediaPath(u);if(!p)return u;const media=p.replace(/^\/cutout\//,'/media/');if(AB_BG_MAP.has(media))return AB_BG_MAP.get(media);if(AB_KEEP_BG.has(media))return media;return p.replace(/^\/media\//,'/cutout/')}
function abCutSrcAttr(u){const media=abCutMediaPath(u)||'',disp=abCutDisplaySrc(u);return abAttr('src',esc(disp))+(media?` data-abmedia="${esc(media)}"`:'')}
function abCutMarkPh(img,on){if(!img)return;const host=img.closest('.abheroW,.abth,.thumb,.fgal a,.abaz-slide,.emedia,.abrm-th,.ablb,.abcut-slot')||img.parentElement;try{img.style.background='#fff'}catch(_){}
  if(on){img.setAttribute('data-abcut-ph','1');try{img.style.opacity='0'}catch(_){}
    if(host){host.classList.add('abcut-wait');if(!host.querySelector('.abcut-msg')){const s=document.createElement('span');s.className='abcut-msg';s.setAttribute('data-noi18n','');s.textContent='Foto wird freigestellt';host.appendChild(s)}}}
  else{img.removeAttribute('data-abcut-ph');try{img.style.opacity=''}catch(_){}
    if(host){host.classList.remove('abcut-wait');const s=host.querySelector('.abcut-msg');if(s)s.remove()}}}
const AB_OBJ_MEM=new Map();const AB_TITLE_MEM=new Map();const AB_CUT_WAIT=new Map();
function abObjKey(eid){return String(eid||'')}
function abObjGet(eid){const k=abObjKey(eid);if(!k)return'';if(AB_OBJ_MEM.has(k))return AB_OBJ_MEM.get(k);try{const s=sessionStorage.getItem('abobj:'+k);if(s){AB_OBJ_MEM.set(k,s);return s}}catch(_){}return''}
function abObjRemember(eid,t){const k=abObjKey(eid),v=String(t||'').replace(/\s+/g,' ').trim().slice(0,80);if(!k||!v)return;AB_OBJ_MEM.set(k,v);try{sessionStorage.setItem('abobj:'+k,v)}catch(_){}document.querySelectorAll('.abobj[data-abeid="'+k.replace(/"/g,'')+'"]').forEach(el=>{el.hidden=false;el.textContent=v})}
function abObjBadgeHtml(eid){if(!eid)return'';const t=abObjGet(eid);return `<span class="abobj" data-abeid="${esc(eid)}"${t?'':' hidden'}>${t?esc(t):''}</span>`}
function abTitleGet(eid){const k=abObjKey(eid);if(!k)return null;if(AB_TITLE_MEM.has(k))return AB_TITLE_MEM.get(k);try{const s=sessionStorage.getItem('abtitle:'+k);if(s){const rec=JSON.parse(s);if(rec&&rec.t){AB_TITLE_MEM.set(k,rec);return rec}}}catch(_){}return null}
function abTitleRemember(eid,fixed,src){const k=abObjKey(eid),t=String(fixed||'').replace(/\s+/g,' ').trim().slice(0,160),s=String(src||'').replace(/\s+/g,' ').trim().slice(0,160);if(!k||!t)return;const rec={t,s};AB_TITLE_MEM.set(k,rec);try{sessionStorage.setItem('abtitle:'+k,JSON.stringify(rec))}catch(_){}document.querySelectorAll('.abtitle[data-abtid="'+k.replace(/"/g,'')+'"]').forEach(el=>{const orig=el.getAttribute('data-abtorig')||'';if(s&&orig&&s!==orig)return;el.textContent=(t&&orig&&t!==orig)?t:(orig||t)})}
function abTitleText(eid,original){const orig=String(original||'');const rec=abTitleGet(eid);if(rec&&rec.t&&(!rec.s||rec.s===orig)&&rec.t!==orig)return rec.t;return orig}
function abTitleHtml(eid,original){const raw=String(original||'');if(!eid)return esc(raw);return `<span class="abtitle" data-abtid="${esc(eid)}" data-abtorig="${esc(raw)}">${esc(abTitleText(eid,raw))}</span>`}
function abObjBind(root){const scope=root&&root.querySelectorAll?root:document;const collect=()=>{const origBy={};scope.querySelectorAll('.abtitle[data-abtid]').forEach(el=>{const id=el.getAttribute('data-abtid')||'';if(id)origBy[id]=el.getAttribute('data-abtorig')||''});const ids=new Set();scope.querySelectorAll('[data-abeid], .abtitle[data-abtid]').forEach(el=>{const id=el.getAttribute('data-abeid')||el.getAttribute('data-abtid')||'';if(id)ids.add(id);const t=abObjGet(id);if(t){el.hidden=false;if(el.classList.contains('abobj'))el.textContent=t}if(el.classList.contains('abtitle')){const orig=el.getAttribute('data-abtorig')||'';const rec=abTitleGet(id);if(rec&&rec.t&&(!rec.s||rec.s===orig))el.textContent=(rec.t!==orig)?rec.t:orig}});const need=[],refresh=[];ids.forEach(id=>{const obj=abObjGet(id);const rec=abTitleGet(id);const orig=origBy[id];const titleOk=!!(rec&&rec.t&&(orig==null||!rec.s||rec.s===orig));if(!obj||!titleOk)need.push(id);if(rec&&rec.s&&orig!=null&&orig!==''&&rec.s!==orig)refresh.push(id)});return{need:[...new Set(need)].slice(0,80),refresh:[...new Set(refresh)].slice(0,80)}};const pull=(ids,refresh,left)=>{if(!ids.length)return;fetch('/api/ai/cutout-labels?eids='+encodeURIComponent(ids.join(','))+(refresh&&refresh.length?'&refresh='+encodeURIComponent(refresh.join(',')):'')).then(r=>r.json()).then(d=>{if(d&&d.labels)Object.keys(d.labels).forEach(id=>{const t=d.labels[id];if(t)abObjRemember(id,t)});if(d&&d.titleFixed)Object.keys(d.titleFixed).forEach(id=>{const t=d.titleFixed[id];if(t)abTitleRemember(id,t,d.titleSrc&&d.titleSrc[id])});if(left>0){const still=collect();if(still.need.length)setTimeout(()=>pull(still.need,still.refresh,left-1),1200)}}).catch(()=>{})};const ids=collect();if(!ids.need.length)return;pull(ids.need,ids.refresh,2)}

function abCutBindFallback(scope){const root=scope&&scope.querySelectorAll?scope:document;root.querySelectorAll('img[data-abmedia],img[data-abcut="1"]').forEach(img=>{
  if(img.dataset.abcutFb==='1')return;img.dataset.abcutFb='1';try{img.style.background='#fff'}catch(_){}
  const pathOf=()=>abCutMediaPath(img.getAttribute('data-abmedia')||img.getAttribute('src')||'');
  const reveal=()=>{if(img.naturalWidth>0)abCutMarkPh(img,false)};
  const run=()=>{
    if(img.naturalWidth>0){reveal();return}
    abCutMarkPh(img,true);
    const path=pathOf(),n=img.getAttribute('data-abn')||'',ds=img.getAttribute('data-abds')||'',eid=img.getAttribute('data-abeid')||'';
    if(!path)return;
    const cur=img.getAttribute('src')||'';
    if(/\/media\//.test(cur)&&!/\/cutout\//.test(cur)){img.src=abCutDisplaySrc(path);return}
    abCutoutFetch(path,n,ds,eid).then(src=>{
      if(!src||!img.isConnected)return;
      img.removeAttribute('data-abcut-done');
      const u=String(src)+(String(src).indexOf('?')>=0?'&':'?')+'v='+Date.now();
      img.addEventListener('load',reveal,{once:true});
      img.src=u;
    }).catch(()=>{});
  };
  img.addEventListener('load',reveal);
  img.addEventListener('error',run);
  if(img.complete){if(img.naturalWidth>0)reveal();else run()}
})}
function abCutKey(path,n,ds){return path+'|'+(n||'')+'|'+(ds||'')}
function abCutCached(path,n,ds){const k=abCutKey(path,n,ds);if(AB_CUT_MEM.has(k))return AB_CUT_MEM.get(k);try{const s=sessionStorage.getItem('abcut:'+k);if(s){AB_CUT_MEM.set(k,s);return s}}catch(_){}return''}
function abCutRemember(path,n,ds,src){const k=abCutKey(path,n,ds);AB_CUT_MEM.set(k,src);try{sessionStorage.setItem('abcut:'+k,src)}catch(_){}}
function abCutApplyImg(img,src){if(!img||!src||img.getAttribute('data-abcut-done')==='1')return;const cur=img.getAttribute('src')||img.src||'';if(cur===src){img.setAttribute('data-abcut-done','1');if(img.complete&&img.naturalWidth>0)abAzMarkReady(src);return}const finish=()=>{if(!img.isConnected||img.getAttribute('data-abcut-done')==='1')return;img.setAttribute('data-abcut-done','1');try{img.loading='eager'}catch(_){}try{img.dataset.abazWatch=''}catch(_){}img.src=src;try{if(typeof img.decode==='function')img.decode().then(()=>abAzMarkReady(src)).catch(()=>{})}catch(_){};if(img.complete&&img.naturalWidth>0)abAzMarkReady(src);const slide=img.closest&&img.closest('.abaz-slide');if(slide){try{abAzPreloadSlides(slide)}catch(_){};try{abAzBindSlideLoads(slide)}catch(_){};const waitingOn=!!(img.classList.contains('on')&&!abAzImgReady(img));try{abAzUpdateLoad(slide,waitingOn)}catch(_){}}};const already=!!(img.complete&&img.naturalWidth>0);if(!already){finish();return}const pre=new Image();pre.onload=finish;pre.onerror=finish;pre.src=src;if(pre.complete&&pre.naturalWidth>0)finish()}
async function abCutoutFetch(path,name,beschreibung,eid){
  const n=String(name||'').slice(0,160), ds=String(beschreibung||'').slice(0,500);
  if(!path||(!n&&!ds))return null;
  const hit=abCutCached(path,n,ds); if(hit)return hit;
  const ck=abCutKey(path,n,ds);
  if(AB_CUT_WAIT.has(ck))return AB_CUT_WAIT.get(ck);
  const job=(async()=>{
    try{
      const body={path,name:n,beschreibung:ds};if(eid)body.eid=String(eid).slice(0,128);
      const r=await fetch('/api/ai/cutout',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)});
      const d=await r.json().catch(()=>({}));
      if(d&&d.objekt&&eid)abObjRemember(eid,d.objekt);
      if(d&&d.ok&&d.src){abCutRemember(path,n,ds,d.src);return d.src}
    }catch(_){}
    return null;
  })();
  AB_CUT_WAIT.set(ck,job);
  try{return await job}finally{AB_CUT_WAIT.delete(ck)}
}

async function abProdCutoutSave(mediaList, name, beschreibung){
  const T=x=>typeof tr=='function'?tr(x):x;
  const list=Array.isArray(mediaList)?mediaList:[];
  if(!list.length)return list;
  const tok=await getValidToken(); if(!tok||!curUser)return list;
  const pw=$('#mprog'),bar=$('#mbar'),pt=$('#mptxt');
  const showNote=()=>{try{if(pw){pw.hidden=false}if(bar)bar.style.width='100%';if(pt)pt.textContent=T('Hintergrund wird entfernt…')}catch(_){}};
  const out=[];
  for(const m of list){
    if(!m||!m.url){out.push(m);continue}
    const isVid=m.type==='video'||/^video\//i.test(String(m.type||''))||/\.(mp4|webm|mov)(\?|$)/i.test(String(m.url));
    if(isVid){out.push(m);continue}
    if(m.studioApplied||abStudioKeepBg(m)){out.push(m);continue}
    const path=(String(m.url).match(/^(?:https?:\/\/[^\/?#]+)?(\/media\/[A-Za-z0-9_-]{1,128}\/[A-Za-z0-9]{6,64})/i)||[])[1];
    if(!path){out.push(m);continue}
    if(!String(name||'').trim()&&!String(beschreibung||'').trim()){out.push(m);continue}
    showNote();
    try{
      const r=await fetch('/api/ai/cutout',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({mode:'product-save',path,name:String(name||'').slice(0,160),beschreibung:String(beschreibung||'').slice(0,2000)})});
      const d=await r.json().catch(()=>({}));
      if(d&&d.ok&&d.url){
        const u=String(d.url).startsWith('http')?d.url:(location.origin+d.url);
        out.push(Object.assign({},m,{url:u,type:d.type||'image',cutout:true,srcPath:path}));
        continue;
      }
    }catch(_){}
    out.push(m);
  }
  try{if(pw)pw.hidden=true}catch(_){}
  return out;
}

function abCutoutEnhance(root){
  try{
    const scope=root||document;
    const imgs=[...scope.querySelectorAll('img[data-abcut="1"],img[data-abmedia]')];
    imgs.forEach(img=>{
      const raw=img.getAttribute('src')||img.src||'';
      const path=abCutMediaPath(img.getAttribute('data-abmedia')||raw);
      if(path&&/\/media\//.test(raw)&&!/\/cutout\//.test(raw)){img.setAttribute('data-abmedia',path);img.src=abCutDisplaySrc(path)}
    });
    try{abCutBindFallback(scope)}catch(_){};
    try{abObjBind(scope)}catch(_){};
  }catch(_){}
}

let abAzSlideTimer=null;
const AB_AZ_READY=new Map();
function abAzNormSrc(src){src=String(src||'').trim();if(!src)return'';try{const u=new URL(src,(typeof location!=='undefined'&&location.origin)||'https://about-buy.com');return u.pathname+u.search}catch(_){return src}}
function abAzMarkReady(src){src=abAzNormSrc(src);if(src)AB_AZ_READY.set(src,1)}
function abAzPreloadSlides(root){
  try{
    const scope=root||document;
    scope.querySelectorAll('.abaz-slide img').forEach(img=>{
      try{img.loading='eager'}catch(_){}
      const src=img.getAttribute('src')||img.src||'';
      if(!src)return;
      if(img.complete&&img.naturalWidth>0){abAzMarkReady(src);return}
      const pre=new Image();
      pre.onload=()=>abAzMarkReady(src);
      pre.src=src;
      try{if(typeof img.decode==='function')img.decode().then(()=>abAzMarkReady(src)).catch(()=>{})}catch(_){}
    });
  }catch(_){}
}
function abAzImgReady(el){
  if(!el)return false;
  if(!el.tagName||String(el.tagName).toLowerCase()!=='img')return true;
  const raw=el.currentSrc||el.getAttribute('src')||el.src||'';
  const src=abAzNormSrc(raw);
  if(el.complete&&el.naturalWidth>0){abAzMarkReady(raw);return true}
  return !!(src&&AB_AZ_READY.get(src));
}
function abAzSlideStats(slide){const imgs=[...slide.querySelectorAll('img')];return{total:imgs.length,ready:imgs.filter(abAzImgReady).length}}
function abAzUpdateLoad(slide,waitingNext){
  if(!slide)return;
  const box=slide.querySelector('.abaz-load'),lbl=box&&box.querySelector('.abaz-load-lbl'),fill=box&&box.querySelector('.abaz-load-fill');
  const {total,ready}=abAzSlideStats(slide);
  const waiting=!!(waitingNext||(total&&ready<total));
  if(!total){if(box)box.hidden=true;slide.classList.remove('abaz-ready');return}
  if(waiting){
    slide.classList.remove('abaz-ready');
    if(box){box.hidden=false;box.removeAttribute('hidden')}
    if(fill)fill.style.width=Math.round(ready/total*100)+'%';
    if(lbl){
      const T=x=>typeof tr=='function'?tr(x):x;
      let idx=ready+1;
      if(waitingNext){
        const els=[...slide.querySelectorAll('[data-i]')];
        let i=els.findIndex(e=>e.classList.contains('on'));
        if(i<0)i=0;
        idx=(i+1)%Math.max(els.length,1)+1;
      }
      idx=Math.min(total,Math.max(1,idx));
      lbl.hidden=false;
      lbl.textContent=T('Foto {0} von {1} wird geladen…').replace('{0}',String(idx)).replace('{1}',String(total));
    }
  }else{
    if(fill)fill.style.width='100%';
    if(lbl)lbl.hidden=true;
    if(box)box.hidden=true;
    slide.classList.add('abaz-ready');
  }
}
function abAzRestartTick(slide){const span=slide&&slide.querySelector('.abaz-tick>span');if(!span)return;span.style.animation='none';void span.offsetWidth;span.style.animation=''}
function abAzBindSlideLoads(root){
  try{
    const scope=root||document;
    scope.querySelectorAll('.abaz-slide').forEach(slide=>{
      const upd=()=>abAzUpdateLoad(slide,false);
      slide.querySelectorAll('img').forEach(img=>{
        if(img.dataset.abazWatch==='1')return;
        img.dataset.abazWatch='1';
        img.addEventListener('load',upd);
        img.addEventListener('error',upd);
        try{if(typeof img.decode==='function')img.decode().then(upd).catch(upd)}catch(_){}
      });
      upd();
    });
  }catch(_){}
}
function abAzStillsOf(el){try{const a=JSON.parse((el&&el.getAttribute('data-abaz-stills'))||'[]');return Array.isArray(a)?a.map(x=>String(x||'')).filter(Boolean):[]}catch(_){return[]}}function abAzApplyStill(el,u,pix){if(!el||!u||String(el.tagName||'').toLowerCase()!=='img')return;const media=(typeof abCutMediaPath==='function'&&abCutMediaPath(u))||u,disp=(typeof abCutDisplaySrc==='function'&&abCutDisplaySrc(u))||u;el.setAttribute('data-abaz-pix',String(pix||0));if(media)el.setAttribute('data-abmedia',media);const prev=el.getAttribute('src')||el.src||'';const same=((typeof abCutMediaPath==='function'&&abCutMediaPath(prev))||prev)===((typeof abCutMediaPath==='function'&&abCutMediaPath(disp))||disp);if(same)return;try{if(typeof AB_AZ_READY!=='undefined'&&typeof abAzNormSrc==='function'){AB_AZ_READY.delete(abAzNormSrc(prev));AB_AZ_READY.delete(abAzNormSrc(disp))}}catch(_){}try{el.removeAttribute('src')}catch(_){}el.setAttribute('src',disp);try{el.src=disp}catch(_){}try{el.loading='eager'}catch(_){}const pre=new Image();pre.onload=()=>{try{abAzMarkReady(disp)}catch(_){}};pre.src=disp;try{if(typeof el.decode==='function')el.decode().then(()=>{try{abAzMarkReady(disp)}catch(_){}}).catch(()=>{})}catch(_){}}function abAzCycleStill(el){if(el&&el.classList&&el.classList.contains('on'))return false;const stills=abAzStillsOf(el);if(stills.length<2)return false;const id=String((el.getAttribute&&(el.getAttribute('data-abeid')||el.getAttribute('data-abn')))||'');const shown=el.getAttribute('src')||el.src||'';const shownK=(typeof abCutMediaPath==='function'&&abCutMediaPath(shown))||shown;const cur=(_abAzPixChosen.has(id)?+_abAzPixChosen.get(id):(+el.getAttribute('data-abaz-pix')||0))%stills.length;let i=(cur+1)%stills.length;const key=u=>(typeof abCutMediaPath==='function'&&abCutMediaPath(u))||u;if(shownK&&key(stills[i])===shownK)i=(i+1)%stills.length;if(shownK&&key(stills[i])===shownK)return false;if(id){try{_abAzPixChosen.set(id,i);const m=abAzPixMap();m[id]=i+1;abAzPixSave(m)}catch(_){}}abAzApplyStill(el,stills[i],i);return true}function abAzPreloadNextStills(root){try{(root||document).querySelectorAll('.abaz-slide img[data-abaz-stills]').forEach(el=>{const stills=abAzStillsOf(el);if(stills.length<2)return;const cur=(+el.getAttribute('data-abaz-pix')||0)%stills.length;const u=stills[(cur+1)%stills.length];const disp=(typeof abCutDisplaySrc==='function'&&abCutDisplaySrc(u))||u;if(!disp)return;const pre=new Image();pre.onload=()=>{try{abAzMarkReady(disp)}catch(_){}};pre.src=disp})}catch(_){}}
const abAzSlideState=new Map();
function abAzTileKey(slide){const card=slide&&slide.closest('.abaz-card');if(!card)return '';const k=card.getAttribute('data-azk')||card.getAttribute('data-azq')||card.getAttribute('data-azd')||card.getAttribute('data-azfeat')||'';const t=((card.querySelector('.abaz-h')||{}).textContent||'').replace(/\s+/g,' ').trim();return k+'|'+t}
function abAzSaveStates(root){try{(root||document).querySelectorAll('.abaz-slide[data-abaz-ss]').forEach(slide=>{const key=abAzTileKey(slide);if(!key)return;const els=[...slide.querySelectorAll('[data-i]')];let i=els.findIndex(e=>e.classList.contains('on'));if(i<0)i=0;const photos={};els.forEach(el=>{const id=el.getAttribute('data-abeid')||el.getAttribute('data-abn')||'';if(id)photos[id]=+el.getAttribute('data-abaz-pix')||0});abAzSlideState.set(key,{i:i,photos:photos,at:Date.now()})})}catch(_){}}
function abAzRestoreStates(root){try{(root||document).querySelectorAll('.abaz-slide[data-abaz-ss]').forEach(slide=>{const st=abAzSlideState.get(abAzTileKey(slide));if(!st)return;const els=[...slide.querySelectorAll('[data-i]')];if(!els.length)return;els.forEach(el=>{const id=el.getAttribute('data-abeid')||el.getAttribute('data-abn')||'';const stills=abAzStillsOf(el);if(id&&st.photos&&st.photos[id]!=null&&stills.length){const pix=((+st.photos[id])%stills.length);try{_abAzPixChosen.set(id,pix)}catch(_){}abAzApplyStill(el,stills[pix],pix)}el.classList.remove('on')});const i=Math.max(0,Math.min(els.length-1,+st.i||0));els[i].classList.add('on')})}catch(_){}}
function abAzPreloadElNext(el){try{const stills=abAzStillsOf(el);if(stills.length<2)return;const cur=(+el.getAttribute('data-abaz-pix')||0)%stills.length;const u=stills[(cur+1)%stills.length];const disp=(typeof abCutDisplaySrc==='function'&&abCutDisplaySrc(u))||u;if(!disp)return;const pre=new Image();pre.onload=()=>{try{abAzMarkReady(disp)}catch(_){}};pre.src=disp}catch(_){}}
function abAzSlideTick(){const slides=document.querySelectorAll('.abaz-slide[data-abaz-ss]');if(!slides.length){if(abAzSlideTimer){clearInterval(abAzSlideTimer);abAzSlideTimer=null}return}slides.forEach(slide=>{const els=[...slide.querySelectorAll('[data-i]')];if(els.length<2)return;let i=els.findIndex(e=>e.classList.contains('on'));if(i<0)i=0;let next=null,nextI=-1;for(let s=1;s<=els.length;s++){const ni=(i+s)%els.length,cand=els[ni];if(cand===els[i])continue;if(abAzImgReady(cand)){next=cand;nextI=ni;break}if(cand&&String(cand.tagName||'').toLowerCase()==='img'){try{cand.loading='eager'}catch(_){}const src=cand.getAttribute&&(cand.getAttribute('src')||cand.src)||'';if(src&&!AB_AZ_READY.get(src)){const pre=new Image();pre.onload=()=>abAzMarkReady(src);pre.src=src}}}if(!next){abAzUpdateLoad(slide,true);return}const wrapped=nextI<i;els[i].classList.remove('on');next.classList.add('on');if(wrapped){const hidden=els.filter(el=>el!==next);hidden.forEach(abAzPreloadElNext);const slideEl=slide;setTimeout(()=>{if(!slideEl||!slideEl.isConnected)return;hidden.forEach(el=>{if(!el.isConnected||el.classList.contains('on'))return;abAzCycleStill(el)});try{abAzPreloadNextStills(slideEl)}catch(_){}},520)}abAzUpdateLoad(slide,false);abAzRestartTick(slide)})}
function abAzSlidesStart(){abAzPreloadSlides(document);abAzPreloadNextStills(document);abAzBindSlideLoads(document);try{abAzRestoreStates(document)}catch(_){}if(abAzSlideTimer)return;if(!document.querySelector('.abaz-slide[data-abaz-ss]'))return;abAzSlideTimer=setInterval(abAzSlideTick,3000)}
function abAzBind(root){const v=root||document;v.querySelectorAll('[data-azq]').forEach(b=>b.onclick=()=>{const q=b.getAttribute('data-azq')||'';abIdea={mode:'q',v:q,label:q};$('#q').value=q;if($('#cat'))$('#cat').value='';abRQPush(q);render()});
v.querySelectorAll('[data-azk]').forEach(b=>b.onclick=()=>{const k=b.getAttribute('data-azk')||'';abIdea={mode:'k',v:k,label:k};$('#q').value='';try{setCat(k)}catch(_){if($('#cat'))$('#cat').value=k};render()});
v.querySelectorAll('[data-azd]').forEach(b=>b.onclick=()=>{abIdea={mode:'disc',v:'1',label:'Angebote mit Rabatt'};$('#q').value='';if($('#cat'))$('#cat').value='';render()});
const cl=v.querySelector('#abaz-clear');if(cl)cl.onclick=()=>{abIdea=null;$('#q').value='';if($('#cat'))$('#cat').value='';render()};
v.querySelectorAll('.abaz-prev,.abaz-next').forEach(b=>b.onclick=()=>{const r=document.getElementById(b.dataset.azrail);if(!r)return;r.scrollBy({left:b.classList.contains('abaz-next')?300:-300,behavior:'smooth'})});abAzSlidesStart();try{abCutoutEnhance(v)}catch(_){}}


function pkatCatOpts(val){const C=[...new Set(AB_PROD_CATS.concat(abCats().map(x=>x.k)))],v=abCatNorm(val||'');if(v&&!C.some(c=>c.toLowerCase()===v.toLowerCase()))C.push(v);return C}
function pkatMarkManual(inp){if(!inp)return;inp.dataset.manual='1';abAiSeq++;if(abAiAbort)abAiAbort.abort()}
function pkatSyncUI(){const inp=document.getElementById('pkatin');if(!inp)return;const v=abCatNorm(inp.value),clr=document.getElementById('pkatclear');if(clr)clr.hidden=!v;document.querySelectorAll('#pkatchips [data-pkat]').forEach(b=>{const on=!!(v&&abCatNorm(b.getAttribute('data-pkat')).toLowerCase()===v.toLowerCase());b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')})}
function pkatOnInput(el,ev){if(ev&&ev.isTrusted)pkatMarkManual(el);pkatSyncUI()}
function pkatClear(){const inp=document.getElementById('pkatin');if(!inp)return;inp.value='';pkatMarkManual(inp);pkatSyncUI();const box=document.getElementById('pkatai'),T=x=>typeof tr=='function'?tr(x):x;if(box)box.innerHTML='<small>'+esc(T('Kategorieauswahl aufgehoben.'))+'</small>'}
function pkatPick(cat){const inp=document.getElementById('pkatin');if(!inp)return;const cur=abCatNorm(inp.value),next=abCatNorm(cat);if(cur&&next&&cur.toLowerCase()===next.toLowerCase()){pkatClear();return}inp.value=next;pkatMarkManual(inp);pkatSyncUI();const box=document.getElementById('pkatai');if(box)box.innerHTML=''}
function pkatSel(k,ef){abAiReset();const val=abCatNorm(ef[k]||''),C=pkatCatOpts(val),T=x=>typeof tr=='function'?tr(x):x;const chips=C.map(c=>{const on=val&&c.toLowerCase()===val.toLowerCase();return`<button type="button" class="pill${on?' on':''}" data-pkat="${esc(c)}" aria-pressed="${on?'true':'false'}" onclick="pkatPick(this.getAttribute('data-pkat'))">${esc(c)}</button>`}).join('');return`<input name="${k}" id="pkatin" oninput="pkatOnInput(this,event)" list="pkatlist" value="${esc(val)}" maxlength="40" autocomplete="off" placeholder="${esc(T('Kategorie wählen oder neu eingeben'))}" onblur="this.value=abCatNorm(this.value);pkatSyncUI()"><datalist id="pkatlist">${C.map(c=>`<option value="${esc(c)}"></option>`).join('')}</datalist><div class="pkatchips" id="pkatchips" role="group" aria-label="${esc(T('Kategorien'))}">${chips}</div><button type="button" class="pkatclear" id="pkatclear" ${val?'':'hidden'} onclick="pkatClear()">${esc(T('Auswahl aufheben'))}</button><div style="font-size:12px;color:#666;margin-top:3px">${esc(T('Neue Kategorie einfach eintippen.'))}</div><div class="pkatai" id="pkatai" aria-live="polite"></div>`}
let abAiSeq=0,abAiFile=null,abAiAbort=null;
function abAiReset(){abAiSeq++;if(abAiAbort)abAiAbort.abort();abAiAbort=null;abAiFile=null;const b=document.getElementById('pkatai');if(b)b.innerHTML=''}
function abAiCheck(items){if(abAiFile&&!(items||[]).some(it=>it&&it.f===abAiFile))abAiReset()}
function abShrink(f){return new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{try{const W=im.naturalWidth||im.width,Hh=im.naturalHeight||im.height,s=Math.min(1,512/Math.max(W,Hh)),w=Math.max(1,Math.round(W*s)),h=Math.max(1,Math.round(Hh*s)),cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);URL.revokeObjectURL(u);res(cv.toDataURL('image/jpeg',0.8))}catch(e){URL.revokeObjectURL(u);rej(e)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('decode'))};im.src=u})}
async function abAiCat(f){const inp=document.getElementById('pkatin'),box=document.getElementById('pkatai');if(!inp||!box||!f||!/^image\//i.test(f.type||'')||/svg/i.test(f.type))return;if(f.size>MED_LIM.image)return;if(abAiAbort)abAiAbort.abort();const ctl=abAiAbort=new AbortController(),my=++abAiSeq;abAiFile=f;const initial=inp.value;inp.oninput=ev=>{if(ev.isTrusted){inp.dataset.manual='1';abAiSeq++;ctl.abort();box.textContent='Kategorie manuell gewählt – deine Auswahl bleibt erhalten.'}pkatSyncUI()};const T=x=>typeof tr=='function'?tr(x):x,msg=t=>{if(my===abAiSeq&&document.body.contains(box))box.innerHTML='<small>'+esc(T(t))+'</small>'};
  box.innerHTML='<span class="pkai-l">🔍 '+esc(T('KI analysiert das Foto…'))+'</span>';
  try{let img;try{img=await abShrink(f)}catch(_){msg('Dieses Fotoformat kann für den KI-Vorschlag nicht gelesen werden.');return}if(my!==abAiSeq)return;
    const tok=await getValidToken();if(!tok){msg('Für den KI-Kategorievorschlag bitte anmelden.');return}
    if(my!==abAiSeq||!document.body.contains(box))return;
    const r=await fetch('/api/ai/category',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},signal:ctl.signal,body:JSON.stringify({img,cats:[...new Set(AB_PROD_CATS.concat(abCats().map(x=>x.k)))].slice(0,60)})});const d=await r.json().catch(()=>({}));
    if(my!==abAiSeq||!document.body.contains(box))return;
    if(r.status==429){msg('Zu viele KI-Anfragen – bitte später erneut versuchen.');return}
    if(!r.ok){msg('KI-Vorschlag gerade nicht verfügbar.');return}
    const k=abCatNorm(d.kategorie);if(!k){msg('Die KI konnte auf dem Foto keine Kategorie erkennen.');return}
    const hit=abCats().find(c=>c.k.toLowerCase()===k.toLowerCase());
    if(!hit||(+d.sicher||0)<0.6){msg('Keine ausreichend sichere bestehende Kategorie erkannt. Bitte Kategorie manuell wählen.');return}
    if(inp.dataset.manual==='1'||inp.value!==initial){msg('Kategorie manuell gewählt – deine Auswahl bleibt erhalten.');return}
    inp.value=hit.k;inp.dispatchEvent(new Event('input',{bubbles:true}));pkatSyncUI();
    msg('Kategorie automatisch gewählt: '+hit.k+' – du kannst sie jederzeit ändern.');
  }catch(e){if(e.name!=='AbortError')msg('KI-Vorschlag gerade nicht verfügbar. Bitte Kategorie manuell wählen.')}}


function abCatCanon(s){const k=String(s||'').trim();if(!k)return'';const hit=AB_PROD_CATS.find(c=>c.toLowerCase()===k.toLowerCase());return hit||''}
const AB_PROD_CATS=["Elektronik", "Computer & Laptops", "Computer & Zubehör", "Handy & Tablet", "Mode & Accessoires", "Schuhe", "Taschen & Geldbörsen", "Schmuck & Uhren", "Haushalt", "Haushaltsgeräte", "Möbel", "Garten", "Werkzeug & Baumarkt", "Sport & Freizeit", "Haustiere", "Spielzeug & Baby", "Bücher & Medien", "Lebensmittel & Getränke", "Beauty & Gesundheit", "Auto & Motorrad", "Büro & Papier", "Dienstleistungen", "Sonstiges"];
function abSpellSame(a,b){const n=s=>String(s==null?'':s).normalize('NFC').replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').replace(/\s+/g,' ').trim();return n(a)===n(b)}
function abSpellField(label,orig,neu){return abSpellSame(orig,neu)?`<div><label>${label}</label><div class="absp-ok">Keine Korrektur nötig</div></div>`:`<div><label>${label}</label><div class="absp-was">${esc(orig||'')}</div><div class="absp-new">${esc(neu||'')}</div></div>`}
function abSpellDialog(origName,origDesc,newName,newDesc){return new Promise(resolve=>{
  const ov=document.createElement('div');ov.className='absp-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.innerHTML=`<div class="absp-box"><h3>✏️ Korrekturvorschläge</h3><p class="nfmuted" style="margin:0 0 8px">Rechtschreibung/Grammatik (Bedeutung, Marken, Preise und Einheiten bleiben erhalten).</p>
  <div class="absp-diff">${abSpellField('Produktname',origName,newName)}${abSpellField('Beschreibung',origDesc,newDesc)}</div>
  <div class="absp-actions"><button type="button" class="btn p" data-sp="apply">Übernehmen &amp; speichern</button><button type="button" class="btn" data-sp="keep">Ohne Änderung speichern</button><button type="button" class="btn s" data-sp="back">Zurück</button></div></div>`;
  document.body.appendChild(ov);
  const done=v=>{try{ov.remove()}catch(_){}resolve(v)};
  ov.addEventListener('click',e=>{if(e.target===ov)done('back')});
  ov.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>done(b.getAttribute('data-sp')));
})}
async function abSpellCheck(name,desc){const tok=await getValidToken();if(!tok)return null;const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),12000);
  try{const r=await fetch('/api/ai/spell',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},signal:ctl.signal,body:JSON.stringify({name:String(name||'').slice(0,160),beschreibung:String(desc||'').slice(0,4000)})});
    clearTimeout(tm);if(!r.ok)return null;const d=await r.json().catch(()=>null);if(!d||!d.ok)return null;return d}catch(_){clearTimeout(tm);return null}}
/* Alva AI auto-category (passive): runs in the background after a product is created or edited. Manual seller choices (f.katManual) are never overwritten; re-runs only when title/description/photos changed (f.aiKatSig). */
function abAutoCatSig(f){f=f||{};let ph='';try{ph=firmMedia(f).filter(x=>!x.v).map(x=>x.u).slice(0,3).join('|')}catch(_){}const s=String(f.name||'').trim()+'\u0001'+String(f.beschreibung||'').trim()+'\u0001'+ph;let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=((a*33)^c)>>>0;b=((b*31)+c)>>>0}return a.toString(36)+b.toString(36)+'.'+s.length.toString(36)}
function abAutoCatPrep(f,prev){if(!f)return;prev=prev||{};let touched=false;try{const inp=document.getElementById('pkatin');touched=!!(inp&&inp.dataset.manual==='1')}catch(_){}
  const k=abCatNorm(f.kategorie),same=!!(k&&abCatNorm(prev.kategorie)===k);delete f.katManual;delete f.aiKategorie;delete f.aiKatSig;
  if(touched){if(k&&k!=='Sonstiges'&&!same)f.katManual=true;else if(same&&(prev.katManual===true||abRecatIsManual(prev)))f.katManual=true;else if(same&&prev.aiKategorie)f.aiKategorie=true;return}
  if(same){if(prev.katManual===true)f.katManual=true;else if(prev.aiKategorie===true||prev.aiKategorie==='1'||prev.aiKategorie===1)f.aiKategorie=true;else if(abRecatIsManual(prev))f.katManual=true}
  if(!f.katManual&&prev.aiKatSig)f.aiKatSig=String(prev.aiKatSig)}
const abAutoCatBusy=new Set();
async function abAiCategorizeSaved(entry){const id=String(entry&&entry.id||'');try{if(!entry||entry.t!=='produkt'||!curUser||!id||abAutoCatBusy.has(id))return;const f=entry.f||{};if(f.katManual===true)return;
  const sig=abAutoCatSig(f),k0=abCatNorm(f.kategorie);if(f.aiKatSig===sig&&k0)return;abAutoCatBusy.add(id);
  const tok=await getValidToken();if(!tok)return;const urls=firmMedia(f).filter(x=>!x.v).map(x=>x.u).slice(0,3);
  let d=null;for(let i=0;i<2&&!d;i++){try{const r=await fetch('/api/ai/category',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({mode:'product',name:f.name||'',beschreibung:f.beschreibung||'',urls:i?[]:urls,cats:AB_PROD_CATS})});const j=await r.json().catch(()=>({}));if(r.ok&&j&&j.ok){d=j;break}if(r.status===401||r.status===429||r.status===503)return}catch(_){}await new Promise(r=>setTimeout(r,600))}
  if(!d)return;const k=abCatCanon(abCatNorm(d.kategorie));if(!k)return;const sure=Math.max(0,Math.min(1,+d.sicher||0));
  const cur=(getE()||[]).find(e=>e&&String(e.id)===id)||entry,cf=Object.assign({},cur.f||{});if(cf.katManual===true||abAutoCatSig(cf)!==sig)return;
  const ck=abCatNorm(cf.kategorie),empty=!ck||ck==='Sonstiges';let next=ck;
  if(k!==ck){if(empty&&k!=='Sonstiges')next=k;else if(empty&&!ck)next=k;else if(!empty&&k!=='Sonstiges'&&sure>=0.6)next=k}
  const changed=next!==ck;if(!changed&&cf.aiKatSig===sig&&(cf.aiKategorie||!next))return;
  cf.kategorie=next;if(next)cf.aiKategorie=true;cf.aiKatSig=sig;delete cf.katManual;
  const ok=await saveEntryToCloud(Object.assign({},cur,{f:cf}),true);if(ok&&changed){try{toast('✨ Alva AI · Kategorie: '+next)}catch(_){}try{render()}catch(_){}}}catch(_){}finally{abAutoCatBusy.delete(id)}}

function abRecatIsManual(f){f=f||{};const k=abCatNorm(f.kategorie);if(!k||k==='Sonstiges')return false;if(f.aiKategorie===true||f.aiKategorie==='1'||f.aiKategorie===1)return false;return!!abCatCanon(k)}


function abDiscInfo(f){f=f||{};const rawAn=f.rabattAn;if(!(rawAn===true||rawAn===1||rawAn==='1'||rawAn==='true'||rawAn==='on'))return null;const orig=typeof parsePrice==='function'?parsePrice(f.preis):0;if(!(orig>0))return null;if(f.rabattBis){const ds=String(f.rabattBis).slice(0,10);if(/^\d{4}-\d{2}-\d{2}$/.test(ds)){const end=Date.parse(ds+'T23:59:59');if(isFinite(end)&&Date.now()>end)return null}}const typ=String(f.rabattTyp||'pct');let neu=0,pct=0;if(typ==='eur'||typ==='preis'){neu=parsePrice(f.rabattNeu);if(!(neu>0)||!(neu<orig))return null;pct=Math.max(1,Math.min(99,Math.round((1-neu/orig)*100)))}else{pct=parseInt(String(f.rabattPct||'').replace(/[^\d]/g,''),10);if(!(pct>=1&&pct<=90))return null;neu=Math.round(orig*(100-pct))/100;if(!(neu>0)||!(neu<orig))return null}return{orig,neu,pct,bis:f.rabattBis?String(f.rabattBis).slice(0,10):''}}
function abPriceHtml(it,cls){const p=+(it&&it.p||0),op=+(it&&it.op||0),d=+(it&&it.disc||0);if(d>0&&op>p){const b=`<span class="abdisc-b">-${d}&nbsp;% Rabatt</span>`;return `<span class="${cls||'abprice'}">${b}<span class="abwas">${eur(op)}</span><span class="abnow">${eur(p)}</span></span>`}return eur(p)}
function abRabattHtml(ef){ef=ef||{};const on=ef.rabattAn===true||ef.rabattAn===1||ef.rabattAn==='1'||ef.rabattAn==='true'||ef.rabattAn==='on'||!!abDiscInfo(ef);const typ=ef.rabattTyp==='eur'||ef.rabattTyp==='preis'?'eur':'pct';return `<div class="abrb" id="abrb"><h3>🏷️ Rabatt</h3><label class="abrb-tog"><input type="checkbox" id="abr_on" ${on?'checked':''}> Rabatt aktivieren</label><div id="abr_body" style="${on?'':'display:none'}"><div class="abrb-row"><label>Art<select id="abr_typ"><option value="pct" ${typ==='pct'?'selected':''}>Prozent (%)</option><option value="eur" ${typ==='eur'?'selected':''}>Neuer Preis (€)</option></select></label><label id="abr_pct_wrap">Prozent (1–90)<input type="number" id="abr_pct" min="1" max="90" step="1" value="${esc(ef.rabattPct||'')}"></label><label id="abr_eur_wrap" style="${typ==='eur'?'':'display:none'}">Neuer Preis (€)<input type="number" id="abr_neu" min="0.01" step="0.01" value="${esc(ef.rabattNeu||'')}"></label><label>Rabatt bis (optional)<input type="date" id="abr_bis" value="${esc(ef.rabattBis?String(ef.rabattBis).slice(0,10):'')}"></label></div><div class="abrb-prev" id="abr_prev">Vorschau erscheint hier</div></div></div>`}
function abRabattBind(){const on=$('#abr_on'),body=$('#abr_body'),typ=$('#abr_typ'),pw=$('#abr_pct_wrap'),ew=$('#abr_eur_wrap'),prev=$('#abr_prev');if(!on)return;const sync=()=>{body.style.display=on.checked?'':'none';const t=typ.value;pw.style.display=t==='pct'?'':'none';ew.style.display=t==='eur'?'':'none';const orig=parsePrice((document.querySelector('#gf [name=preis]')||{}).value);if(!on.checked){prev.textContent='Kein Rabatt';return}if(!(orig>0)){prev.textContent='Bitte zuerst einen gültigen Preis (€) eingeben.';return}let neu=0,pct=0;if(t==='eur'){neu=parsePrice($('#abr_neu').value);if(!(neu>0)){prev.textContent='Neuen Preis eingeben.';return}if(!(neu<orig)){prev.textContent='Neuer Preis muss unter dem Originalpreis liegen.';return}pct=Math.round((1-neu/orig)*100)}else{pct=parseInt($('#abr_pct').value,10);if(!(pct>=1&&pct<=90)){prev.textContent='Prozent zwischen 1 und 90.';return}neu=Math.round(orig*(100-pct))/100}prev.innerHTML=`statt <span class="abwas">${eur(orig)}</span> jetzt <span class="abnow">${eur(neu)}</span> <span class="abdisc-b">-${pct}&nbsp;%</span>`};on.onchange=sync;typ.onchange=sync;['abr_pct','abr_neu','abr_bis'].forEach(id=>{const e=$('#'+id);if(e)e.oninput=sync});const pe=document.querySelector('#gf [name=preis]');if(pe)pe.addEventListener('input',sync);sync()}
function abRabattApply(f){const on=$('#abr_on');if(!on){delete f.rabattAn;delete f.rabattTyp;delete f.rabattPct;delete f.rabattNeu;delete f.rabattBis;return''}if(!on.checked){delete f.rabattAn;delete f.rabattTyp;delete f.rabattPct;delete f.rabattNeu;delete f.rabattBis;return''}const orig=parsePrice(f.preis);if(!(orig>0))return 'Für Rabatte brauchst du einen Zahlen-Preis (nicht VB/Anfrage).';const typ=$('#abr_typ').value||'pct';f.rabattAn='1';f.rabattTyp=typ;const bis=($('#abr_bis').value||'').slice(0,10);if(bis){if(!/^\d{4}-\d{2}-\d{2}$/.test(bis))return 'Ungültiges Rabatt-Datum.';f.rabattBis=bis}else delete f.rabattBis;if(typ==='eur'){const neu=parsePrice($('#abr_neu').value);if(!(neu>0))return 'Bitte neuen Preis eingeben.';if(!(neu<orig))return 'Neuer Preis muss kleiner als der Originalpreis sein.';f.rabattNeu=String(neu);delete f.rabattPct;const pct=Math.round((1-neu/orig)*100);if(pct<1)return 'Rabatt zu klein.';}else{const pct=parseInt($('#abr_pct').value,10);if(!(pct>=1&&pct<=90))return 'Prozent-Rabatt: 1–90 %.';f.rabattPct=String(pct);delete f.rabattNeu}if(!abDiscInfo(f))return 'Rabatt-Angaben ungültig.';return''}
function abShipParse(x){const raw=String(x==null?'':x).trim();if(!raw||/[+-]/.test(raw))return null;let t=raw.replace(/[^\d,.\s]/g,'').replace(/\s+/g,'');if(!t)return null;if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');const v=Math.round(parseFloat(t)*100)/100;return (Number.isFinite(v)&&v>=0&&v<=999.99)?v:null}
function abShipOn(f){f=f||{};return f.versandMit==='hermes'||f.versandMit===true||f.versandMit==='1'||f.versandMit==='on'}
function abShipOf(f){f=f||{};if(!abShipOn(f))return null;const z=String(f.versandZahlt||'');if(z==='verkaeufer'||z==='seller')return{carrier:'hermes',payer:'seller',price:0};if(z==='kaeufer'||z==='buyer'){const p=abShipParse(f.versandPreis);if(p==null)return null;return{carrier:'hermes',payer:'buyer',price:p}}return null}
function abShipText(ship){if(!ship)return '';if(ship.payer==='seller'||!(+ship.price>0))return 'Kostenloser Versand';const p=(typeof eur==='function'?eur(ship.price):((+ship.price).toFixed(2).replace('.',',')+' €'));return 'Versand mit Hermes: '+p}
function abShipHtml(ef){ef=ef||{};const on=abShipOn(ef);const z=String(ef.versandZahlt||'');const payer=z==='verkaeufer'||z==='seller'?'verkaeufer':(z==='kaeufer'||z==='buyer'?'kaeufer':'');const price=ef.versandPreis!=null&&ef.versandPreis!==''?String(ef.versandPreis).replace('.',','):'';return `<div class="abship" id="abship"><h3>📦 Versand</h3><label class="abship-tog"><input type="checkbox" id="abship_on" ${on?'checked':''}> Versand mit Hermes</label><div id="abship_body" style="${on?'':'display:none'}"><div class="abship-pay"><span>Versand zahlt:</span><label class="abship-r"><input type="radio" name="abship_pay" value="kaeufer" ${payer==='kaeufer'?'checked':''}> Käufer</label><label class="abship-r"><input type="radio" name="abship_pay" value="verkaeufer" ${payer==='verkaeufer'?'checked':''}> Verkäufer (kostenlos)</label></div><label id="abship_price_wrap" style="${payer==='kaeufer'?'':'display:none'}">Versandpreis (€)<input type="text" id="abship_price" inputmode="decimal" autocomplete="off" placeholder="z. B. 4,89" value="${esc(price)}"></label></div></div>`}
function abShipBind(){const on=$('#abship_on'),body=$('#abship_body'),pw=$('#abship_price_wrap');if(!on||!body)return;const sync=()=>{body.style.display=on.checked?'':'none';const payer=(document.querySelector('input[name=abship_pay]:checked')||{}).value||'';if(pw)pw.style.display=(on.checked&&payer==='kaeufer')?'':'none'};on.onchange=sync;document.querySelectorAll('input[name=abship_pay]').forEach(r=>r.onchange=sync);sync()}
function abShipApply(f){const on=$('#abship_on');if(!on||!on.checked){delete f.versandMit;delete f.versandZahlt;delete f.versandPreis;return ''}f.versandMit='hermes';const payer=(document.querySelector('input[name=abship_pay]:checked')||{}).value||'';if(payer!=='kaeufer'&&payer!=='verkaeufer')return 'Bitte wählen, wer den Versand zahlt.';f.versandZahlt=payer;if(payer==='verkaeufer'){delete f.versandPreis;return ''}const p=abShipParse(($('#abship_price')||{}).value);if(p==null)return 'Bitte einen Versandpreis zwischen 0 und 999,99 € eingeben.';f.versandPreis=p.toFixed(2);return ''}
function abCartShipOf(x){try{const e=x&&x.eid?getE().find(y=>String(y.id)==String(x.eid)&&y.t=='produkt'):null;return abShipOf(e&&e.f)}catch(_){return null}}
function abCartShipAmt(x){const s=abCartShipOf(x);const q=Math.max(0,Math.floor(typeof cartQty==='function'?cartQty(x):(+x.q||0)));return (s&&s.payer==='buyer')?Math.round((+s.price||0)*100*q)/100:0}
function abCartShipTot(){return cart.reduce((n,x)=>n+abCartShipAmt(x),0)}
function abCartShipNote(){let hermes=false,unset=false;cart.forEach(x=>{if(abCartShipOf(x))hermes=true;else unset=true});return{hermes,unset,ship:abCartShipTot()}}
function abCartShipRefresh(){const note=abCartShipNote();const shipEl=$('#abcart-ship');if(shipEl)shipEl.textContent=note.ship>0?eur(note.ship):'Kostenloser Versand';const sum=$('#abcart-sum');if(sum)sum.textContent=eur(cart.reduce((a,b)=>a+cartLineTotal(b),0)+note.ship)}
function coTrackUrl(id){return 'https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation/#'+encodeURIComponent(id)}
async function openOrders(startTab){
  if(!curUser){openAuth('Bitte melde dich an, um deine Bestellungen zu sehen.');return}
  const S=abSheet('📦 Meine Bestellungen');
  S.P.innerHTML=S.head+'<p class="abord-load">Lade Bestellungen…</p>';
  $('#ax').onclick=closeAuth;
  let data={bought:[],sold:[]};
  try{data=await coApi('orders')}catch(e){S.P.innerHTML=S.head+'<p>'+esc(e.status===401?'Bitte melde dich an, um deine Bestellungen zu sehen.':'Bestellungen konnten nicht geladen werden.')+'</p>';$('#ax').onclick=closeAuth;return}
  let tab=startTab==='sold'?'sold':'bought';
  const rec=()=>{
    const list=tab==='sold'?(data.sold||[]):(data.bought||[]);
    const tabs=`<div class="abord-tabs"><button type="button" class="btn s${tab==='bought'?' on':''}" data-abos="bought">Gekauft (${(data.bought||[]).length})</button><button type="button" class="btn s${tab==='sold'?' on':''}" data-abos="sold">Verkauft (${(data.sold||[]).length})</button></div>`;
    const cards=list.length?list.map(o=>{
      const items=(o.items||[]).map(i=>`${esc(i.q)} × ${esc(i.n)}`).join('<br>');
      const sh=o.shipping||{};
      const shipLine=sh.hasHermes?`<div class="abord-ship">${(+sh.total>0)?('Versand (Hermes): '+coEur(sh.total)):'Kostenloser Versand'}</div>`:(o.items&&o.items.length?'<div class="abord-hint">Versandkosten klärst du mit dem Verkäufer.</div>':'');
      const tid=o.tracking&&o.tracking.id;
      const link=tid?`<p><a class="abord-tlink" href="${esc(coTrackUrl(tid))}" target="_blank" rel="noopener">Sendung verfolgen</a> · ${esc(tid)}</p>`:'';
      let seller='';
      if(tab==='sold'){
        seller=`<div class="abord-track"><input class="in" data-abtrk="${esc(o.id)}" value="${esc(tid||'')}" placeholder="Sendungsnummer" autocomplete="off"><button type="button" class="btn s" data-abtrks="${esc(o.id)}">Sendungsnummer speichern</button></div>
        <button type="button" class="btn s abord-label" disabled>Hermes-Label erstellen</button><p class="abord-hint">bald verfügbar</p>`;
      }
      const feeLine=(tab==='sold'&&(+o.fee>0))?`<div class="abord-fee">${esc(tr('abzüglich Provision'))} (${esc(tr(o.feeLabel||(o.feeMinApplied?'mind. 0,30 € je Artikel':(o.feePct!=null?o.feePct+' %':'nach Kategorie, mind. 0,30 € je Artikel'))))}): ${coEur(o.fee)} · ${esc(tr('Auszahlung'))}: ${coEur(o.payout)}</div>`:'';
      return `<div class="abord-card" data-oid="${esc(o.id)}"><h4>${esc(o.id)}</h4><div>${items}</div>${shipLine}<div><b>${coEur(o.total)}</b> · <small>${esc(tr(o.statusText||o.status||''))}</small></div>${feeLine}${link}${seller}</div>`;
    }).join(''):'<p>Noch keine Bestellungen.</p>';
    S.P.innerHTML=S.head+tabs+cards;
    $('#ax').onclick=closeAuth;
    S.P.querySelectorAll('[data-abos]').forEach(b=>b.onclick=()=>{tab=b.dataset.abos;rec()});
    S.P.querySelectorAll('[data-abtrks]').forEach(b=>b.onclick=async()=>{
      const id=b.dataset.abtrks;const inp=S.P.querySelector('[data-abtrk="'+id+'"]');const val=((inp&&inp.value)||'').trim();
      b.disabled=true;
      try{const r=await coApi('tracking',{method:'POST',body:{o:id,tracking:val}});
        const all=data.sold||[];const ix=all.findIndex(x=>x.id===id);if(ix>=0&&r.order)all[ix]=Object.assign(all[ix],r.order);toast('Die Sendungsnummer wurde gespeichert.');rec()}
      catch(e){toast((e.d&&e.d.error==='bad tracking')?'Bitte eine gültige Sendungsnummer eingeben.':(e.d&&e.d.error)||'Speichern fehlgeschlagen')}
      finally{b.disabled=false}
    });
  };
  rec();
}



function abMineSaleProds(){return getE().filter(e=>e&&e.t==='produkt'&&isMine(e)).map(e=>{const f=e.f||{},di=abDiscInfo(f),orig=parsePrice(f.preis);return{e,f,id:e.id,n:f.name||'Produkt',orig,p:di?di.neu:orig,op:di?di.orig:0,disc:di?di.pct:0,img:typeof firmLogo==='function'?firmLogo(f):'',hasPrice:orig>0,di}}).filter(x=>String((x.f&&x.f.preis)||'').trim()!==''||x.hasPrice)}
function abRabattCardHtml(it){const f=it.f||{},on=!!(f.rabattAn==='1'||f.rabattAn===true||f.rabattAn==='true'||f.rabattAn==='on'||it.di),typ=f.rabattTyp==='eur'||f.rabattTyp==='preis'?'eur':'pct';const st=it.di?`<span class="abrm-st on">-${it.di.pct}&nbsp;% aktiv${it.di.bis?' · bis '+esc(it.di.bis):''}</span>`:(on?`<span class="abrm-st">Rabatt gespeichert (abgelaufen/ungültig)</span>`:`<span class="abrm-st">Kein Rabatt</span>`);
const priceLine=it.di?abPriceHtml({p:it.di.neu,op:it.di.orig,disc:it.di.pct}):(it.hasPrice?eur(it.orig):esc(String(f.preis||'–')));
const th=it.img?`<img ${abCutSrcAttr(it.img)} alt="${esc(it.n||it.name||'Bild')}" loading="lazy" data-abcut="1" data-abn="${esc(it.n||it.name||'')}">`:'🛍️';
return `<div class="abrm-card" data-rid="${esc(it.id)}"><div class="abrm-top"><div class="abrm-th">${th}</div><div class="abrm-meta"><b>${abTitleHtml(it.eid,it.n)}</b><small>${priceLine}</small>${st}</div></div>
<div class="abrm-body">
<label class="abrb-tog"><input type="checkbox" class="abr-on" ${on?'checked':''} ${it.hasPrice?'':'disabled'}> Rabatt aktivieren</label>
${!it.hasPrice?'<p class="nfmuted" style="margin:6px 0">Für Rabatte brauchst du einen Zahlen-Preis (nicht VB/Anfrage). Preis im Angebot bearbeiten.</p>':''}
<div class="abr-fields" style="${on&&it.hasPrice?'':'display:none'}">
<div class="abrb-row"><label>Art<select class="abr-typ"><option value="pct" ${typ==='pct'?'selected':''}>Prozent (%)</option><option value="eur" ${typ==='eur'?'selected':''}>Neuer Preis (€)</option></select></label>
<label class="abr-pct-wrap" style="${typ==='pct'?'':'display:none'}">Prozent (1–90)<input type="number" class="abr-pct" min="1" max="90" step="1" value="${esc(f.rabattPct||'')}"></label>
<label class="abr-eur-wrap" style="${typ==='eur'?'':'display:none'}">Neuer Preis (€)<input type="number" class="abr-neu" min="0.01" step="0.01" value="${esc(f.rabattNeu||'')}"></label>
<label>Rabatt bis<input type="date" class="abr-bis" value="${esc(f.rabattBis?String(f.rabattBis).slice(0,10):'')}"></label></div>
<div class="abrb-prev abr-prev">Vorschau</div>
<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn p abr-save">Speichern</button><button type="button" class="btn s abr-clear">Rabatt entfernen</button></div>
</div></div></div>`}
function abRabattPreviewCard(card,orig){const on=card.querySelector('.abr-on'),prev=card.querySelector('.abr-prev'),typ=card.querySelector('.abr-typ');if(!prev)return;if(!on||!on.checked){prev.textContent='Kein Rabatt';return}if(!(orig>0)){prev.textContent='Zahlen-Preis nötig.';return}const t=typ.value;let neu=0,pct=0;if(t==='eur'){neu=parsePrice(card.querySelector('.abr-neu').value);if(!(neu>0)){prev.textContent='Neuen Preis eingeben.';return}if(!(neu<orig)){prev.textContent='Neuer Preis muss unter dem Originalpreis liegen.';return}pct=Math.round((1-neu/orig)*100)}else{pct=parseInt(card.querySelector('.abr-pct').value,10);if(!(pct>=1&&pct<=90)){prev.textContent='Prozent zwischen 1 und 90.';return}neu=Math.round(orig*(100-pct))/100}prev.innerHTML=`statt <span class="abwas">${eur(orig)}</span> jetzt <span class="abnow">${eur(neu)}</span> <span class="abdisc-b">-${pct}&nbsp;%</span>`}
function abRabattBindCard(card,it){const orig=it.orig,on=card.querySelector('.abr-on'),fields=card.querySelector('.abr-fields'),typ=card.querySelector('.abr-typ');
const sync=()=>{if(fields)fields.style.display=(on&&on.checked&&orig>0)?'':'none';if(typ){const t=typ.value;const pw=card.querySelector('.abr-pct-wrap'),ew=card.querySelector('.abr-eur-wrap');if(pw)pw.style.display=t==='pct'?'':'none';if(ew)ew.style.display=t==='eur'?'':'none'}abRabattPreviewCard(card,orig)};
if(on)on.onchange=sync;if(typ)typ.onchange=sync;
card.querySelectorAll('.abr-pct,.abr-neu,.abr-bis').forEach(el=>el.oninput=sync);sync();
const save=card.querySelector('.abr-save');if(save)save.onclick=async()=>{if(!curUser){openAuth('Bitte melde dich an.');return}if(!isMine(it.e)){toast('Nur eigene Angebote.');return}
  const f=Object.assign({},it.f||{});
  if(!on.checked){delete f.rabattAn;delete f.rabattTyp;delete f.rabattPct;delete f.rabattNeu;delete f.rabattBis}
  else{if(!(orig>0)){toast('Zahlen-Preis nötig.');return}const t=typ.value||'pct';f.rabattAn='1';f.rabattTyp=t;const bis=(card.querySelector('.abr-bis').value||'').slice(0,10);if(bis){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(bis)){toast('Ungültiges Datum.');return}f.rabattBis=bis}else delete f.rabattBis;
    if(t==='eur'){const neu=parsePrice(card.querySelector('.abr-neu').value);if(!(neu>0)){toast('Neuen Preis eingeben.');return}if(!(neu<orig)){toast('Neuer Preis muss kleiner sein.');return}f.rabattNeu=String(neu);delete f.rabattPct}
    else{const pct=parseInt(card.querySelector('.abr-pct').value,10);if(!(pct>=1&&pct<=90)){toast('Prozent: 1–90.');return}f.rabattPct=String(pct);delete f.rabattNeu}
    if(!abDiscInfo(f)){toast('Rabatt-Angaben ungültig.');return}}
  save.disabled=true;const entryObj=Object.assign({},it.e,{f});
  const ok=await saveEntryToCloud(entryObj,true);save.disabled=false;
  if(ok){toast('Rabatt gespeichert ✓');openRabattManage()}};
const clr=card.querySelector('.abr-clear');if(clr)clr.onclick=async()=>{if(!isMine(it.e)){toast('Nur eigene Angebote.');return}
  const f=Object.assign({},it.f||{});delete f.rabattAn;delete f.rabattTyp;delete f.rabattPct;delete f.rabattNeu;delete f.rabattBis;
  clr.disabled=true;const ok=await saveEntryToCloud(Object.assign({},it.e,{f}),true);clr.disabled=false;
  if(ok){toast('Rabatt entfernt');openRabattManage()}}}
function openRabattManage(){
  if(!curUser){openAuth('Bitte melde dich an, um Rabatte zu verwalten.');return}
  const {P,head}=abSheet('🏷️ <span>Rabatte verwalten</span>');
  const list=abMineSaleProds();
  if(!list.length){
    P.innerHTML=head+`<div class="abrm-empty"><p style="margin:0 0 12px;font-weight:700">Du hast noch keine Verkaufsangebote</p><p class="nfmuted" style="margin:0 0 14px">Stelle zuerst ein Produkt ein – danach kannst du hier Rabatte setzen.</p><button type="button" class="btn gem" id="abr-newprod">🛍️ Produkt einstellen</button></div>`;
    $('#ax').onclick=closeAuth;
    $('#abr-newprod').onclick=()=>{closeAuth();try{seg='shop';localStorage.setItem('ab_seg','shop')}catch(_){}try{const t=document.getElementById('segtog');if(t){t.dataset.seg='shop';t.querySelectorAll('.seg-btn').forEach(b=>b.classList.toggle('on',b.dataset.seg==='shop'))}}catch(_){}$('#gsheet').classList.add('open');openForm('produkt')};
    return;
  }
  P.innerHTML=head+`<p class="nfmuted">Rabatte für deine Verkaufsangebote. Änderungen werden wie im Angebotsformular gespeichert.</p><div class="abrm-list">${list.map(abRabattCardHtml).join('')}</div>`;
  $('#ax').onclick=closeAuth;
  list.forEach(it=>{const card=[...P.querySelectorAll('.abrm-card')].find(c=>c.getAttribute('data-rid')===it.id);if(card)abRabattBindCard(card,it)});
}

function parsePrice(x){if(typeof abIsFreePrice==='function'&&abIsFreePrice(x))return 0;let t=String(x||'').replace(/[^\d,.]/g,'');if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');const v=parseFloat(t);return isFinite(v)&&v>0?Math.round(v*100)/100:0}
function userProds(){return getE().filter(e=>e.t=='produkt').map(e=>{const f=e.f||{},di=abDiscInfo(f),orig=parsePrice(f.preis);return{id:'u_'+e.id,eid:e.id,n:f.name||'Produkt',p:di?di.neu:orig,op:di?di.orig:0,disc:di?di.pct:0,e:'🛍️',c:'#ffffff',s:((f.ort||f.plz)?abOrtLine(f):(e.authorName||'')),k:abCatNorm(f.kategorie)||'Sonstiges',img:firmLogo(f),imgs:firmMedia(f).filter(x=>!x.v).map(x=>x.u),zs:f.zustand||'',lz:lzDays(f.lieferzeit),ds:String(f.beschreibung||'').slice(0,500)}})}
function openProd0(id){abOpenProdId=id;const e=getE().find(x=>x.id==id&&x.t=='produkt');if(!e)return;const f=e.f||{},n=f.name||'Produkt',M=firmMedia(f),it=userProds().find(x=>x.eid==id);abMarkViewed(it||id);
  const info=[f.kontakt?`<div><small>✉️ Kontakt</small>${contactHtml(f.kontakt)}</div>`:''].join('');
  $('#fpanel').innerHTML=`<div class="fp-body"><div class="fp-top"><small>🛍️ Produkt</small><span class="lbar abmerk-nav"><a data-lv="merk">⭐ Favoriten (${merk.length})</a></span><button type="button" class="btn s" id="fpx" aria-label="Schließen">✕</button></div>
  <h2 class="fp-ptitle">${abTitleHtml(id,n)}${abObjBadgeHtml(id)}</h2>
    ${info?`<div class="fp-info">${info}</div>`:'<div style="height:12px"></div>'}
  ${f.beschreibung?`<h3>Beschreibung</h3><p class="fp-desc">${esc(f.beschreibung)}</p>`:''}
  ${M.some(m=>m.v)?`<div class="fgal abvgal">${M.filter(m=>m.v).map(m=>abVideoTag(m,'controls preload="metadata" playsinline')).join('')}</div>`:''}
  </div>${abCamNoticeHtml()}<div class="abqty-sticky abcartrow">${isMine(e)?`<button type="button" class="btn s s2" id="fpedit">✏️ Bearbeiten</button>`:''}${abQtyBox({id:'ppqty',v:1,max:it?abQtyMax(it):CART_MAX,price:it?(+it.p||0):0})}<span class="abqty-tot">${it?eur(+it.p||0):''}</span><button type="button" class="btn" id="ppadd"${it&&abQtyMax(it)<=0?' disabled':''}>In den Korb</button><div class="abqty-hint" id="ppqtyh"></div></div>`;
  $('#fsheet').classList.add('open');$('#fpx').onclick=closeFirm;bindLbar($('#fpanel'));abQtyBind($('#fpanel'));const ppGo=()=>{if(!it)return;if(abCartNeedLogin())return;const r=abQtyApply($('#fpanel').querySelector('.abqty'));add(it,r.v||1);closeFirm()};const ppa=$('#ppadd');if(ppa)ppa.onclick=ppGo;const ppi=$('#ppqty');if(ppi)ppi.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();ppGo()}});const ed=$('#fpedit');if(ed)ed.onclick=()=>{closeFirm();$('#gsheet').classList.add('open');openForm('produkt',e)};$('#fpx').focus()}
function closeFirm(){$('#fsheet').classList.remove('open')}
function openFirm(id){const e=getE().find(x=>x.id==id);if(!e)return;const f=e.f||{},n=f.name||'Firma',c=firmCat(f),M=firmMedia(f),w=webHref(f.website);
  const info=[(f.ort||f.plz)?`<div><small>📍 Ort</small>${esc(abOrtLine(f))}</div>`:'',f.branche?`<div><small>🏷️ Branche</small>${esc(f.branche)}</div>`:'',f.kontakt?`<div><small>✉️ Kontakt</small>${contactHtml(f.kontakt)}</div>`:'',w?`<div><small>🌐 Webseite</small><a ${abAttr('href',esc(w))} target="_blank" rel="noopener nofollow">${esc(webShow(f.website))}</a></div>`:''].join('');
  $('#fpanel').innerHTML=`<div class="fp-top"><small>Firmenprofil</small><button type="button" class="btn s" id="fpx" aria-label="Schließen">✕</button></div>
  <div class="fp-head">${logoHtml(f,true)}<div style="min-width:0"><h2>${esc(n)}</h2><div class="fmeta"><span class="fcat">${catIco(c)} <span>${c}</span></span>${M.length?`<span>📷 ${M.length}</span>`:''}${isMine(e)?'<span class="badge own">✓ <span>Mein Eintrag</span></span>':(e.authorName?`<span>${abAvImg(e.uid,18,true)} ${esc(e.authorName)}</span>`:'')}</div></div></div>
  ${info?`<div class="fp-info">${info}</div>`:'<div style="height:12px"></div>'}
  ${f.beschreibung?`<h3>Beschreibung</h3><p class="fp-desc">${esc(f.beschreibung)}</p>`:''}
  <h3>📷 <span>Fotos & Videos</span></h3>${M.length?`<div class="fgal">${M.map(m=>m.v?abVideoTag(m,'controls preload="metadata" playsinline'):`<a ${abAttr('href',esc(abCutDisplaySrc(m.u)))} target="_blank" rel="noopener"><img ${abCutSrcAttr(m.u)} alt="${esc(m.n)}" loading="lazy" data-abcut="1" data-abn="${esc(n)}" data-abds="${esc(String(f.beschreibung||'').slice(0,500))}"></a>`).join('')}</div>`:'<p style="color:#64748b;font-size:14px">Noch keine Fotos oder Videos.</p>'}
  ${isMine(e)?`<div class="row" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn s s2" id="fpedit">✏️ Bearbeiten</button></div>`:''}`;
  const srcs=M.filter(m=>!m.v).map(m=>m.u);const lbMeta={n,ds:String(f.beschreibung||'').slice(0,500)};const lbIx=u=>{const k=abCutMediaPath(u)||u;return Math.max(0,srcs.findIndex(s=>(abCutMediaPath(s)||s)===k))};
  $('#fpanel').querySelectorAll('.fgal a').forEach(a=>{const im=a.querySelector('img');if(!im)return;a.onclick=ev=>{ev.preventDefault();abLightbox(srcs,lbIx(im.getAttribute('data-abmedia')||im.getAttribute('src')||''),lbMeta)}});
  try{abCutoutEnhance($('#fpanel'))}catch(_){}
  $('#fsheet').classList.add('open');$('#fpx').onclick=closeFirm;const ed=$('#fpedit');if(ed)ed.onclick=()=>{closeFirm();$('#gsheet').classList.add('open');openForm('firma',e)};$('#fpx').focus()}

function mineTabHtml(){
  if(!curUser){
    return`<div class="card" style="text-align:center;padding:20px 14px">
      <h2 style="margin:0 0 6px">🔒 Meine Einträge verwalten</h2>
      <p style="font-size:14px;color:#555;max-width:480px;margin:0 auto 14px">Melde dich mit deiner E-Mail-Adresse an oder registriere ein kostenloses Konto, um deine eigenen Firmen, Erfahrungen, Warnungen, Blogbeiträge und News zu erstellen, zu bearbeiten und zu löschen.</p>
      ${authFormHtml(authMode)}
    </div>`;
  }
  const all=getMineE(),list=all.filter(e=>!mineFilter||e.t==mineFilter);
  return`<div class="u-banner">
    <div>
      <div style="font-weight:700;font-size:15px">${abAvImg(curUser.uid,28,true)} ${esc(curUser.displayName||curUser.email)}</div>
      <div style="font-size:12px;color:#555">Angemeldet mit ${esc(curUser.email)} · ${all.length} eigene${all.length===1?'r Eintrag':' Einträge'}</div>
    </div>
    <div class="row">
      <button class="btn gem" type="button" onclick="openGem()">✨ + Neuer Eintrag</button>
      <button class="btn s" type="button" id="mrefresh">🔄 Aktualisieren</button>
      <button class="btn r" type="button" id="mlogout">🚪 Abmelden</button>
    </div>
  </div>
  <div class="tabs"><button class="pill ${mineFilter?'':'on'}" data-mf="">Alle (${all.length})</button>${Object.keys(TYPES).map(k=>{const n=all.filter(e=>e.t==k).length;return`<button class="pill ${mineFilter==k?'on':''}" data-mf="${k}">${TYPES[k].i} ${TYPES[k].l} (${n})</button>`}).join('')}</div>
  ${list.length?Object.keys(TYPES).filter(k=>list.some(e=>e.t==k)).map(k=>`<h3>${TYPES[k].i} ${k=='firma'?'Meine Firmen':TYPES[k].l}</h3>`+(k=='firma'?firmaFilter(list.filter(e=>e.t==k),true,true):list.filter(e=>e.t==k).map(e=>entryHtml(e,true)).join(''))).join(''):'<div class="card">Du hast noch keine eigenen Einträge unter deinem Konto (<b>'+esc(curUser.email)+'</b>) gespeichert.<br><br><button class="btn gem" onclick="openGem()">✨ Jetzt ersten Eintrag erstellen</button></div>'}`;
}

async function reAI(id){
  const a=getE(),e=a.find(x=>x.id==id);if(!e||e.t==='produkt'||e.t==='firma'||e.t==='erfahrung'||e.t==='warnung'||e.t==='blog'||e.t==='news')return;
  if(!isMine(e)){openAuth('Du kannst nur deine eigenen Einträge bearbeiten.');return}
  e.f.beschreibung=aiTidy(e.f.beschreibung,e.t,k=>(e.f[k]||'').trim());
  const ok=await saveEntryToCloud(e,true);
  if(ok){toast('Beschreibung neu formuliert & in Cloud gespeichert ✓');render()}
}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-reai]');if(b)reAI(b.dataset.reai)});

function bindMine(){
  document.querySelectorAll('[data-fb]').forEach(b=>b.onclick=()=>{fBr=fBr==b.dataset.fb?'':b.dataset.fb;render()});
  document.querySelectorAll('[data-mf]').forEach(b=>b.onclick=()=>{mineFilter=b.dataset.mf;render()});
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{
    const e=getE().find(x=>x.id==b.dataset.edit);
    if(e){$('#gsheet').classList.add('open');openForm(e.t,e)}
  });
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Diesen Eintrag wirklich aus deinem Konto und vom Marktplatz löschen?'))return;
    b.disabled=true;
    const ok=await deleteEntryFromCloud(b.dataset.del);
    if(ok){toast('Eintrag gelöscht ✓');render()}else b.disabled=false;
  });
  const lo=$('#mlogout');if(lo)lo.onclick=()=>{abLangRepromptMark();saveAuth(null);toast('Abgemeldet');render();abLangRepromptShow()};
  const rf=$('#mrefresh');if(rf)rf.onclick=async()=>{toast('Aktualisiere Einträge…');await loadCloudEntries()};
  bindDir();
}

function closeGem(){$('#gsheet').classList.remove('open');try{abAiReset()}catch(_){}}
function openGem(){
  $('#gsheet').classList.add('open');
  $('#gpanel').innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0" class="ai" data-noi18n>✨ Alva AI</h2><button class="btn s" id="gx" aria-label="Schließen">✕</button></div>
  ${curUser?`<div style="font-size:12px;color:#15803d;margin-top:6px">● Angemeldet als <b>${esc(curUser.email)}</b> – Einträge werden unter „Meine Einträge“ gespeichert.</div>`:`<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:8px 12px;margin-top:8px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>🔒 Zum Verwalten deiner Einträge mit E-Mail anmelden</span><button type="button" class="btn" id="glogin" style="font-size:12px;padding:6px 12px">Anmelden</button></div>`}
  <p style="font-size:13px;color:#666">Was möchtest du eintragen?</p><div class="opts">${Object.keys(TYPES).filter(k=>k!=='produkt').map(k=>k==='firma'&&seg==='shop'?`<button class="opt" data-o="produkt">${TYPES.produkt.i} Produkt reinstellen</button>`:`<button class="opt" data-o="${k}">${TYPES[k].i} ${TYPES[k].l}</button>`).join('')}<button class="opt" data-k="foto">📷 Fotosuche</button></div><p class="demo">Einträge werden in der Google Cloud Datenbank gespeichert.</p>`;
  $('#gx').onclick=closeGem;
  const gl=$('#glogin');if(gl)gl.onclick=()=>{closeGem();openAuth()};
  $('#gpanel').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>openForm(b.dataset.o));
  $('#gpanel').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{closeGem();openSheet();$('#foto').closest('.sec').scrollIntoView()});
}

function aiTidy(txt,t,get){txt=(txt||'').replace(/\s+/g,' ').trim();if(!txt){const n=get('name')||get('firma')||get('gewerbename')||get('titel')||get('betreff')||'dieses Thema';txt=({firma:`${n} ist ein Unternehmen${get('branche')?' aus der Branche '+get('branche'):''}${get('ort')?' mit Sitz in '+get('ort'):''}`,erfahrung:`Meine Erfahrung mit ${n}`,warnung:`Achtung bei ${n}`,blog:`Ein paar Gedanken zu ${n}`,news:`Neuigkeiten${get('ort')?' aus '+get('ort'):''}: ${n}`})[t]||n}
let ss=txt.split(/(?<=[.!?])\s+/).map(x=>x.charAt(0).toUpperCase()+x.slice(1)).map(x=>/[.!?]$/.test(x)?x:x+'.').join(' ');
const add={firma:' Wir freuen uns auf Ihre Anfrage und beraten Sie gerne persönlich.',erfahrung:' Insgesamt möchte ich mit diesem Erfahrungsbericht anderen Käufern bei ihrer Entscheidung helfen.',warnung:' Bitte seid vorsichtig, prüft Impressum und Bewertungen und meldet verdächtige Angebote.',blog:' Was denkt ihr darüber? Schreibt es gerne in die Kommentare.',news:' Weitere Informationen folgen, sobald sie vorliegen.'}[t]||'';
return ss.includes(add.trim())?ss:ss+add}

/* --- FIRMA: FOTOS & VIDEOS (Upload in Cloudflare-KV über /api/media) --- */
const MED_MB=1024*1024,MED_LIM={image:10*MED_MB,video:100*MED_MB},MED_MAX=10,MED_CHUNK=8*MED_MB;
/* ===== Foto-Studio (Produkteingabe) ===== */


function abVideoTag(m, extra){
  const ts=+m.ts||+m.trimStart||0, te=+m.te||+m.trimEnd||0;
  const trim=(te>0&&te>ts)?(' data-abts="'+ts+'" data-abte="'+te+'"'):'';
  return '<video src="'+esc(m.u)+'" '+(extra||'controls playsinline preload="metadata"')+trim+'></video>';
}
function abBindTrim(v){
  if(!v||v._abTrimBound)return;v._abTrimBound=1;
  const ts=()=>parseFloat(v.getAttribute('data-abts')||'0')||0;
  const te=()=>parseFloat(v.getAttribute('data-abte')||'0')||0;
  const clamp=()=>{
    const a=ts(),b=te(); if(!(b>a&&b>0))return;
    try{
      if(v.currentTime+0.05<a)v.currentTime=a;
      if(v.currentTime>=b-0.04){if(v.loop){v.currentTime=a}else{v.pause();v.currentTime=b}}
    }catch(_){}
  };
  v.addEventListener('loadedmetadata',()=>{const a=ts();if(a>0)try{v.currentTime=a}catch(_){}});
  v.addEventListener('play',clamp);
  v.addEventListener('seeking',clamp);
  v.addEventListener('timeupdate',clamp);
  v.addEventListener('ended',()=>{const a=ts(),b=te();if(b>a&&v.loop)try{v.currentTime=a;v.play()}catch(_){}});
}
(function(){
  if(document._abTrimDel)return;document._abTrimDel=1;
  const bind=e=>{const v=e.target;if(v&&v.tagName==='VIDEO'&&(v.hasAttribute('data-abts')||v.hasAttribute('data-abte')))abBindTrim(v)};
  document.addEventListener('play',bind,true);
  document.addEventListener('loadedmetadata',bind,true);
  const mo=new MutationObserver(muts=>{muts.forEach(m=>{m.addedNodes&&m.addedNodes.forEach(n=>{
    if(n.nodeType!==1)return;
    if(n.tagName==='VIDEO'){if(n.hasAttribute('data-abts')||n.hasAttribute('data-abte'))abBindTrim(n)}
    else if(n.querySelectorAll)n.querySelectorAll('video[data-abts],video[data-abte]').forEach(abBindTrim);
  })});});
  const start=()=>{try{mo.observe(document.documentElement,{childList:true,subtree:true});document.querySelectorAll('video[data-abts],video[data-abte]').forEach(abBindTrim)}catch(_){}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

function abStudioCss(){
  return `.abst-ov{position:fixed;inset:0;z-index:40000;background:rgba(15,18,24,.72);display:flex;align-items:stretch;justify-content:center;padding:0;backdrop-filter:blur(2px)}
.abst-box{background:#fff;width:100%;height:100%;max-width:100%;display:flex;flex-direction:column;overflow:hidden;color:#111}
@media(min-width:800px){.abst-ov{padding:16px 20px;align-items:center}.abst-box{max-width:1100px;height:min(92vh,900px);border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.35)}}
.abst-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #e5e7eb;flex-shrink:0;background:#fff}
.abst-hd h2{margin:0;font-size:1.05rem;font-weight:700;flex:1;min-width:0}
.abst-x{border:0;background:#f3f4f6;width:40px;height:40px;border-radius:10px;font-size:1.3rem;cursor:pointer;line-height:1}
.abst-x:focus-visible,.abst-btn:focus-visible,.abst-tpl:focus-visible,.mstu:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
.abst-body{display:flex;flex-direction:column;flex:1;min-height:0}
@media(min-width:800px){.abst-body{flex-direction:row}}
.abst-stage{flex:1;min-height:220px;background:#e5e7eb;position:relative;overflow:hidden;touch-action:none}
.abst-stage canvas,.abst-stage video{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:100%;max-height:100%;background:transparent}
.abst-stage video{width:100%;height:100%;object-fit:contain;background:#111}
.abst-tools{width:100%;max-height:48%;overflow:auto;padding:10px 12px 16px;border-top:1px solid #e5e7eb;background:#fafafa;flex-shrink:0}
@media(min-width:800px){.abst-tools{width:300px;max-height:none;border-top:0;border-left:1px solid #e5e7eb}}
.abst-tools h3{margin:12px 0 6px;font-size:.85rem;text-transform:uppercase;letter-spacing:.04em;color:#555}
.abst-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}
.abst-btn{border:0;border-radius:10px;padding:10px 14px;font-weight:700;cursor:pointer;font-size:.95rem;background:#111;color:#fff;min-height:44px}
.abst-btn[disabled]{opacity:.5;cursor:wait}
.abst-btn.sec{background:#e5e7eb;color:#111}
.abst-btn.danger{background:#fee2e2;color:#991b1b}
.abst-tpls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.abst-tpl{border:2px solid #e5e7eb;border-radius:10px;overflow:hidden;cursor:pointer;padding:0;min-height:56px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;position:relative;font-size:.72rem;color:#111}
.abst-tpl.on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}
.abst-tpl i{display:block;height:40px;width:100%}
.abst-msg{min-height:1.3em;font-size:.85rem;color:#b45309;margin:6px 0}
.abst-msg.err{color:#b91c1c}.abst-msg.ok{color:#047857}
.abst-prog{display:none;margin:8px 0;height:8px;background:#e5e7eb;border-radius:99px;overflow:hidden}
.abst-prog.on{display:block}
.abst-prog span{display:block;height:100%;width:40%;background:#2563eb;border-radius:99px;animation:abstp 1.1s ease-in-out infinite}
@keyframes abstp{0%{transform:translateX(-100%)}100%{transform:translateX(280%)}}
.abst-range{width:100%;accent-color:#2563eb}
.abst-tl{position:relative;height:44px;background:#111;border-radius:10px;margin:8px 0;user-select:none;touch-action:none}
.abst-tl .abstr{position:absolute;top:0;bottom:0;background:#2563eb88;border-left:3px solid #93c5fd;border-right:3px solid #93c5fd}
.abst-tl .absth{position:absolute;top:0;bottom:0;width:18px;margin-left:-9px;background:#fff;border-radius:4px;cursor:ew-resize;box-shadow:0 0 0 1px #111}
.mstu-row{position:absolute;left:4px;right:28px;bottom:4px;z-index:2;display:flex;gap:4px;align-items:stretch}
.mstu,.mgem{position:static;flex:1;min-width:0;border:0;border-radius:8px;background:#111c;color:#fff;font-size:.65rem;font-weight:700;padding:6px 5px;cursor:pointer;line-height:1.15;backdrop-filter:blur(4px);min-height:36px}
.mgem{background:#7c3aedcc}
.mstu:focus-visible,.mgem:focus-visible{outline:3px solid #2563eb;outline-offset:2px;background:#111}
.mgem:focus-visible{background:#6d28d9}
.mth{position:relative}
.abst-listen{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:#111;color:#fff;margin:8px 0}
.abst-dot{width:12px;height:12px;border-radius:50%;background:#ef4444;flex-shrink:0;animation:abstdot 1s ease-in-out infinite}
@keyframes abstdot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.8)}}
.abst-confirm{background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:10px;margin:8px 0}
.abst-confirm p{margin:0 0 8px;font-size:.95rem}
.abst-under textarea{width:100%;min-height:64px;border-radius:10px;border:1px solid #e5e7eb;padding:8px;font:inherit}
.abst-gem{margin:10px 0 0;padding-top:8px;border-top:1px solid #e5e7eb}

.abst-crop-on .abst-body{flex-direction:column}
.abst-crop-on .abst-tools{display:none!important}
.abst-crop-on .abst-stage{flex:1;min-height:180px}
.abst-crop-on .abst-stage{cursor:default}
.abst-crop-layer{position:absolute;inset:0;z-index:4;touch-action:none}
.abst-crop-layer canvas{position:absolute;left:0;top:0;right:0;bottom:0;width:100%;height:100%;max-width:none;max-height:none;transform:none;pointer-events:none}
.abst-handle{position:absolute;width:44px;height:44px;margin:0;border:0;background:transparent;padding:0;z-index:6;cursor:pointer}
.abst-handle i{display:block;width:18px;height:18px;margin:13px;background:#fff;border:2px solid #111;border-radius:5px;box-shadow:0 1px 5px rgba(0,0,0,.4)}
.abst-handle[data-dir="n"],.abst-handle[data-dir="s"]{cursor:ns-resize}
.abst-handle[data-dir="e"],.abst-handle[data-dir="w"]{cursor:ew-resize}
.abst-handle[data-dir="ne"],.abst-handle[data-dir="sw"]{cursor:nesw-resize}
.abst-handle[data-dir="nw"],.abst-handle[data-dir="se"]{cursor:nwse-resize}
.abst-crop-hint{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:7;background:#111e;color:#fff;font-weight:700;font-size:.9rem;padding:8px 14px;border-radius:999px;pointer-events:none;white-space:nowrap}
.abst-crop-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px 14px;border-top:1px solid #e5e7eb;background:#fff;flex-shrink:0}
@media(max-width:799px){.abst-crop-on .abst-tools{display:none}.abst-crop-bar{padding-bottom:max(14px,env(safe-area-inset-bottom))}.abst-crop-bar .abst-btn{flex:1 1 calc(33% - 8px);min-height:44px}}
@media(min-width:800px){.abst-crop-bar{border-left:1px solid #e5e7eb}}
.abst-crop-aspects{display:flex;gap:6px;flex-wrap:wrap;width:100%}
.abst-crop-aspects .abst-btn{flex:1;min-width:52px}
.abst-crop-prevbox{display:flex;align-items:center;gap:10px;width:100%;padding:4px 0 2px}
.abst-crop-prevbox canvas{width:96px;height:96px;object-fit:contain;background:#e5e7eb;border-radius:8px;border:1px solid #e5e7eb}
.abst-crop-px{font-variant-numeric:tabular-nums;font-weight:700;font-size:.9rem;color:#111}

.abst-row:has(#abst-ok){position:sticky;bottom:0;background:#fafafa;padding:10px 12px 12px;margin:8px -12px -16px;border-top:1px solid #e5e7eb;z-index:2}
`;
}

function abStudioParseColor(v){
  if(!v)return '';
  const s=String(v).trim().toLowerCase();
  if(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s))return s.length===4?('#'+s[1]+s[1]+s[2]+s[2]+s[3]+s[3]):s;
  const named={weiss:'#ffffff',weiß:'#ffffff',white:'#ffffff',schwarz:'#111111',black:'#111111',rot:'#dc2626',red:'#dc2626',blau:'#2563eb',blue:'#2563eb',gruen:'#16a34a',grün:'#16a34a',green:'#16a34a',gelb:'#eab308',yellow:'#eab308',orange:'#f97316',lila:'#7c3aed',purple:'#7c3aed',violett:'#7c3aed',rosa:'#ec4899',pink:'#ec4899',grau:'#9ca3af',gray:'#9ca3af',grey:'#9ca3af',beige:'#e7d5b8',braun:'#92400e',brown:'#92400e',tuerkis:'#0d9488',türkis:'#0d9488',teal:'#0d9488',gold:'#d4a017',silber:'#c0c0c0',silver:'#c0c0c0',navy:'#1e3a8a',dunkelblau:'#1e3a8a',hellblau:'#93c5fd',creme:'#faf3e6',khaki:'#c3b091'};
  return named[s]||'';
}
function abStudioMakeBg(kind, w, h, customImg, color){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  if(kind==='custom'&&customImg){const s=Math.max(w/customImg.width,h/customImg.height);const dw=customImg.width*s,dh=customImg.height*s;g.drawImage(customImg,(w-dw)/2,(h-dh)/2,dw,dh);return c}
  const hex=abStudioParseColor(color);
  if(kind==='color'||(hex&&kind!=='white'&&kind!=='gray'&&kind!=='gradient'&&kind!=='wood'&&kind!=='marble'&&kind!=='custom')){g.fillStyle=hex||'#e5e7eb';g.fillRect(0,0,w,h);return c}
  if(kind==='white'){g.fillStyle='#fff';g.fillRect(0,0,w,h)}
  else if(kind==='gray'){g.fillStyle='#e5e7eb';g.fillRect(0,0,w,h)}
  else if(kind==='gradient'){const lg=g.createLinearGradient(0,0,0,h);lg.addColorStop(0,'#f8fafc');lg.addColorStop(.55,'#e2e8f0');lg.addColorStop(1,'#cbd5e1');g.fillStyle=lg;g.fillRect(0,0,w,h)}
  else if(kind==='wood'){
    const lg=g.createLinearGradient(0,0,w,h);lg.addColorStop(0,'#c4a574');lg.addColorStop(.5,'#a67c52');lg.addColorStop(1,'#8b5a2b');g.fillStyle=lg;g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=3){g.strokeStyle='rgba(80,40,10,'+(0.08+((y*17)%7)/80)+')';g.beginPath();g.moveTo(0,y+Math.sin(y/18)*4);g.lineTo(w,y+Math.sin(y/22+1)*4);g.stroke()}
  } else if(kind==='marble'){
    g.fillStyle='#f3f1ee';g.fillRect(0,0,w,h);
    for(let i=0;i<18;i++){g.strokeStyle='rgba(120,120,130,'+(0.08+(i%5)/40)+')';g.lineWidth=1+(i%3);g.beginPath();let x=-20,y=(i/18)*h;g.moveTo(x,y);for(let t=0;t<12;t++){x+=w/10;y+=Math.sin((i+1)*t/3)*h/18;g.lineTo(x,y)}g.stroke()}
  } else {g.fillStyle='#fff';g.fillRect(0,0,w,h)}
  return c;
}
function abStudioKnownBg(k){return k==='white'||k==='gray'||k==='gradient'||k==='wood'||k==='marble'||k==='custom'||k==='color'}
function abStudioStoredBg(item){const k=(item&&(item.studioBg||(item.ex&&item.ex.studioBg)))||'';return abStudioKnownBg(k)?k:''}
function abStudioShouldDetect(item){
  const stored=abStudioStoredBg(item);
  if(stored==='custom'||stored==='color')return false;
  if(abStudioKeepBg(item)||abStudioKeepBg(item&&item.ex))return true;
  if(item&&item.ex&&item.ex.srcPath)return true;
  return false;
}
function abStudioSampleBorder(src){
  try{
    const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;
    if(!w||!h)return null;
    const cap=720;
    const sc=Math.min(1,cap/Math.max(w,h));
    const cw=Math.max(16,Math.round(w*sc)),ch=Math.max(16,Math.round(h*sc));
    const c=document.createElement('canvas');c.width=cw;c.height=ch;
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,cw,ch);
    const im=g.getImageData(0,0,cw,ch),d=im.data;
    const band=Math.max(2,Math.min(8,Math.round(Math.min(cw,ch)*0.015)));
    let n=0,rs=0,gs=0,bs=0,r2=0,g2=0,b2=0,tN=0,tR=0,tG=0,tB=0,bN=0,bR=0,bG=0,bB=0;
    const acc=(x,y)=>{
      const i=(y*cw+x)*4;if(d[i+3]<128)return;
      const rv=d[i],gv=d[i+1],bv=d[i+2];
      rs+=rv;gs+=gv;bs+=bv;r2+=rv*rv;g2+=gv*gv;b2+=bv*bv;n++;
      if(y<band){tR+=rv;tG+=gv;tB+=bv;tN++}
      if(y>=ch-band){bR+=rv;bG+=gv;bB+=bv;bN++}
    };
    for(let x=0;x<cw;x++)for(let y=0;y<band;y++)acc(x,y);
    for(let x=0;x<cw;x++)for(let y=ch-band;y<ch;y++)acc(x,y);
    for(let y=band;y<ch-band;y++){for(let x=0;x<band;x++)acc(x,y);for(let x=cw-band;x<cw;x++)acc(x,y)}
    if(!n)return null;
    const mean=[rs/n,gs/n,bs/n];
    const std=Math.sqrt(Math.max(0,(r2/n-mean[0]*mean[0])+(g2/n-mean[1]*mean[1])+(b2/n-mean[2]*mean[2])/3));
    const top=tN?[tR/tN,tG/tN,tB/tN]:mean;
    const bot=bN?[bR/bN,bG/bN,bB/bN]:mean;
    return {mean,std,top,bot};
  }catch(_){return null}
}
function abStudioFeatDist(a,b){
  const md=(p,q)=>{const dr=p[0]-q[0],dg=p[1]-q[1],db=p[2]-q[2];return dr*dr+dg*dg+db*db};
  return md(a.mean,b.mean)+0.35*md(a.top,b.top)+0.35*md(a.bot,b.bot)+0.4*(a.std-b.std)*(a.std-b.std);
}
function abStudioDetectBg(img){
  const kinds=['white','gray','gradient','wood','marble'];
  const samp=abStudioSampleBorder(img);
  if(!samp)return 'white';
  let best='white',bestD=Infinity;
  for(const k of kinds){
    const ref=abStudioMakeBg(k,160,110);
    const rs=abStudioSampleBorder(ref);
    if(!rs)continue;
    const d=abStudioFeatDist(samp,rs);
    if(d<bestD){bestD=d;best=k}
  }
  return best;
}
function abStudioStampBg(st){
  if(!st||!st.item)return;
  const bg=st.bg||'';
  st.item.studioApplied=true;st.item.studioBg=bg;
  if(st.item.ex){st.item.ex.studioApplied=true;if(bg)st.item.ex.studioBg=bg}
}
function abStudioBgUnchanged(st){
  if(!st||!st._keepAsIs)return false;
  if((st.bg||'white')!==(st._bgAtOpen||'white'))return false;
  if(st.cutUrl)return false;
  if((st.scale||1)!==1||st.x||st.y)return false;
  if(st.undo&&st.undo.length)return false;
  if(st.cropMode)return false;
  if(st.bg==='custom'||st.bg==='color')return false;
  if(st.shadow!==true)return false;
  return true;
}

async function abStudioKeyWhite(img, thresh){
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(img,0,0,w,h);
  const im=g.getImageData(0,0,w,h),d=im.data;
  const T=thresh==null?242:thresh;
  const near=i=>d[i]>T&&d[i+1]>T&&d[i+2]>T;
  const seen=new Uint8Array(w*h);
  const q=new Int32Array(w*h);let qs=0,qe=0;
  const push=idx=>{if(idx<0||idx>=w*h||seen[idx])return;if(!near(idx*4))return;seen[idx]=1;q[qe++]=idx};
  for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}
  for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
  // also seed slightly inset edge pixels that are near-white
  const inset=Math.max(1,Math.min(6,Math.round(Math.min(w,h)/200)));
  for(let x=0;x<w;x++){for(let k=1;k<=inset;k++){push(k*w+x);push((h-1-k)*w+x)}}
  for(let y=0;y<h;y++){for(let k=1;k<=inset;k++){push(y*w+k);push(y*w+w-1-k)}}
  const dirs=[-1,1,-w,w];
  while(qs<qe){const i=q[qs++];for(let k=0;k<4;k++)push(i+dirs[k])}
  // mark background
  let n=0;
  for(let i=0;i<w*h;i++)if(seen[i]){d[i*4+3]=0;n++}
  // feather
  const aCopy=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)aCopy[i]=d[i*4+3];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x; if(aCopy[i]===0)continue;
    let m=255;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)m=Math.min(m,aCopy[(y+dy)*w+x+dx]);
    if(m===0)d[i*4+3]=Math.min(d[i*4+3],90);
  }
  g.putImageData(im,0,0);
  const ratio=n/(w*h);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  return {blob,canvas:c,ratio,ok:ratio>0.02&&ratio<0.98};
}

function abStudioLoadImg(url){
  return new Promise((res,rej)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=()=>rej(new Error('img'));im.src=url});
}

function abStudioPickMime(){
  const c=document.createElement('canvas');c.width=2;c.height=2;
  return new Promise(res=>{c.toBlob(b=>{res(b&&b.type==='image/webp'?'image/webp':'image/jpeg')},'image/webp',0.92)});
}

async function abStudioCompose(fgImg, bgKind, customImg, opt){
  const ow=fgImg.naturalWidth||fgImg.width, oh=fgImg.naturalHeight||fgImg.height;
  const cap=4096; let w=ow,h=oh;
  if(Math.max(w,h)>cap){const s=cap/Math.max(w,h);w=Math.round(w*s);h=Math.round(h*s)}
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  const bg=abStudioMakeBg(bgKind,w,h,customImg,opt&&opt.bgColor);g.drawImage(bg,0,0);
  const scale=opt.scale||1, ox=opt.x||0, oy=opt.y||0;
  const dw=w*scale, dh=(oh/ow)*dw;
  const dx=(w-dw)/2+ox*w, dy=(h-dh)/2+oy*h;
  if(opt.shadow){g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=Math.max(12,w*0.03);g.shadowOffsetY=Math.max(6,h*0.012)}
  g.drawImage(fgImg,dx,dy,dw,dh);
  if(opt.shadow)g.restore();
  const mime=opt.mime||await abStudioPickMime();
  const q=mime==='image/webp'?0.92:0.95;
  const blob=await new Promise(r=>c.toBlob(r,mime,q));
  return {blob,w,h,mime,canvas:c};
}

function abStudioMediaPath(u){
  if(!u)return '';
  try{const base=(typeof location!=='undefined'&&location.origin)?location.origin:'https://about-buy.com';const x=new URL(u,base);const p=x.pathname;if(/^\/(media|cutout)\/[^/]+\/[^/]+/.test(p))return p}catch(_){}
  const m=String(u).match(/(\/(?:media|cutout)\/[^/?#]+\/[^/?#]+)/);return m?m[1]:'';
}

async function abStudioUploadOne(file){
  if(!curUser||!curUser.uid)throw new Error('login');
  const tok=await getValidToken();
  const uid=curUser.uid,rid=crypto.randomUUID(),sz=file.size,n=Math.ceil(sz/MED_CHUNK);
  for(let i=0;i<n;i++){
    const part=file.slice(i*MED_CHUNK,Math.min(sz,(i+1)*MED_CHUNK));
    const r=await fetch('/api/media/'+uid+'/'+rid+'/'+i,{method:'PUT',headers:{Authorization:'Bearer '+tok,'Content-Type':file.type||'application/octet-stream'},body:part});
    if(!r.ok)throw new Error('upload');
  }
  const r=await fetch('/api/media/'+uid+'/'+rid+'/done',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({name:file.name,type:file.type,size:sz})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d.url)throw new Error('upload');
  return d.url.startsWith('http')?d.url:(location.origin+d.url);
}

async function abStudioCutoutApi(path,name,desc){
  const body={path,name:name||'',beschreibung:desc||''};
  const tok=(typeof getValidToken==='function'&&curUser)?await getValidToken().catch(()=>null):null;
  const headers={'Content-Type':'application/json'};
  if(tok)headers.Authorization='Bearer '+tok;
  // Prefer display cutout (IP budget). Do not use product-save here — that would consume the seller's product-save quota and replace the stored original.
  const r=await fetch('/api/ai/cutout',{method:'POST',headers,body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(r.status===403&&d&&d.error==='origin')return {ok:false,reason:'origin'};
  if(d&&d.ok&&(d.src||d.url))return {ok:true,src:d.src||d.url,cached:!!d.cached};
  return {ok:false,reason:(d&&d.reason)||('http_'+r.status)};
}

function abStudioReason(r){
  if(r==='no_text')return tr('Bitte zuerst einen Produktnamen oder eine Beschreibung eingeben, damit das Produkt erkannt werden kann.');
  if(r==='login'||r==='login required')return tr('Freistellen braucht ein bereits hochgeladenes Bild oder eine Anmeldung, um das Bild zuerst zu speichern.');
  if(r==='limit')return tr('Limit erreicht, bitte später erneut versuchen.');
  if(r==='not_found')return tr('Das beschriebene Produkt wurde auf dem Foto nicht klar erkannt.');
  if(r==='no_media')return tr('Bild konnte nicht geladen werden.');
  if(r==='origin')return tr('Freistellen ist nur auf about-buy.com verfügbar.');
  return tr('Freistellen fehlgeschlagen');
}

let _abstSt=null;try{window._abstStRef=()=>_abstSt}catch(_){}

function abStudioOpen(item, rec, opt){
  if(_abstSt)abStudioClose(false);
  const isV=!!(item.f?String(item.f.type||'').startsWith('video'):(item.ex&&(item.ex.type||'').startsWith('video'))||/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(item.u||(item.ex&&item.ex.url)||''));
  const src=item.u||abStudioItemSrc(item)||(item.ex&&item.ex.url)||'';
  const stored=abStudioStoredBg(item);
  const bg0=stored||'white';
  const orig0=item._origSrc||(item.ex&&item.ex.srcPath)||src;
  const st={item,rec,isV,src,origSrc:orig0,undo:[],bg:bg0,customImg:null,customUrl:'',scale:1,x:0,y:0,shadow:true,cutUrl:'',fgImg:null,busy:false,trimS:item.trimStart||item.ts||0,trimE:item.trimEnd||item.te||0,dur:0,exportMode:'',_bgStored:stored,_bgAtOpen:bg0,_detectBg:abStudioShouldDetect(item),_keepAsIs:!!(stored||abStudioShouldDetect(item))};
  if(!item._origSrc)item._origSrc=orig0;
   _abstSt=st;try{window._abstSt=st}catch(_){}
  const ov=document.createElement('div');ov.className='abst-ov';ov.id='abst-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','abst-title');
  ov.innerHTML=`<div class="abst-box">
    <div class="abst-hd"><h2 id="abst-title">${esc(tr('Foto-Studio'))}</h2>
      <button type="button" class="abst-x" id="abst-x" aria-label="${esc(tr('Schließen'))}">×</button></div>
    <div class="abst-body">
      <div class="abst-stage" id="abst-stage" aria-label="${esc(tr('Vorschau'))}"></div>
      <div class="abst-tools" id="abst-tools"></div>
    </div>
  </div>`;
  document.body.appendChild(ov);
  document.getElementById('abst-x').onclick=()=>abStudioClose(false);
  ov.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();abStudioClose(false)}});
  if(isV)abStudioRenderVideo();else abStudioRenderPhoto();
  setTimeout(()=>{try{document.getElementById('abst-x').focus()}catch(_){}},30);
  if(opt&&opt.gemini)abStudioGeminiStart();
}

function abStudioClose(applied){
  try{abStudioExitCrop(true)}catch(_){}
  try{abStudioGeminiStop(true)}catch(_){}
  try{abStudioChatStop()}catch(_){}
  const ov=document.getElementById('abst-ov');
  if(ov)ov.remove();
  if(_abstSt&&_abstSt.customUrl)try{URL.revokeObjectURL(_abstSt.customUrl)}catch(_){}
  _abstSt=null;try{window._abstSt=null}catch(_){}
  if(applied&&typeof toast==='function')try{toast(tr('Übernommen'))}catch(_){}
}

function abStudioFormText(){
  const root=document.getElementById('gf')||document;
  const name=(root.querySelector('[name="name"]')||{}).value||'';
  const desc=(root.querySelector('[name="beschreibung"],[name="text"],textarea[name="beschreibung"]')||{}).value||'';
  return {name:String(name).trim(),desc:String(desc).trim()};
}

function abStudioToolsPhoto(){
  const st=_abstSt,tools=document.getElementById('abst-tools');if(!tools)return;
  const tpls=[['white',tr('Weiß'),'#fff'],['gray',tr('Hellgrau'),'#e5e7eb'],['gradient',tr('Verlauf'),'linear-gradient(#f8fafc,#cbd5e1)'],['wood',tr('Holz'),'linear-gradient(135deg,#c4a574,#8b5a2b)'],['marble',tr('Marmor'),'linear-gradient(#f7f5f2,#d9d4cc)']];
  tools.innerHTML=`
    <div class="abst-row">
      <button type="button" class="abst-btn" id="abst-cut">${esc(tr('Freistellen'))}</button>
      <button type="button" class="abst-btn" id="abst-crop">${esc(tr('Zuschnitt'))}</button>
      <button type="button" class="abst-btn sec" id="abst-undo">${esc(tr('Rückgängig'))}</button>
      <button type="button" class="abst-btn sec" id="abst-reset">${esc(tr('Zurücksetzen'))}</button>
    </div>
    <div class="abst-prog" id="abst-prog" role="progressbar" aria-label="${esc(tr('Bitte warten…'))}"><span></span></div>
    <div class="abst-msg" id="abst-msg" aria-live="polite"></div>
    <h3>${esc(tr('Hintergrund'))}</h3>
    <div class="abst-tpls" id="abst-tpls">${tpls.map(([k,l,bg])=>`<button type="button" class="abst-tpl${st.bg===k?' on':''}" data-k="${k}" aria-pressed="${st.bg===k?'true':'false'}"><i style="background:${bg}"></i>${esc(l)}</button>`).join('')}
      <button type="button" class="abst-tpl${st.bg==='custom'?' on':''}" data-k="custom" id="abst-own" aria-pressed="${st.bg==='custom'?'true':'false'}"><i style="background:#ddd"></i>${esc(tr('Eigenes Bild'))}</button>
    </div>
    <input type="file" id="abst-bgf" accept="image/*" hidden>
    <div class="abst-row"><label><input type="checkbox" id="abst-sh" ${st.shadow?'checked':''}> ${esc(tr('Weichen Schatten'))}</label></div>
    <div class="abst-row"><label for="abst-zoom" style="flex:1">${esc(tr('Größe'))}</label><span id="abst-zv">${Math.round(st.scale*100)}%</span></div>
    <input type="range" class="abst-range" id="abst-zoom" min="40" max="160" value="${Math.round(st.scale*100)}" aria-label="${esc(tr('Größe'))}">
    <div class="abst-row"><button type="button" class="abst-btn sec" id="abst-ctr">${esc(tr('Zentrieren'))}</button></div>
    <div class="abst-row">
      <button type="button" class="abst-btn" id="abst-ok">${esc(tr('Übernehmen'))}</button>
      <button type="button" class="abst-btn sec" id="abst-cancel">${esc(tr('Abbrechen'))}</button>
    </div>`;
  tools.querySelectorAll('.abst-tpl').forEach(b=>b.onclick=()=>{
    const k=b.getAttribute('data-k');
    if(k==='custom'){document.getElementById('abst-bgf').click();return}
    st.bg=k;st.bgColor='';abStudioToolsPhoto();abStudioPaint();abStudioBgEnsure();
  });
  document.getElementById('abst-bgf').onchange=async ev=>{
    const f=ev.target.files&&ev.target.files[0];if(!f)return;
    if(st.customUrl)try{URL.revokeObjectURL(st.customUrl)}catch(_){}
    st.customUrl=URL.createObjectURL(f);try{st.customImg=await abStudioLoadImg(st.customUrl)}catch(_){st.customImg=null}
    st.bg='custom';abStudioToolsPhoto();abStudioPaint();abStudioBgEnsure();
  };
  document.getElementById('abst-sh').onchange=e=>{st.shadow=e.target.checked;abStudioPaint()};
  document.getElementById('abst-zoom').oninput=e=>{st.scale=(+e.target.value)/100;document.getElementById('abst-zv').textContent=Math.round(st.scale*100)+'%';abStudioPaint()};
  document.getElementById('abst-ctr').onclick=()=>{st.x=0;st.y=0;st.scale=1;abStudioPaint();abStudioToolsPhoto()};
  try{abStudioChatMount()}catch(_){}document.getElementById('abst-cut').onclick=()=>abStudioDoCut();
  document.getElementById('abst-crop').onclick=()=>abStudioEnterCrop();
  document.getElementById('abst-undo').onclick=()=>abStudioUndo();
  document.getElementById('abst-reset').onclick=()=>abStudioReset();
  document.getElementById('abst-ok').onclick=()=>abStudioApplyPhoto();
  document.getElementById('abst-cancel').onclick=()=>abStudioClose(false);
}

function abStudioSetBusy(on,msg,cls){
  const p=document.getElementById('abst-prog'),m=document.getElementById('abst-msg'),c=document.getElementById('abst-cut'),ok=document.getElementById('abst-ok');
  if(p)p.classList.toggle('on',!!on);
  if(c)c.disabled=!!on;if(ok)ok.disabled=!!on;
  if(_abstSt)_abstSt.busy=!!on;
  if(m){m.textContent=msg||'';m.className='abst-msg'+(cls?(' '+cls):'')}
}

function abStudioStageCanvas(){
  const stage=document.getElementById('abst-stage');if(!stage)return null;
  let c=stage.querySelector('canvas');
  if(!c){stage.innerHTML='';c=document.createElement('canvas');c.setAttribute('aria-hidden','true');stage.appendChild(c);abStudioBindDrag(stage)}
  return c;
}

function abStudioBindDrag(stage){
  if(stage._drag)return;stage._drag=1;
  let last=null;
  const pt=e=>e.touches&&e.touches[0]?e.touches[0]:e;
  const down=e=>{if(!_abstSt||_abstSt.isV||_abstSt.cropMode)return;if(e.target.closest&&e.target.closest('button,input,label,.abst-crop-layer,.abst-handle'))return;last={x:pt(e).clientX,y:pt(e).clientY};e.preventDefault()};
  const move=e=>{if(!last||!_abstSt||_abstSt.cropMode)return;const p=pt(e);const r=stage.getBoundingClientRect();_abstSt.x+=((p.clientX-last.x)/r.width);_abstSt.y+=((p.clientY-last.y)/r.height);last={x:p.clientX,y:p.clientY};abStudioPaint();e.preventDefault()};
  const up=()=>{last=null};
  stage.addEventListener('mousedown',down);stage.addEventListener('touchstart',down,{passive:false});
  window.addEventListener('mousemove',move);window.addEventListener('touchmove',move,{passive:false});
  window.addEventListener('mouseup',up);window.addEventListener('touchend',up);
}

async function abStudioRenderPhoto(){
  const st=_abstSt;abStudioToolsPhoto();
  try{st.fgImg=await abStudioLoadImg(st.cutUrl||st.src)}catch(_){abStudioSetBusy(false,tr('Bild konnte nicht geladen werden.'),'err');return}
  if(st._detectBg&&st.fgImg){
    try{const det=abStudioDetectBg(st.fgImg);if(det){st.bg=det;st._bgAtOpen=det}}catch(_){}
    st._detectBg=false;
    abStudioToolsPhoto();
  }else if(!st._bgAtOpen){st._bgAtOpen=st.bg||'white'}
  abStudioPaint();
}

function abStudioPaint(){
  const st=_abstSt;if(!st||st.isV||!st.fgImg)return;
  if(st.cropMode){abStudioCropPaintBase();return}
  const c=abStudioStageCanvas();if(!c)return;
  const stage=document.getElementById('abst-stage');const r=stage.getBoundingClientRect();
  const iw=st.fgImg.naturalWidth||st.fgImg.width,ih=st.fgImg.naturalHeight||st.fgImg.height;
  const fit=Math.min(r.width/iw,r.height/ih,1);
  c.width=Math.max(1,Math.round(iw*fit));c.height=Math.max(1,Math.round(ih*fit));
  const g=c.getContext('2d');
  const bg=abStudioMakeBg(st.bg,c.width,c.height,st.customImg,st.bgColor);g.drawImage(bg,0,0);
  const scale=st.scale||1;const dw=c.width*scale,dh=(ih/iw)*dw;
  const dx=(c.width-dw)/2+st.x*c.width, dy=(c.height-dh)/2+st.y*c.height;
  if(st.shadow){g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=Math.max(8,c.width*0.03);g.shadowOffsetY=Math.max(4,c.height*0.012)}
  g.drawImage(st.fgImg,dx,dy,dw,dh);if(st.shadow)g.restore();
}

/* ---- background presets need a transparent foreground: auto-key/cutout when the photo is still opaque ---- */

function abStudioFgOpaque(img){
  try{
    const w=48,h=48,c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);
    const d=g.getImageData(0,0,w,h).data;let t=0;
    for(let i=3;i<d.length;i+=4)if(d[i]<200)t++;
    return t<(w*h)*0.01;
  }catch(_){return false}
}
function abStudioBgKeyCandidates(st){
  const out=[];
  const add=u=>{if(!u||typeof u!=='string')return;if(out.indexOf(u)<0)out.push(u)};
  if(st&&st.item&&st.item.ex){add(st.item.ex.url);add(st.item.ex.srcPath)}
  add(st&&st.item&&st.item.u);add(st&&st.origSrc);add(st&&st.cutUrl);add(st&&st.src);
  return out;
}
async function abStudioTryKeyWhite(img){
  try{const keyed=await abStudioKeyWhite(img);if(keyed&&keyed.ok&&keyed.blob)return keyed}catch(_){}
  return null;
}
async function abStudioBgEnsure(){
  const st=_abstSt;if(!st||st.isV||st.busy||st._bgEnsure||!st.fgImg)return;
  if(!abStudioFgOpaque(st.fgImg))return;
  st._bgEnsure=1;
  try{
    abStudioSetBusy(true,tr('Hintergrund wird freigestellt…'));
    let keyed=await abStudioTryKeyWhite(st.fgImg);
    if(!keyed){
      const cur=abStudioMediaPath(st.src)||st.src||'';
      for(const u of abStudioBgKeyCandidates(st)){
        if(_abstSt!==st)return;
        const p=abStudioMediaPath(u)||u;
        if(cur&&p&&p===cur)continue;
        try{const img=await abStudioLoadImg(u);keyed=await abStudioTryKeyWhite(img);if(keyed)break}catch(_){}
      }
    }
    if(_abstSt!==st)return;
    if(keyed&&keyed.blob){
      const url=URL.createObjectURL(keyed.blob);
      const img=await abStudioLoadImg(url);
      if(_abstSt!==st){try{URL.revokeObjectURL(url)}catch(_){}return}
      st.undo.push({src:st.cutUrl||st.src,fg:st.fgImg});
      st.cutUrl=url;st.fgImg=img;
      abStudioSetBusy(false,tr('Hintergrund automatisch freigestellt (ohne KI).'),'ok');
      abStudioPaint();
      return;
    }
    abStudioSetBusy(false,'');
    st._bgEnsure=0;
    await abStudioDoCut();
  }catch(_){
    if(_abstSt===st)abStudioSetBusy(false,'');
  }finally{
    if(st)st._bgEnsure=0;
  }
}
try{window.abStudioBgEnsure=abStudioBgEnsure}catch(_){}

async function abStudioDoCut(){
  const st=_abstSt;if(!st||st.busy)return;
  const {name,desc}=abStudioFormText();
  abStudioSetBusy(true,tr('Produkt wird freigestellt…'));
  let srcToKey='', usedLocal=false, err='';
  try{
    let path=abStudioMediaPath(st.src);
    if(!path && st.item && st.item.ex)path=abStudioMediaPath(st.item.ex.url||st.item.ex);
    if(!path && st.item && st.item.f && curUser && typeof getValidToken==='function'){
      try{
        const url=await abStudioUploadOne(st.item.f);
        path=abStudioMediaPath(url)||url;
        // keep the uploaded original as the listing path; studio still composites a new file on Apply
        st._uploadedPath=path;
      }catch(e){err=e&&e.message==='login'?'login':'upload'}
    }
    if(path){
      if(!name&&!desc){abStudioSetBusy(false,abStudioReason('no_text'),'err');return}
      const r=await abStudioCutoutApi(path,name,desc);
      if(r.ok&&r.src){srcToKey=r.src}else{err=r.reason||'fail'}
    } else if(!err){err='login'}
    if(!srcToKey){
      // Fallback: local white-key of the current image (works when the product already sits on a light/white background)
      usedLocal=true;
      srcToKey=st.src;
    }
    const img=await abStudioLoadImg(srcToKey);
    const keyed=await abStudioKeyWhite(img);
    if(!keyed.ok && !usedLocal){
      // AI result may already be tight; still use the keyed PNG (white becomes transparent)
    }
    if(usedLocal && !keyed.ok){
      abStudioSetBusy(false, err?abStudioReason(err):tr('Kein Hintergrund erkannt. Das Original bleibt sichtbar.'),'err');
      return;
    }
    const url=URL.createObjectURL(keyed.blob);
    st.undo.push({src:st.cutUrl||st.src,fg:st.fgImg});
    st.cutUrl=url;st.fgImg=await abStudioLoadImg(url);
    let msg=usedLocal?tr('Lokaler Weißabzug verwendet (ohne KI). Für ein präzises Freistellen bitte anmelden und das Bild in die Cloud speichern.'):'';
    if(err&&usedLocal)msg=abStudioReason(err)+' '+msg;
    abStudioSetBusy(false,msg,usedLocal?'':'ok');
    abStudioPaint();
  }catch(e){
    abStudioSetBusy(false,abStudioReason(err||'fail'),'err');
  }
}

function abStudioUndo(){
  const st=_abstSt;if(!st||!st.undo.length)return;
  const p=st.undo.pop();
  if(st.chat){st.chat.instr=(p&&p._chat)?(p.instr||[]):st.chat.instr;setTimeout(()=>{try{abStudioChatRender()}catch(_){}},0)}
  if(st.cutUrl&&st.cutUrl.indexOf('blob:')===0&&st.cutUrl!==p.src)try{URL.revokeObjectURL(st.cutUrl)}catch(_){}
  st.cutUrl=(p.src===st.origSrc)?'':p.src;st.fgImg=p.fg;abStudioPaint();
}
function abStudioReset(){
  const st=_abstSt;if(!st)return;
  if(st.cutUrl&&st.cutUrl.indexOf('blob:')===0)try{URL.revokeObjectURL(st.cutUrl)}catch(_){}
  st.cutUrl='';st.undo=[];st.bg='white';st.bgColor='';st.scale=1;st.x=0;st.y=0;st.shadow=true;
  if(st.chat)st.chat.instr=[];
  abStudioRenderPhoto();
}

async function abStudioApplyPhoto(){
  const st=_abstSt;if(!st||st.busy||!st.fgImg)return;
  if(abStudioBgUnchanged(st)){
    abStudioStampBg(st);
    if(st.rec&&typeof st.rec.draw==='function')st.rec.draw();
    abStudioClose(true);
    return;
  }
  abStudioSetBusy(true,tr('Bitte warten…'));
  try{
    const r=await abStudioCompose(st.fgImg,st.bg,st.customImg,{scale:st.scale,x:st.x,y:st.y,shadow:st.shadow,bgColor:st.bgColor});
    const ext=r.mime==='image/webp'?'webp':'jpg';
    const file=new File([r.blob],'studio-'+Date.now()+'.'+ext,{type:r.mime});
    abStudioStampBg(st);
    abStudioReplaceItem(st.item,st.rec,file,null);
    abStudioClose(true);
  }catch(e){abStudioSetBusy(false,tr('Freistellen fehlgeschlagen'),'err')}
}

function abStudioReplaceItem(item, rec, file, trim){
  if(item.u&&String(item.u).indexOf('blob:')===0)try{URL.revokeObjectURL(item.u)}catch(_){}
  if(item.ex){if(rec&&rec.removed)rec.removed.push(item.ex);delete item.ex}
  item.f=file;item.u=URL.createObjectURL(file);item.res=null;
  if(trim){item.trimStart=trim.s;item.trimEnd=trim.e;item.ts=trim.s;item.te=trim.e;item.trimFile=!!trim.file}
  else {delete item.trimStart;delete item.trimEnd;delete item.ts;delete item.te;delete item.trimFile}
  if(rec&&typeof rec.draw==='function')rec.draw();
  else if(rec&&rec.draw)rec.draw();
}

/* ---- video ---- */
function abStudioRenderVideo(){
  const st=_abstSt,stage=document.getElementById('abst-stage'),tools=document.getElementById('abst-tools');
  stage.innerHTML='';
  const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.src=st.src;v.id='abst-vid';
  v.setAttribute('playsinline','');stage.appendChild(v);
  st.video=v;
  const paintTools=()=>{
    const s=st.trimS||0,e=st.trimE||st.dur||0,d=st.dur||0;
    const left=d?((s/d)*100):0, width=d?(((e-s)/d)*100):100;
    tools.innerHTML=`
      <h3>${esc(tr('Zuschneiden'))}</h3>
      <div class="abst-row"><span>${esc(tr('Anfang'))}: <strong id="abst-sv">${s.toFixed(2)}s</strong></span>
        <span>${esc(tr('Ende'))}: <strong id="abst-ev">${e.toFixed(2)}s</strong></span>
        <span>${d.toFixed(1)}s</span></div>
      <div class="abst-tl" id="abst-tl" role="slider" aria-label="${esc(tr('Zuschneiden'))}">
        <div class="abstr" id="abst-range" style="left:${left}%;width:${width}%"></div>
        <div class="absth" id="abst-hs" style="left:${left}%" aria-label="${esc(tr('Anfang'))}"></div>
        <div class="absth" id="abst-he" style="left:${left+width}%" aria-label="${esc(tr('Ende'))}"></div>
      </div>
      <div class="abst-row"><button type="button" class="abst-btn sec" id="abst-prev">${esc(tr('Vorschau'))}</button></div>
      <div class="abst-prog" id="abst-prog"><span></span></div>
      <div class="abst-msg" id="abst-msg" aria-live="polite"></div>
      <div class="abst-row">
        <button type="button" class="abst-btn" id="abst-ok">${esc(tr('Übernehmen'))}</button>
        <button type="button" class="abst-btn sec" id="abst-cancel">${esc(tr('Abbrechen'))}</button>
      </div>`;
    abStudioBindTl();
    document.getElementById('abst-prev').onclick=()=>abStudioPreviewTrim();
    document.getElementById('abst-ok').onclick=()=>abStudioApplyVideo();
    document.getElementById('abst-cancel').onclick=()=>abStudioClose(false);
  };
  v.onloadedmetadata=()=>{st.dur=v.duration||0;if(!(st.trimE>st.trimS)){st.trimS=0;st.trimE=st.dur}st.trimS=Math.max(0,Math.min(st.trimS,st.dur));st.trimE=Math.max(st.trimS+0.1,Math.min(st.trimE||st.dur,st.dur));paintTools()};
  if(v.readyState>=1)v.onloadedmetadata();
  paintTools();
}

function abStudioBindTl(){
  const st=_abstSt,tl=document.getElementById('abst-tl');if(!tl||!st)return;
  const upd=()=>{
    const d=st.dur||1,s=st.trimS,e=st.trimE,left=(s/d)*100,w=((e-s)/d)*100;
    document.getElementById('abst-range').style.cssText='left:'+left+'%;width:'+w+'%';
    document.getElementById('abst-hs').style.left=left+'%';
    document.getElementById('abst-he').style.left=(left+w)+'%';
    document.getElementById('abst-sv').textContent=s.toFixed(2)+'s';
    document.getElementById('abst-ev').textContent=e.toFixed(2)+'s';
  };
  const pos=e=>{const r=tl.getBoundingClientRect();const x=(('touches'in e&&e.touches[0])?e.touches[0].clientX:e.clientX)-r.left;return Math.max(0,Math.min(1,x/r.width))*(st.dur||0)};
  let mode=null;
  const down=which=>e=>{mode=which;e.preventDefault();move(e)};
  const move=e=>{if(!mode)return;const t=pos(e);if(mode==='s'){st.trimS=Math.max(0,Math.min(t,st.trimE-0.1))}else{st.trimE=Math.min(st.dur||t,Math.max(t,st.trimS+0.1))}upd();try{st.video.currentTime=mode==='s'?st.trimS:st.trimE}catch(_){}};
  const up=()=>{mode=null};
  document.getElementById('abst-hs').addEventListener('mousedown',down('s'));
  document.getElementById('abst-he').addEventListener('mousedown',down('e'));
  document.getElementById('abst-hs').addEventListener('touchstart',down('s'),{passive:false});
  document.getElementById('abst-he').addEventListener('touchstart',down('e'),{passive:false});
  window.addEventListener('mousemove',move);window.addEventListener('touchmove',move,{passive:false});
  window.addEventListener('mouseup',up);window.addEventListener('touchend',up);
}

function abStudioPreviewTrim(){
  const st=_abstSt,v=st&&st.video;if(!v)return;
  try{v.currentTime=st.trimS}catch(_){}
  const stop=()=>{if(v.currentTime>=st.trimE-0.05){v.pause();v.removeEventListener('timeupdate',stop)}};
  v.addEventListener('timeupdate',stop);v.play().catch(()=>{});
}

function abStudioPickRecMime(){
  const types=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
  if(typeof MediaRecorder==='undefined')return '';
  for(const t of types){try{if(MediaRecorder.isTypeSupported(t))return t}catch(_){}}
  return '';
}

async function abStudioExportTrim(video, t0, t1){
  const mime=abStudioPickRecMime();
  if(!mime||!video)return null;
  // iOS Safari often lacks canvas.captureStream or a usable MediaRecorder mime.
  const c=document.createElement('canvas');
  const vw=video.videoWidth||640,vh=video.videoHeight||360;
  const cap=1280;const s=Math.min(1,cap/Math.max(vw,vh));
  c.width=Math.max(2,Math.round(vw*s));c.height=Math.max(2,Math.round(vh*s));
  const g=c.getContext('2d');
  if(typeof c.captureStream!=='function')return null;
  let stream;
  try{stream=c.captureStream(30)}catch(_){return null}
  try{
    if(typeof CaptureStream!=='undefined'){}
    if(video.captureStream){const vs=video.captureStream();(vs.getAudioTracks()||[]).forEach(t=>stream.addTrack(t))}
    else if(video.mozCaptureStream){const vs=video.mozCaptureStream();(vs.getAudioTracks()||[]).forEach(t=>stream.addTrack(t))}
  }catch(_){}
  let rec;try{rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4e6})}catch(_){try{rec=new MediaRecorder(stream)}catch(e){return null}}
  const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const done=new Promise((res,rej)=>{rec.onstop=()=>res();rec.onerror=()=>rej(new Error('rec'))});
  try{video.pause();video.currentTime=t0;await new Promise((res,rej)=>{const ok=()=>{video.removeEventListener('seeked',ok);res()};video.addEventListener('seeked',ok);setTimeout(res,800)})}catch(_){}
  rec.start(200);
  await video.play().catch(()=>{});
  const start=performance.now();
  await new Promise(res=>{
    const tick=()=>{
      try{g.drawImage(video,0,0,c.width,c.height)}catch(_){}
      if(video.currentTime>=t1-0.04||(performance.now()-start)>((t1-t0)+2)*1000){video.pause();try{rec.stop()}catch(_){}res();return}
      requestAnimationFrame(tick);
    };
    tick();
  });
  await Promise.race([done,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),Math.max(8000,(t1-t0)*1000+8000)))]);
  const blob=new Blob(chunks,{type:rec.mimeType||mime});
  if(!blob.size)return null;
  const ext=/mp4/i.test(blob.type)?'mp4':'webm';
  return new File([blob],'studio-trim-'+Date.now()+'.'+ext,{type:blob.type||mime});
}

async function abStudioApplyVideo(){
  const st=_abstSt;if(!st||st.busy)return;
  const s=st.trimS||0,e=st.trimE||st.dur;
  if(!(e>s)){abStudioSetBusy(false,tr('Freistellen fehlgeschlagen'),'err');return}
  abStudioSetBusy(true,tr('Video wird zugeschnitten…'));
  let file=null, mode='meta';
  try{file=await abStudioExportTrim(st.video,s,e);if(file&&file.size>64)mode='file'}catch(_){file=null;mode='meta'}
  if(mode==='file'){
    abStudioReplaceItem(st.item,st.rec,file,{s,e,file:true});
    abStudioClose(true);
    try{toast(tr('Video zugeschnitten und als Datei übernommen.'))}catch(_){}
  } else {
    // Metadata fallback — especially iOS Safari, where MediaRecorder + captureStream is unreliable.
    st.item.trimStart=s;st.item.trimEnd=e;st.item.ts=s;st.item.te=e;st.item.trimFile=false;
    if(st.item.res){st.item.res.trimStart=s;st.item.res.trimEnd=e}
    if(st.item.ex){st.item.ex.trimStart=s;st.item.ex.trimEnd=e}
    if(st.rec&&st.rec.draw)st.rec.draw();
    abStudioClose(true);
    try{toast(tr('Zuschnitt übernommen. Die Datei bleibt unverändert; Abspielbeginn und -ende werden beim Anzeigen beachtet.'))}catch(_){}
  }
}

(function(){
  const add=()=>{if(typeof document==='undefined'||document.getElementById('abst-css'))return;const s=document.createElement('style');s.id='abst-css';s.textContent=abStudioCss();(document.head||document.documentElement).appendChild(s)};
  try{if(document.head)add();else document.addEventListener('DOMContentLoaded',add)}catch(_){}
})();


/* ---- Gemini (one button, voice-first) ---- */
function abStudioSpeechLang(code){
  const c=String(code||'de').slice(0,2).toLowerCase();
  return ({de:'de-DE',en:'en-US',es:'es-ES',fr:'fr-FR',it:'it-IT',pt:'pt-BR',tr:'tr-TR',ru:'ru-RU',zh:'zh-CN',ja:'ja-JP',ko:'ko-KR',ar:'ar-SA',fa:'fa-IR',ur:'ur-PK',hi:'hi-IN',bn:'bn-BD',pa:'pa-IN',mr:'mr-IN',te:'te-IN',ta:'ta-IN',vi:'vi-VN',jv:'jv-ID',gu:'gu-IN'}[c]||'de-DE');
}
function abStudioSpeak(text, done){
  try{if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}catch(_){}
  const fin=(()=>{let d=false;return()=>{if(d)return;d=true;if(typeof done==='function')done()}})();
  if(!text||typeof speechSynthesis==='undefined'){fin();return}
  const u=new SpeechSynthesisUtterance(String(text));
  const lang=abStudioSpeechLang(typeof mailLocale==='function'?mailLocale():'de');
  u.lang=lang;u.rate=1;u.pitch=1;
  try{
    const voices=speechSynthesis.getVoices()||[];
    const pref=voices.find(v=>v.lang&&v.lang.toLowerCase().indexOf(lang.slice(0,2).toLowerCase())===0);
    if(pref)u.voice=pref;
  }catch(_){}
  u.onend=fin;u.onerror=fin;
  try{speechSynthesis.speak(u)}catch(_){fin();return}
  setTimeout(fin, Math.min(8000, 1400+String(text).length*70));
}
function abStudioGeminiBox(){
  let box=document.getElementById('abst-gem');
  if(box)return box;
  const tools=document.getElementById('abst-tools');
  if(!tools)return null;
  box=document.createElement('div');box.id='abst-gem';box.className='abst-gem';
  tools.insertBefore(box, tools.firstChild);
  return box;
}
function abStudioGeminiStart(){
  const st=_abstSt;if(!st)return;
  abStudioGeminiStop(false);
  const box=abStudioGeminiBox();if(!box)return;
  const greet=tr(st.isV?'Hallo! Wie soll ich dein Video bearbeiten?':'Hallo! Wie soll ich dein Bild bearbeiten?');
  box.innerHTML='<div class="abst-msg ok" id="abst-gmsg" aria-live="polite">'+esc(greet)+'</div>';
  st._geminiOn=true;
  // Speak in the same turn as the button click so iOS Safari accepts speechSynthesis.
  abStudioSpeak(greet, function(){ if(_abstSt&&_abstSt._geminiOn) abStudioGeminiListen(); });
}
function abStudioGeminiStop(all){
  const st=_abstSt;
  if(st&&st._rec){try{st._rec.onend=null;st._rec.onerror=null;st._rec.stop()}catch(_){}st._rec=null}
  if(all){try{if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}catch(_){}
    if(st){st._geminiOn=false;st._pending=null}}
}
function abStudioGeminiListen(){
  const st=_abstSt;if(!st)return;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR || (typeof isSecureContext!=='undefined' && isSecureContext===false)){
    abStudioGeminiTypedFallback();
    return;
  }
  const box=abStudioGeminiBox();if(!box)return;
  box.innerHTML='<div class="abst-listen" id="abst-listen" role="status" aria-live="polite"><span class="abst-dot" aria-hidden="true"></span><span>'+esc(tr('Ich höre zu…'))+'</span>'+
    '<button type="button" class="abst-btn sec" id="abst-gstop" style="margin-left:auto;min-height:40px">'+esc(tr('Stopp'))+'</button></div>';
  const rec=new SR();
  rec.lang=abStudioSpeechLang(typeof mailLocale==='function'?mailLocale():'de');
  rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
  st._rec=rec;
  rec.onresult=e=>{
    let final='';
    try{for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=(e.results[i][0]&&e.results[i][0].transcript)||''}}catch(_){}
    if(final&&final.trim()){try{rec.stop()}catch(_){};abStudioGeminiInterpret(final.trim())}
  };
  rec.onerror=ev=>{
    const err=ev&&ev.error;
    if(err==='not-allowed'||err==='service-not-allowed'||err==='audio-capture'||err==='language-not-supported'){abStudioGeminiTypedFallback();return}
    if(err==='no-speech'){abStudioGeminiTypedFallback(tr('Nichts verstanden. Bitte noch einmal sagen oder schreiben.'));return}
  };
  rec.onend=()=>{if(st)st._rec=null};
  document.getElementById('abst-gstop').onclick=()=>{try{rec.stop()}catch(_){};abStudioGeminiTypedFallback()};
  try{rec.start()}catch(e){abStudioGeminiTypedFallback()}
}
function abStudioGeminiTypedFallback(msg){
  const box=abStudioGeminiBox();if(!box)return;
  const hint=msg||tr('Mikrofon nicht verfügbar. Schreib kurz, was ich ändern soll.');
  box.innerHTML='<div class="abst-msg" id="abst-gmsg" aria-live="polite">'+esc(hint)+'</div>'+
    '<div class="abst-under"><label class="offscreen" for="abst-ginp" style="position:absolute;left:-999px">'+esc(tr('Senden'))+'</label>'+
    '<textarea id="abst-ginp" maxlength="500" placeholder="'+esc(tr('z. B. Hintergrund Holz, Produkt freistellen'))+'"></textarea></div>'+
    '<div class="abst-row"><button type="button" class="abst-btn" id="abst-gsend">'+esc(tr('Senden'))+'</button></div>';
  const inp=document.getElementById('abst-ginp');
  const send=()=>{const t=(inp&&inp.value||'').trim();if(!t)return;abStudioGeminiInterpret(t)};
  document.getElementById('abst-gsend').onclick=send;
  if(inp){inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();send()}});setTimeout(()=>{try{inp.focus()}catch(_){}},50)}
}
async function abStudioGeminiInterpret(text){
  const st=_abstSt;if(!st)return;
  const box=abStudioGeminiBox();
  if(box)box.innerHTML='<div class="abst-prog on" role="progressbar" aria-label="'+esc(tr('Bitte warten…'))+'"><span></span></div><div class="abst-msg">'+esc(tr('Bitte warten…'))+'</div>';
  const body={text:String(text||'').slice(0,500),kind:st.isV?'video':'image',lang:(typeof mailLocale==='function'?mailLocale():'de'),
    state:{bg:st.bg||'white',scale:st.scale||1,shadow:!!st.shadow,hasCut:!!st.cutUrl,trimStart:st.trimS||0,trimEnd:st.trimE||0,duration:st.dur||0}};
  const headers={'Content-Type':'application/json'};
  try{if(typeof getValidToken==='function'&&curUser){const tok=await getValidToken().catch(()=>null);if(tok)headers.Authorization='Bearer '+tok}}catch(_){}
  let d=null;
  try{
    const r=await fetch('/api/ai/studio',{method:'POST',headers,body:JSON.stringify(body)});
    d=await r.json().catch(()=>({}));
    if(r.status===403&&d&&d.error==='origin'){abStudioGeminiTypedFallback(tr('Alva AI ist gerade nicht erreichbar. Bitte später erneut versuchen.'));return}
    if(r.status===429||(d&&(d.reason==='limit'||d.error==='rate limited'))){abStudioGeminiTypedFallback(tr('Limit erreicht, bitte später erneut versuchen.'));return}
    if(!d||!d.ok){abStudioGeminiTypedFallback(tr('Alva AI ist gerade nicht erreichbar. Bitte später erneut versuchen.'));return}
  }catch(_){abStudioGeminiTypedFallback(tr('Alva AI ist gerade nicht erreichbar. Bitte später erneut versuchen.'));return}
  const understood=String(d.understood||'').trim();
  const actions=d.actions||{};
  const apply=d.apply!==false && abStudioGeminiHasActions(actions);
  if(!understood){abStudioGeminiTypedFallback(tr('Nichts verstanden. Bitte noch einmal sagen oder schreiben.'));return}
  abStudioGeminiShowConfirm(understood, apply?actions:null);
}
function abStudioGeminiHasActions(a){
  if(!a||typeof a!=='object')return false;
  if(a.cutout||a.center)return true;
  if(a.bg&&['white','gray','gradient','wood','marble','color'].indexOf(a.bg)>=0)return true;
  if(abStudioParseColor(a.bgColor))return true;
  if(a.recolor||a.bgScene)return true;
  if(typeof a.shadow==='boolean')return true;
  if(typeof a.scale==='number'&&isFinite(a.scale))return true;
  if(typeof a.trimStart==='number'||typeof a.trimEnd==='number')return true;
  return false;
}
function abStudioGeminiShowConfirm(understood, actions){
  const st=_abstSt;if(!st)return;
  st._pending=actions||null;
  const box=abStudioGeminiBox();if(!box)return;
  const can=abStudioGeminiHasActions(actions);
  box.innerHTML='<div class="abst-confirm" role="status" aria-live="polite"><p><strong>'+esc(tr('Das habe ich verstanden:'))+'</strong> '+esc(understood)+'</p>'+
    '<div class="abst-row">'+(can?'<button type="button" class="abst-btn" id="abst-gok">'+esc(tr('Bestätigen'))+'</button>':'')+
    '<button type="button" class="abst-btn sec" id="abst-gretry">'+esc(tr('Nochmal sagen'))+'</button></div></div>';
  const ok=document.getElementById('abst-gok');
  if(ok)ok.onclick=()=>abStudioGeminiConfirm();
  document.getElementById('abst-gretry').onclick=()=>{st._pending=null;abStudioGeminiListen()};
  abStudioSpeak(understood);
}
async function abStudioGeminiConfirm(){
  const st=_abstSt;if(!st)return;
  const actions=st._pending;
  if(!abStudioGeminiHasActions(actions))return;
  st._pending=null;
  const box=abStudioGeminiBox();
  if(box)box.innerHTML='<div class="abst-prog on"><span></span></div><div class="abst-msg">'+esc(tr('Bitte warten…'))+'</div>';
  try{
    if(actions.cutout&&!st.isV){await abStudioDoCut()}
    if(actions.recolor&&!st.isV){await abStudioGeminiImageEdit('recolor', actions.recolor)}
    else if(actions.bgScene&&!st.isV){await abStudioGeminiImageEdit('background', actions.bgScene)}
    if(abStudioParseColor(actions.bgColor)){st.bg='color';st.bgColor=abStudioParseColor(actions.bgColor)}
    if(actions.bg&&['white','gray','gradient','wood','marble'].indexOf(actions.bg)>=0){st.bg=actions.bg;st.bgColor=''}
    if(typeof actions.shadow==='boolean')st.shadow=actions.shadow;
    if(typeof actions.scale==='number'&&isFinite(actions.scale))st.scale=Math.max(0.4,Math.min(1.6,actions.scale));
    if(actions.center){st.x=0;st.y=0}
    if(st.isV){
      if(typeof actions.trimStart==='number'&&isFinite(actions.trimStart))st.trimS=Math.max(0,actions.trimStart);
      if(typeof actions.trimEnd==='number'&&isFinite(actions.trimEnd))st.trimE=Math.max((st.trimS||0)+0.1,actions.trimEnd);
      if(st.dur){st.trimS=Math.min(st.trimS,Math.max(0,st.dur-0.1));st.trimE=Math.min(st.dur,Math.max(st.trimS+0.1,st.trimE))}
      try{abStudioRenderVideo()}catch(_){}
    }else{
      try{if(st.isV);else {if(typeof abStudioToolsPhoto==='function')abStudioToolsPhoto();abStudioPaint();setTimeout(()=>{try{abStudioBgEnsure()}catch(_){}},0)}}catch(_){}
    }
    {const b2=abStudioGeminiBox();if(b2)b2.innerHTML='<div class="abst-msg ok" aria-live="polite">'+esc(tr('Übernommen'))+'</div>';}
  }catch(e){
    const m=String(e&&e.message||'');
    const msg=m==='login'?tr('Farbe ändern am Produkt braucht ein bereits hochgeladenes Bild oder eine Anmeldung.'):m==='limit'?tr('Limit erreicht, bitte später erneut versuchen.'):tr('Freistellen fehlgeschlagen');
    {const b2=abStudioGeminiBox();if(b2)b2.innerHTML='<div class="abst-msg err">'+esc(msg)+'</div>';}
  }
}

try{window.abStudioGeminiShowConfirm=abStudioGeminiShowConfirm;window.abStudioGeminiStart=abStudioGeminiStart;window.abStudioGeminiListen=abStudioGeminiListen;window.abStudioGeminiTypedFallback=abStudioGeminiTypedFallback;window.abStudioGeminiInterpret=abStudioGeminiInterpret;window.abStudioParseColor=abStudioParseColor;window.abStudioGeminiImageEdit=abStudioGeminiImageEdit;window.abStudioEnterCrop=abStudioEnterCrop;window.abStudioExitCrop=abStudioExitCrop;window.abStudioCropSetAspect=abStudioCropSetAspect;window.abStudioCropApply=abStudioCropApply;window.abStudioCropReset=abStudioCropReset;window.abStudioCropRotate=abStudioCropRotate;window.abStudioCropForceSnap=abStudioCropForceSnap;window.abStudioCropGet=abStudioCropGet;window.abStudioAlphaBox=abStudioAlphaBox}catch(_){}


async function abStudioGeminiImageEdit(kind, instruction){
  const st=_abstSt;if(!st||st.isV)throw new Error('video');
  const box=document.getElementById('abst-gem');
  if(box)box.innerHTML='<div class="abst-prog on"><span></span></div><div class="abst-msg">'+esc(tr(kind==='recolor'?'Die Produktfarbe wird geändert…':'Der Hintergrund wird gestaltet…'))+'</div>';
  let path=abStudioMediaPath(st.src);
  if(!path && st.item && st.item.ex)path=abStudioMediaPath(st.item.ex.url||st.item.ex);
  if(!path && st._uploadedPath)path=abStudioMediaPath(st._uploadedPath)||st._uploadedPath;
  if(!path && st.item && st.item.f && curUser && typeof getValidToken==='function'){
    const url=await abStudioUploadOne(st.item.f);
    path=abStudioMediaPath(url)||url;
    st._uploadedPath=path;
  }
  if(!path)throw new Error('login');
  const headers={'Content-Type':'application/json'};
  try{if(typeof getValidToken==='function'&&curUser){const tok=await getValidToken().catch(()=>null);if(tok)headers.Authorization='Bearer '+tok}}catch(_){}
  const r=await fetch('/api/ai/studio-image',{method:'POST',headers,body:JSON.stringify({path,kind,instruction:String(instruction||'').slice(0,300)})});
  const d=await r.json().catch(()=>({}));
  if(!(d&&d.ok&&d.src)){
    const reason=d&&d.reason;
    if(reason==='login'||reason==='login required')throw new Error('login');
    if(reason==='limit')throw new Error('limit');
    throw new Error('fail');
  }
  const img=await abStudioLoadImg(d.src);
  st.undo.push({src:st.cutUrl||st.src,fg:st.fgImg});
  st.cutUrl=d.src;st.fgImg=img;
  if(kind==='background'){st.bg='white';st.bgColor=''}
  abStudioPaint();
}

/* ---- Gemini-Chat im Foto-Studio (POST /api/ai/studio-edit) ---- */

const AB_SC_MUTE='ab_studio_tts_mute',AB_SC_MAX=8;
function abScMuted(){try{return localStorage.getItem(AB_SC_MUTE)==='1'}catch(_){return false}}
function abScState(){const st=_abstSt;if(!st)return null;if(!st.chat)st.chat={open:false,log:[],instr:[],busy:false,draft:'',listening:false};return st.chat}
function abStudioChatSay(t){if(!t||abScMuted())return;try{abStudioSpeak(t)}catch(_){}}
function abStudioChatMount(){
  const st=_abstSt;if(!st||st.isV)return;
  const tools=document.getElementById('abst-tools');if(!tools)return;
  let slot=document.getElementById('abst-chatslot');
  if(!slot){slot=document.createElement('div');slot.id='abst-chatslot';tools.insertBefore(slot,tools.firstChild)}
  abStudioChatRender();
}
function abStudioChatRender(){
  const st=_abstSt,c=abScState(),slot=document.getElementById('abst-chatslot');if(!st||!c||!slot)return;
  if(!c.open){
    slot.innerHTML='<button type="button" class="btn gem abst-gembig" id="abst-chatopen">✨ '+esc(tr('Mit Alva AI bearbeiten'))+'</button>';
    document.getElementById('abst-chatopen').onclick=()=>abStudioChatOpen();return;
  }
  const chips=['Auf Weiß freistellen','Hand entfernen','Kabel entfernen','Andere Gegenstände entfernen'];
  const top=st.undo&&st.undo.length?st.undo[st.undo.length-1]:null;
  const canUndo=!!(top&&top._chat)&&!c.busy, dis=c.busy?' disabled':'', mu=abScMuted();
  slot.innerHTML='<div class="abst-chat" id="abst-chat" role="region" aria-label="Alva AI">'+
    '<div class="abst-chat-hd"><b data-noi18n>✨ Alva AI</b><span class="abst-chat-sp"></span>'+
    '<button type="button" class="abst-cbtn" id="abst-mute" aria-pressed="'+(mu?'true':'false')+'" aria-label="'+esc(tr(mu?'Vorlesen einschalten':'Vorlesen ausschalten'))+'" title="'+esc(tr(mu?'Vorlesen einschalten':'Vorlesen ausschalten'))+'">'+(mu?'🔇':'🔊')+'</button>'+
    '<button type="button" class="abst-cbtn" id="abst-chatclose" aria-label="'+esc(tr('Chat schließen'))+'">×</button></div>'+
    '<div class="abst-chat-log" id="abst-chatlog" aria-live="polite">'+c.log.map(m=>'<div class="abst-bub '+(m.me?'me':'ai')+(m.err?' err':'')+'">'+esc(m.t)+'</div>').join('')+
    (c.busy?'<div class="abst-bub ai busy" role="status"><span class="abst-dots" aria-hidden="true"><i></i><i></i><i></i></span> '+esc(tr('Alva AI bearbeitet dein Foto…'))+'</div>':'')+'</div>'+
    '<div class="abst-chips">'+chips.map(x=>'<button type="button" class="abst-chip" data-t="'+esc(x)+'"'+dis+'>'+esc(tr(x))+'</button>').join('')+'</div>'+
    '<div class="abst-chat-in"><textarea id="abst-chatinp" rows="2" maxlength="300" placeholder="'+esc(tr('z. B. Hand und Kabel entfernen, nur die Tasse behalten'))+'" aria-label="'+esc(tr('Nachricht an Alva AI'))+'"'+dis+'></textarea>'+
    '<button type="button" class="abst-cbtn mic'+(c.listening?' on':'')+'" id="abst-chatmic" aria-pressed="'+(c.listening?'true':'false')+'" aria-label="'+esc(tr(c.listening?'Stopp':'Sprechen'))+'"'+dis+'>'+(c.listening?'⏹':'🎤')+'</button>'+
    '<button type="button" class="abst-btn" id="abst-chatsend"'+dis+'>'+esc(tr('Senden'))+'</button></div>'+
    '<div class="abst-row abst-chat-ft"><button type="button" class="abst-btn sec" id="abst-chatundo"'+(canUndo?'':' disabled')+'>↶ '+esc(tr('Schritt zurück'))+'</button>'+
    '<button type="button" class="abst-btn" id="abst-chatok"'+dis+'>'+esc(tr('Übernehmen'))+'</button></div>'+
    '<div class="abst-chat-note">'+esc(tr('Nur fremde Dinge werden entfernt. Kratzer oder Flecken am Produkt bleiben sichtbar.'))+'</div></div>';
  const inp=document.getElementById('abst-chatinp');
  if(inp){inp.value=c.draft||'';inp.oninput=()=>{c.draft=inp.value};inp.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();abStudioChatSend(inp.value)}}}
  document.getElementById('abst-chatsend').onclick=()=>abStudioChatSend(inp?inp.value:'');
  document.getElementById('abst-chatmic').onclick=()=>abStudioChatMic();
  document.getElementById('abst-chatclose').onclick=()=>{abStudioChatStop();try{if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}catch(_){}c.open=false;abStudioChatRender()};
  document.getElementById('abst-mute').onclick=()=>{const m=!abScMuted();try{localStorage.setItem(AB_SC_MUTE,m?'1':'0')}catch(_){}if(m){try{if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}catch(_){}}abStudioChatRender()};
  document.getElementById('abst-chatundo').onclick=()=>{const t=st.undo&&st.undo[st.undo.length-1];if(!(t&&t._chat))return;abStudioUndo();c.log.push({t:tr('Letzter Schritt zurückgenommen.')});abStudioChatRender()};
  document.getElementById('abst-chatok').onclick=()=>{abStudioChatStop();abStudioApplyPhoto()};
  slot.querySelectorAll('.abst-chip').forEach(b=>b.onclick=()=>abStudioChatSend(tr(b.getAttribute('data-t'))));
  const log=document.getElementById('abst-chatlog');if(log)log.scrollTop=log.scrollHeight;
}
function abStudioChatOpen(){
  const st=_abstSt,c=abScState();if(!st||!c)return;
  c.open=true;
  if(!c.log.length){const g=tr('Hallo! Was soll ich am Foto ändern? Ich stelle dein Produkt auf reinweißen Hintergrund und entferne fremde Dinge wie Hände, Kabel oder Unordnung.');c.log.push({t:g});abStudioChatSay(g)}
  if(!curUser&&!c.loginHint){c.loginHint=true;c.log.push({t:tr('Bitte melde dich an, um mit Alva AI zu bearbeiten.'),err:1})}
  abStudioChatRender();
  setTimeout(()=>{try{const i=document.getElementById('abst-chatinp');if(i)i.focus()}catch(_){}},30);
}
function abStudioChatStop(){
  const st=_abstSt;if(!st)return;
  if(st._chatRec){try{st._chatRec.onend=null;st._chatRec.onresult=null;st._chatRec.abort()}catch(_){}st._chatRec=null}
  if(st.chat)st.chat.listening=false;
}
function abStudioChatMic(){
  const st=_abstSt,c=abScState();if(!st||!c||c.busy)return;
  if(c.listening&&st._chatRec){try{st._chatRec.stop()}catch(_){}return}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR||(typeof isSecureContext!=='undefined'&&isSecureContext===false)){c.log.push({t:tr('Mikrofon nicht verfügbar. Schreib kurz, was ich ändern soll.'),err:1});abStudioChatRender();return}
  try{if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}catch(_){}
  const rec=new SR();rec.lang=abStudioSpeechLang(typeof mailLocale==='function'?mailLocale():'de');
  rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
  let fin='';st._chatRec=rec;c.listening=true;
  rec.onresult=e=>{let it='';try{for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];if(x.isFinal)fin+=((x[0]&&x[0].transcript)||'')+' ';else it+=(x[0]&&x[0].transcript)||''}}catch(_){}
    const inp=document.getElementById('abst-chatinp');if(inp){inp.value=(fin+it).trim();c.draft=inp.value}};
  rec.onerror=ev=>{const er=ev&&ev.error;if(er&&er!=='aborted'&&er!=='no-speech')c.log.push({t:tr('Mikrofon nicht verfügbar. Schreib kurz, was ich ändern soll.'),err:1})};
  rec.onend=()=>{if(st._chatRec===rec)st._chatRec=null;c.listening=false;const t=fin.trim();if(_abstSt!==st)return;if(t)abStudioChatSend(t);else abStudioChatRender()};
  abStudioChatRender();
  try{rec.start()}catch(_){st._chatRec=null;c.listening=false;abStudioChatRender()}
}
async function abStudioChatPath(st){
  let path=abStudioMediaPath(st.origSrc||st.src);
  if(path&&path.indexOf('/media/')!==0)path='';
  if(!path&&st.item&&st.item.ex){const p=abStudioMediaPath(st.item.ex.url||st.item.ex);if(p&&p.indexOf('/media/')===0)path=p}
  if(!path&&st._uploadedPath){const p=abStudioMediaPath(st._uploadedPath)||st._uploadedPath;if(String(p).indexOf('/media/')===0)path=p}
  if(!path&&st.item&&st.item.f){
    let url;try{url=await abStudioUploadOne(st.item.f)}catch(e){throw new Error(e&&e.message==='login'?'login':'upload')}
    path=abStudioMediaPath(url)||url;st._uploadedPath=path;
  }
  if(!path)throw new Error('no_media');
  return path;
}
async function abStudioChatSend(text){
  const st=_abstSt,c=abScState();if(!st||!c||c.busy||st.isV)return;
  text=String(text||'').replace(/\s+/g,' ').trim().slice(0,300);if(!text)return;
  c.draft='';c.log.push({me:1,t:text});
  if(!curUser){c.log.push({t:tr('Bitte melde dich an, um mit Alva AI zu bearbeiten.'),err:1});abStudioChatRender();return}
  if(c.instr.length>=AB_SC_MAX){c.log.push({t:tr('Maximal 8 Anweisungen pro Foto. Nimm einen Schritt zurück oder setze das Foto zurück.'),err:1});abStudioChatRender();return}
  const instr=c.instr.concat([text]);
  c.busy=true;abStudioChatRender();
  try{
    const path=await abStudioChatPath(st);
    const tok=(typeof getValidToken==='function')?await getValidToken().catch(()=>null):null;
    if(!tok)throw new Error('login');
    let nm='';try{nm=(abStudioFormText()||{}).name||''}catch(_){}
    const r=await fetch('/api/ai/studio-edit',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},
      body:JSON.stringify({path,instructions:instr,name:nm,lang:(typeof mailLocale==='function'?mailLocale():'de')})});
    const d=await r.json().catch(()=>({}));
    if(!d||!d.ok)throw new Error((d&&(d.reason||d.error))||(r.status===429?'limit':'fail'));
    if(_abstSt!==st)return;
    const reply=String(d.reply||'').trim()||tr('Fertig.');
    if(d.src){
      const img=await abStudioLoadImg(d.src);
      if(_abstSt!==st)return;
      st.undo.push({src:st.cutUrl||st.src,fg:st.fgImg,_chat:1,instr:c.instr.slice()});
      st.cutUrl=d.src;st.fgImg=img;st.bg='white';st.bgColor='';st.scale=1;st.x=0;st.y=0;st.shadow=false;
      c.instr=instr;
      try{abStudioToolsPhoto()}catch(_){}
      abStudioPaint();
    }
    c.log.push({t:reply});
    abStudioChatSay(reply);
  }catch(e){
    const m=String(e&&e.message||'');
    const msg=(m==='login'||m==='login required')?tr('Bitte melde dich an, um mit Alva AI zu bearbeiten.')
      :(m==='limit'||m==='rate limited')?tr('Limit erreicht. Bitte später erneut versuchen.')
      :m==='too_many'?tr('Maximal 8 Anweisungen pro Foto. Nimm einen Schritt zurück oder setze das Foto zurück.')
      :m==='upload'?tr('Foto konnte nicht hochgeladen werden.')
      :(m==='no_media'||m==='forbidden')?tr('Dieses Foto kann Alva AI nicht bearbeiten.')
      :tr('Alva AI ist gerade nicht erreichbar. Bitte später erneut versuchen.');
    c.log.push({t:msg,err:1});
  }finally{
    c.busy=false;if(_abstSt===st)abStudioChatRender();
  }
}
try{window.abStudioChatSend=abStudioChatSend;window.abStudioChatOpen=abStudioChatOpen;window.abStudioChatRender=abStudioChatRender}catch(_){}

/* ---- photo crop ---- */
const AB_CROP_SNAP=8, AB_CROP_MIN=48, AB_CROP_HINT_KEY='ab_studio_crop_hint';

function abStudioComposeCanvas(fgImg, bgKind, customImg, opt){
  opt=opt||{};
  const ow=fgImg.naturalWidth||fgImg.width, oh=fgImg.naturalHeight||fgImg.height;
  const cap=4096; let w=ow,h=oh;
  if(Math.max(w,h)>cap){const s=cap/Math.max(w,h);w=Math.round(w*s);h=Math.round(h*s)}
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  if(bgKind && bgKind!=='none'){const bg=abStudioMakeBg(bgKind,w,h,customImg,opt.bgColor);g.drawImage(bg,0,0)}
  const scale=opt.scale||1, ox=opt.x||0, oy=opt.y||0;
  const dw=w*scale, dh=(oh/ow)*dw;
  const dx=(w-dw)/2+ox*w, dy=(h-dh)/2+oy*h;
  if(opt.shadow){g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=Math.max(12,w*0.03);g.shadowOffsetY=Math.max(6,h*0.012)}
  g.drawImage(fgImg,dx,dy,dw,dh);
  if(opt.shadow)g.restore();
  return {canvas:c,w,h,dx,dy,dw,dh,ow,oh};
}

function abStudioAlphaBox(img){
  try{
    const w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
    if(!w||!h||w*h>16e6)return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,0,0);
    const d=g.getImageData(0,0,w,h).data;
    let l=w,t=h,r=0,b=0,n=0,tot=w*h;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(d[(y*w+x)*4+3]>16){n++;if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}
    }
    if(n<16||(r-l)<8||(b-t)<8)return null;
    if(n/tot>0.98)return null;
    return {l:l,t:t,r:r+1,b:b+1};
  }catch(_){return null}
}

function abStudioCropMapProduct(comp, box){
  if(!comp||!box)return null;
  const L=comp.dx+(box.l/comp.ow)*comp.dw;
  const T=comp.dy+(box.t/comp.oh)*comp.dh;
  const R=comp.dx+(box.r/comp.ow)*comp.dw;
  const B=comp.dy+(box.b/comp.oh)*comp.dh;
  return {l:L,t:T,r:R,b:B};
}

function abStudioEnterCrop(){
  const st=_abstSt;if(!st||st.isV||st.busy||!st.fgImg||st.cropMode)return;
  const comp=abStudioComposeCanvas(st.fgImg,st.bg,st.customImg,{scale:st.scale,x:st.x,y:st.y,shadow:st.shadow,bgColor:st.bgColor});
  st.cropMode=true;
  st.cropBase=comp.canvas;
  st.cropW=comp.w;st.cropH=comp.h;
  const inset=0.06;
  st.crop={x:Math.round(comp.w*inset),y:Math.round(comp.h*inset),w:Math.round(comp.w*(1-2*inset)),h:Math.round(comp.h*(1-2*inset))};
  st.cropAspect='free';
  st.cropSnap=null;
  st.cropSnapId='';
  st.cropProd=abStudioCropMapProduct(comp, abStudioAlphaBox(st.fgImg));
  const ov=document.getElementById('abst-ov');
  if(ov)ov.classList.add('abst-crop-on');
  const box=ov&&ov.querySelector('.abst-box');
  if(box)box.classList.add('abst-crop-on');
  abStudioCropBuildUI();
  abStudioCropPaintBase();
  abStudioCropDraw();
  abStudioCropPreview();
  abStudioCropMaybeHint();
}

function abStudioExitCrop(silent){
  const st=_abstSt;
  const bar=document.getElementById('abst-crop-bar');if(bar)bar.remove();
  const layer=document.getElementById('abst-crop-layer');if(layer)layer.remove();
  const hint=document.getElementById('abst-crop-hint');if(hint)hint.remove();
  const ov=document.getElementById('abst-ov');
  if(ov)ov.classList.remove('abst-crop-on');
  const box=ov&&ov.querySelector('.abst-box');
  if(box)box.classList.remove('abst-crop-on');
  if(!st)return;
  st.cropMode=false;st.cropBase=null;st.crop=null;st.cropSnap=null;st.cropProd=null;
  if(!silent)abStudioPaint();
}

function abStudioCropBuildUI(){
  const st=_abstSt;
  const body=document.querySelector('#abst-ov .abst-body');
  const stage=document.getElementById('abst-stage');
  if(!body||!stage)return;
  if(document.getElementById('abst-crop-bar'))return;
  const layer=document.createElement('div');
  layer.className='abst-crop-layer';layer.id='abst-crop-layer';
  layer.innerHTML='<canvas id="abst-crop-cv"></canvas>'+
    ['nw','n','ne','e','se','s','sw','w'].map(d=>'<button type="button" class="abst-handle" data-dir="'+d+'" aria-label="'+esc(d)+'"><i></i></button>').join('');
  stage.appendChild(layer);
  const bar=document.createElement('div');
  bar.className='abst-crop-bar';bar.id='abst-crop-bar';
  bar.innerHTML=`
    <div class="abst-crop-prevbox">
      <canvas id="abst-crop-prev" width="96" height="96" aria-label="${esc(tr('Ausschnitt'))}"></canvas>
      <div><div class="abst-crop-px" id="abst-crop-px">—</div><div class="abst-msg" style="margin:0;color:#555">${esc(tr('Ausschnitt'))}</div></div>
    </div>
    <div class="abst-crop-aspects" role="group">
      <button type="button" class="abst-btn sec" data-aspect="free">${esc(tr('Frei'))}</button>
      <button type="button" class="abst-btn sec" data-aspect="1:1">1:1</button>
      <button type="button" class="abst-btn sec" data-aspect="4:3">4:3</button>
      <button type="button" class="abst-btn sec" data-aspect="16:9">16:9</button>
    </div>
    <div class="abst-row" style="width:100%;margin:0">
      <button type="button" class="abst-btn sec" id="abst-crop-rot">${esc(tr('Drehen 90°'))}</button>
      <button type="button" class="abst-btn sec" id="abst-crop-reset">${esc(tr('Zurücksetzen'))}</button>
      <button type="button" class="abst-btn danger" id="abst-crop-cancel">${esc(tr('Abbrechen'))}</button>
      <button type="button" class="abst-btn" id="abst-crop-ok">${esc(tr('Übernehmen'))}</button>
    </div>`;
  body.appendChild(bar);
  bar.querySelectorAll('[data-aspect]').forEach(b=>b.onclick=()=>abStudioCropSetAspect(b.getAttribute('data-aspect')));
  document.getElementById('abst-crop-rot').onclick=()=>abStudioCropRotate();
  document.getElementById('abst-crop-reset').onclick=()=>abStudioCropReset();
  document.getElementById('abst-crop-cancel').onclick=()=>abStudioExitCrop(false);
  document.getElementById('abst-crop-ok').onclick=()=>abStudioCropApply();
  abStudioCropBind(layer);
  abStudioCropMarkAspect();
}

function abStudioCropMaybeHint(){
  try{if(localStorage.getItem(AB_CROP_HINT_KEY))return}catch(_){}
  const stage=document.getElementById('abst-stage');if(!stage)return;
  const el=document.createElement('div');
  el.className='abst-crop-hint';el.id='abst-crop-hint';el.textContent=tr('Ränder ziehen');
  stage.appendChild(el);
  try{localStorage.setItem(AB_CROP_HINT_KEY,'1')}catch(_){}
  setTimeout(()=>{const n=document.getElementById('abst-crop-hint');if(n)n.remove()},3200);
}

function abStudioCropMarkAspect(){
  const st=_abstSt;if(!st)return;
  document.querySelectorAll('#abst-crop-bar [data-aspect]').forEach(b=>{
    b.classList.toggle('on', b.getAttribute('data-aspect')===st.cropAspect);
    b.style.background=b.classList.contains('on')?'#111':'';
    b.style.color=b.classList.contains('on')?'#fff':'';
  });
}

function abStudioCropAspectValue(a){
  if(a==='1:1')return 1;
  if(a==='4:3')return 4/3;
  if(a==='16:9')return 16/9;
  return 0;
}

function abStudioCropSetAspect(a){
  const st=_abstSt;if(!st||!st.cropMode)return;
  st.cropAspect=a||'free';
  const r=abStudioCropAspectValue(st.cropAspect);
  if(r){
    const c=st.crop, iw=st.cropW, ih=st.cropH;
    const cx=c.x+c.w/2, cy=c.y+c.h/2;
    let w=c.w,h=w/r;
    if(h>c.h){h=c.h;w=h*r}
    if(w>iw){w=iw;h=w/r}
    if(h>ih){h=ih;w=h*r}
    c.w=Math.max(AB_CROP_MIN,w);
    c.h=Math.max(AB_CROP_MIN,h);
    c.x=cx-c.w/2;
    c.y=cy-c.h/2;
  }
  abStudioCropClamp();
  abStudioCropMarkAspect();
  abStudioCropDraw();
  abStudioCropPreview();
}

function abStudioCropReset(){
  const st=_abstSt;if(!st||!st.cropMode)return;
  st.crop={x:0,y:0,w:st.cropW,h:st.cropH};
  st.cropAspect='free';
  st.cropSnap=null;st.cropSnapId='';
  abStudioCropMarkAspect();
  abStudioCropDraw();
  abStudioCropPreview();
}

function abStudioCropRotate(){
  const st=_abstSt;if(!st||!st.cropMode||!st.cropBase)return;
  const src=st.cropBase, w=src.width, h=src.height;
  const c=document.createElement('canvas');c.width=h;c.height=w;
  const g=c.getContext('2d');
  g.translate(h,0);g.rotate(Math.PI/2);g.drawImage(src,0,0);
  st.cropBase=c;st.cropW=h;st.cropH=w;
  const cr=st.crop;
  const nx=h-(cr.y+cr.h), ny=cr.x, nw=cr.h, nh=cr.w;
  st.crop={x:nx,y:ny,w:nw,h:nh};
  if(st.cropProd){
    const p=st.cropProd;
    st.cropProd={l:h-p.b,t:p.l,r:h-p.t,b:p.r};
  }
  st.cropSnap=null;st.cropSnapId='';
  abStudioCropClamp();
  abStudioCropPaintBase();
  abStudioCropDraw();
  abStudioCropPreview();
}

async function abStudioCropApply(){
  const st=_abstSt;if(!st||!st.cropMode||!st.cropBase)return;
  const cr=st.crop;
  const x=Math.max(0,Math.round(cr.x)), y=Math.max(0,Math.round(cr.y));
  const w=Math.max(1,Math.round(cr.w)), h=Math.max(1,Math.round(cr.h));
  const c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(st.cropBase,x,y,w,h,0,0,w,h);
  const mime=await abStudioPickMime();
  const q=mime==='image/webp'?0.92:0.95;
  const blob=await new Promise(r=>c.toBlob(r,mime,q));
  if(!blob)return;
  const url=URL.createObjectURL(blob);
  st.undo.push({src:st.cutUrl||st.src,fg:st.fgImg});
  st.cutUrl=url;
  st.fgImg=await abStudioLoadImg(url);
  st.scale=1;st.x=0;st.y=0;st.shadow=false;
  abStudioExitCrop(true);
  abStudioPaint();
}

function abStudioCropGet(){
  const st=_abstSt;if(!st||!st.crop)return null;
  return {x:st.crop.x,y:st.crop.y,w:st.crop.w,h:st.crop.h,W:st.cropW,H:st.cropH,aspect:st.cropAspect,snap:st.cropSnap&&st.cropSnap.slice(),pxW:Math.round(st.crop.w),pxH:Math.round(st.crop.h)};
}

function abStudioCropPaintBase(){
  const st=_abstSt;if(!st||!st.cropBase)return;
  const c=abStudioStageCanvas();if(!c)return;
  const stage=document.getElementById('abst-stage');if(!stage)return;
  const r=stage.getBoundingClientRect();
  const iw=st.cropW, ih=st.cropH;
  const fit=Math.min(r.width/iw,r.height/ih,1);
  c.width=Math.max(1,Math.round(iw*fit));c.height=Math.max(1,Math.round(ih*fit));
  c.getContext('2d').drawImage(st.cropBase,0,0,c.width,c.height);
}

function abStudioCropView(){
  const st=_abstSt;
  const stage=document.getElementById('abst-stage');
  const r=stage.getBoundingClientRect();
  const iw=st.cropW, ih=st.cropH;
  const fit=Math.min(r.width/iw,r.height/ih,1);
  const cw=iw*fit, ch=ih*fit;
  const ox=(r.width-cw)/2, oy=(r.height-ch)/2;
  return {stage,r,iw,ih,fit,cw,ch,ox,oy};
}

function abStudioCropClamp(){
  const st=_abstSt,c=st.crop,iw=st.cropW,ih=st.cropH,r=abStudioCropAspectValue(st.cropAspect);
  c.w=Math.max(AB_CROP_MIN,Math.min(iw,c.w));
  c.h=Math.max(AB_CROP_MIN,Math.min(ih,c.h));
  if(r){
    if(c.w/c.h>r)c.w=c.h*r;else c.h=c.w/r;
    if(c.w>iw){c.w=iw;c.h=c.w/r}
    if(c.h>ih){c.h=ih;c.w=c.h*r}
  }
  c.x=Math.max(0,Math.min(iw-c.w,c.x));
  c.y=Math.max(0,Math.min(ih-c.h,c.y));
}

function abStudioCropTargets(){
  const st=_abstSt, iw=st.cropW, ih=st.cropH;
  const xs=[0,iw/3,iw/2,2*iw/3,iw], ys=[0,ih/3,ih/2,2*ih/3,ih];
  if(st.cropProd){xs.push(st.cropProd.l,st.cropProd.r);ys.push(st.cropProd.t,st.cropProd.b)}
  return {xs,ys};
}

function abStudioCropSnapEdge(val, targets, thr, axis){
  let best=val, d=thr, id='';
  for(const t of targets){
    const ad=Math.abs(val-t);
    if(ad<=d){d=ad;best=t;id=axis+':'+Math.round(t*10)/10}
  }
  return {val:best,id:id,hit:!!id};
}

function abStudioCropApplySnap(which){
  const st=_abstSt, view=abStudioCropView(), thr=AB_CROP_SNAP/Math.max(view.fit,1e-6);
  const t=abStudioCropTargets(), c=st.crop;
  const lines=[], ids=[];
  const snapX=(v,axis)=>{
    const s=abStudioCropSnapEdge(v,t.xs,thr,'x');
    if(s.hit){lines.push({axis:'x',pos:s.val});ids.push(s.id);return s.val}
    return v;
  };
  const snapY=(v)=>{
    const s=abStudioCropSnapEdge(v,t.ys,thr,'y');
    if(s.hit){lines.push({axis:'y',pos:s.val});ids.push(s.id);return s.val}
    return v;
  };
  const L=c.x, R=c.x+c.w, T=c.y, B=c.y+c.h, CX=c.x+c.w/2, CY=c.y+c.h/2;
  if(!which || which==='move'){
    const nl=snapX(L), nr=snapX(R), ncx=snapX(CX);
    // prefer edge over center if both, but apply one x translation
    let dx=0;
    if(nl!==L)dx=nl-L;else if(nr!==R)dx=nr-R;else if(ncx!==CX)dx=ncx-CX;
    const nt=snapY(T), nb=snapY(B), ncy=snapY(CY);
    let dy=0;
    if(nt!==T)dy=nt-T;else if(nb!==B)dy=nb-B;else if(ncy!==CY)dy=ncy-CY;
    c.x+=dx;c.y+=dy;
  }else{
    const dir=which;
    if(dir.indexOf('w')>=0){const n=snapX(c.x);c.w+=c.x-n;c.x=n}
    if(dir.indexOf('e')>=0){const n=snapX(c.x+c.w);c.w=n-c.x}
    if(dir.indexOf('n')>=0){const n=snapY(c.y);c.h+=c.y-n;c.y=n}
    if(dir.indexOf('s')>=0){const n=snapY(c.y+c.h);c.h=n-c.y}
  }
  abStudioCropClamp();
  st.cropSnap=lines;
  const sid=ids.sort().join('|');
  if(sid && sid!==st.cropSnapId){
    st.cropSnapId=sid;
    try{if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(12)}catch(_){}
  }
  if(!sid)st.cropSnapId='';
}

function abStudioCropDraw(){
  const st=_abstSt;if(!st||!st.cropMode)return;
  const cv=document.getElementById('abst-crop-cv');
  const view=abStudioCropView();
  if(!cv)return;
  const dpr=Math.max(1,Math.min(3,window.devicePixelRatio||1));
  cv.width=Math.max(1,Math.round(view.r.width*dpr));
  cv.height=Math.max(1,Math.round(view.r.height*dpr));
  const g=cv.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  g.clearRect(0,0,view.r.width,view.r.height);
  const x=view.ox+st.crop.x*view.fit, y=view.oy+st.crop.y*view.fit, w=st.crop.w*view.fit, h=st.crop.h*view.fit;
  // dim outside
  g.fillStyle='rgba(15,18,24,.55)';
  g.fillRect(0,0,view.r.width,view.r.height);
  g.clearRect(x,y,w,h);
  // grid: thirds + center
  g.save();
  g.beginPath();g.rect(x,y,w,h);g.clip();
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;
  g.beginPath();
  g.moveTo(x+w/3,y);g.lineTo(x+w/3,y+h);
  g.moveTo(x+2*w/3,y);g.lineTo(x+2*w/3,y+h);
  g.moveTo(x,y+h/3);g.lineTo(x+w,y+h/3);
  g.moveTo(x,y+2*h/3);g.lineTo(x+w,y+2*h/3);
  g.stroke();
  g.setLineDash([4,4]);g.strokeStyle='rgba(255,255,255,.95)';
  g.beginPath();
  g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);
  g.moveTo(x,y+h/2);g.lineTo(x+w,y+h/2);
  g.stroke();
  g.restore();
  // border
  g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x+.5,y+.5,w-1,h-1);
  // snap guides
  if(st.cropSnap&&st.cropSnap.length){
    g.strokeStyle='#f97316';g.lineWidth=3;g.setLineDash([]);
    g.beginPath();
    for(const ln of st.cropSnap){
      if(ln.axis==='x'){const px=view.ox+ln.pos*view.fit;g.moveTo(px,0);g.lineTo(px,view.r.height)}
      else {const py=view.oy+ln.pos*view.fit;g.moveTo(0,py);g.lineTo(view.r.width,py)}
    }
    g.stroke();
  }
  // handles
  const dirs={nw:[x,y],n:[x+w/2,y],ne:[x+w,y],e:[x+w,y+h/2],se:[x+w,y+h],s:[x+w/2,y+h],sw:[x,y+h],w:[x,y+h/2]};
  document.querySelectorAll('#abst-crop-layer .abst-handle').forEach(btn=>{
    const p=dirs[btn.getAttribute('data-dir')];
    if(!p)return;
    btn.style.left=(p[0]-22)+'px';
    btn.style.top=(p[1]-22)+'px';
  });
}

function abStudioCropPreview(){
  const st=_abstSt;if(!st||!st.crop||!st.cropBase)return;
  const pv=document.getElementById('abst-crop-prev');
  const lab=document.getElementById('abst-crop-px');
  const cr=st.crop, w=Math.max(1,Math.round(cr.w)), h=Math.max(1,Math.round(cr.h));
  if(lab)lab.textContent=w+' × '+h+' px';
  if(!pv)return;
  const g=pv.getContext('2d');
  g.clearRect(0,0,96,96);
  const fit=Math.min(96/w,96/h);
  const dw=w*fit, dh=h*fit, dx=(96-dw)/2, dy=(96-dh)/2;
  g.fillStyle='#e5e7eb';g.fillRect(0,0,96,96);
  g.drawImage(st.cropBase,cr.x,cr.y,cr.w,cr.h,dx,dy,dw,dh);
}

function abStudioCropBind(layer){
  if(layer._bound)return;layer._bound=1;
  const pt=e=>e.touches&&e.touches[0]?e.touches[0]:e;
  let drag=null;
  const hitMove=(e)=>{
    const st=_abstSt, view=abStudioCropView(), p=pt(e);
    const x=(p.clientX-view.r.left), y=(p.clientY-view.r.top);
    const rx=view.ox+st.crop.x*view.fit, ry=view.oy+st.crop.y*view.fit, rw=st.crop.w*view.fit, rh=st.crop.h*view.fit;
    return x>rx+22 && x<rx+rw-22 && y>ry+22 && y<ry+rh-22;
  };
  const down=e=>{
    const st=_abstSt;if(!st||!st.cropMode)return;
    const t=e.target.closest&&e.target.closest('.abst-handle');
    const dir=t?t.getAttribute('data-dir'):(hitMove(e)?'move':null);
    if(!dir)return;
    const p=pt(e);
    drag={dir,x:p.clientX,y:p.clientY,start:{x:st.crop.x,y:st.crop.y,w:st.crop.w,h:st.crop.h}};
    e.preventDefault();
  };
  const move=e=>{
    if(!drag)return;
    const st=_abstSt, view=abStudioCropView(), p=pt(e);
    const dx=(p.clientX-drag.x)/view.fit, dy=(p.clientY-drag.y)/view.fit;
    const s=drag.start, c=st.crop, r=abStudioCropAspectValue(st.cropAspect);
    c.x=s.x;c.y=s.y;c.w=s.w;c.h=s.h;
    const dir=drag.dir;
    if(dir==='move'){c.x=s.x+dx;c.y=s.y+dy}
    else{
      if(dir.indexOf('w')>=0){c.x=s.x+dx;c.w=s.w-dx}
      if(dir.indexOf('e')>=0){c.w=s.w+dx}
      if(dir.indexOf('n')>=0){c.y=s.y+dy;c.h=s.h-dy}
      if(dir.indexOf('s')>=0){c.h=s.h+dy}
      if(r){
        if(dir==='n'||dir==='s'||dir==='e'||dir==='w'){
          if(dir==='e'||dir==='w')c.h=c.w/r;else c.w=c.h*r;
          if(dir==='w')c.x=s.x+s.w-c.w;
          if(dir==='n')c.y=s.y+s.h-c.h;
        }else{
          // corners: width drives, keep the anchored corner
          c.h=c.w/r;
          if(dir.indexOf('n')>=0)c.y=s.y+s.h-c.h;
          if(dir.indexOf('w')>=0)c.x=s.x+s.w-c.w;
        }
      }
    }
    abStudioCropApplySnap(dir);
    abStudioCropDraw();
    abStudioCropPreview();
    e.preventDefault();
  };
  const up=()=>{drag=null};
  layer.addEventListener('mousedown',down);
  layer.addEventListener('touchstart',down,{passive:false});
  window.addEventListener('mousemove',move);
  window.addEventListener('touchmove',move,{passive:false});
  window.addEventListener('mouseup',up);
  window.addEventListener('touchend',up);
}

function abStudioCropForceSnap(axis, kind){
  const st=_abstSt;if(!st||!st.cropMode)return null;
  const iw=st.cropW, ih=st.cropH, c=st.crop;
  let pos=0;
  if(axis==='x'){
    pos=kind==='third'?iw/3:kind==='edge'?0:kind==='product'&&st.cropProd?st.cropProd.l:iw/2;
    c.x=pos;
  }else{
    pos=kind==='third'?ih/3:kind==='edge'?0:kind==='product'&&st.cropProd?st.cropProd.t:ih/2;
    c.y=pos;
  }
  abStudioCropClamp();
  st.cropSnap=[{axis:axis||'x',pos:pos}];
  st.cropSnapId=(axis||'x')+':forced';
  try{if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(12)}catch(_){}
  abStudioCropDraw();
  abStudioCropPreview();
  return st.cropSnap;
}

try{window.abStudioEnterCrop=abStudioEnterCrop;window.abStudioExitCrop=abStudioExitCrop;window.abStudioCropSetAspect=abStudioCropSetAspect;window.abStudioCropApply=abStudioCropApply;window.abStudioCropReset=abStudioCropReset;window.abStudioCropRotate=abStudioCropRotate;window.abStudioCropForceSnap=abStudioCropForceSnap;window.abStudioCropGet=abStudioCropGet;window.abStudioAlphaBox=abStudioAlphaBox;window.AB_CROP_SNAP=AB_CROP_SNAP}catch(_){}
function mediaHtml(t){return`<label>📷 Fotos & Videos (optional)</label><div class="mup" id="mup" tabindex="0" aria-label="Fotos und Videos hinzufügen oder hierher ziehen"><div class="mdrop">Datei hierher ziehen · auch Einfügen (Strg+V) möglich</div><div class="mgrid" id="mgrid"></div>${t==='produkt'?'<button type="button" class="btn gem" id="mstub" style="display:none;width:100%;padding:14px;font-size:17px;border-radius:16px;margin:4px 0 10px">🎨 Fotostudio</button>':''}<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn gem" id="maddb" style="font-size:13px">📸 Fotos/Videos hinzufügen</button><button type="button" class="btn gem" id="mcamb" style="font-size:13px">📷 Foto aufnehmen</button><button type="button" class="btn gem" id="mvidb" style="font-size:13px">🎥 Video aufnehmen</button></div><input type="file" id="fmfile" accept="image/*,video/*" multiple hidden><input type="file" id="fmcam" accept="image/*" capture="environment" hidden><input type="file" id="fmvid" accept="video/*" capture="environment" hidden><div class="mnote">Bilder bis 10 MB, Videos bis 100 MB (ca. 1–2 Min.) – max. 10 Dateien.</div><div class="mmsg" id="mmsg"></div><div class="mprog" id="mprog" hidden><div class="mbar"><i id="mbar"></i></div><div class="mptxt" id="mptxt"></div></div></div>`}
function abMstuImg(it){return !!it&&(it.ex?it.ex.type!=='video':!String(it.f&&it.f.type||'').startsWith('video/'))}
function mediaBox(ef,t){
  const old=Array.isArray(ef.media)?ef.media.filter(x=>x&&x.url):[];
  const items=old.map(x=>({ex:x,trimStart:x.trimStart,trimEnd:x.trimEnd,ts:x.trimStart,te:x.trimEnd}));const removed=[];
  const grid=$('#mgrid'),msg=$('#mmsg');if(!grid)return null;
  const say=(m,err)=>{msg.style.color=err?'#b91c1c':'#15803d';msg.textContent=m};
  const draw=()=>{try{abAiCheck(items)}catch(_){}grid.innerHTML='';items.forEach((it,i)=>{const isV=it.ex?it.ex.type==='video':it.f.type.startsWith('video/');const src=it.f?(it.u||(it.u=URL.createObjectURL(it.f))):(abStudioItemSrc(it)||(it.ex&&it.ex.url)||'');
    const d=document.createElement('div');d.className='mth';
    d.innerHTML=isV?`<video ${abAttr('src',esc(src)+'#t=0.1')} muted playsinline preload="metadata"${(it.trimEnd>it.trimStart&&it.trimEnd>0)?` data-abts="${+it.trimStart||0}" data-abte="${+it.trimEnd||0}"`:''}></video><span class="mplay">▶</span>`:`<img ${abAttr('src',esc(src))} alt="Bild">`;
    const x=document.createElement('button');x.type='button';x.className='mx';x.textContent='×';x.title='Entfernen';x.setAttribute('aria-label','Entfernen');
    x.onclick=()=>{const r=items.splice(i,1)[0];if(r.u)URL.revokeObjectURL(r.u);if(r.ex)removed.push(r.ex);say('');draw()};d.appendChild(x);
    const row=document.createElement('div');row.className='mstu-row';
    const stbtn=document.createElement('button');stbtn.type='button';stbtn.className='mstu';stbtn.textContent=tr('Foto Studio öffnen');stbtn.setAttribute('aria-label',tr('Foto Studio öffnen'));
    stbtn.onclick=ev=>{ev.preventDefault();ev.stopPropagation();abStudioOpen(it,{items,removed,draw})};
    row.appendChild(stbtn);d.appendChild(row)
    if(isV){const vv=d.querySelector('video');if(vv&&vv.hasAttribute('data-abte'))abBindTrim(vv)}
    grid.appendChild(d)});grid.hidden=!items.length;const sb=$('#mstub');if(sb)sb.style.display=items.some(abMstuImg)?'':'none'};
  const addFiles=fl=>{const errs=[],accepted=[];for(const f of Array.from(fl||[])){const k=(f.type||'').split('/')[0];
    if(k!=='image'&&k!=='video'||/svg/i.test(f.type)){errs.push(tr('„{0}“ ist kein Foto oder Video.').replace('{0}',f.name));continue}
    if(f.size>MED_LIM[k]){errs.push(tr('„{0}“ ist zu groß (max. {1} MB).').replace('{0}',f.name).replace('{1}',MED_LIM[k]/MED_MB));continue}
    if(items.length>=MED_MAX){errs.push(tr('Maximal {0} Dateien möglich.').replace('{0}',MED_MAX));break}
    items.push({f});accepted.push(f)}
    say(errs.join(' '),true);draw();try{const f1=accepted.find(x=>/^image\//.test(x.type||'')&&!/svg/i.test(x.type)&&x.size<=MED_LIM.image);if(f1)abAiCat(f1)}catch(_){}};
  const fi=$('#fmfile'),fc=$('#fmcam'),fv=$('#fmvid'),mup=$('#mup');
  const sb0=$('#mstub');if(sb0)sb0.onclick=ev=>{ev.preventDefault();const im=items.filter(abMstuImg),it=im[im.length-1];if(it)abStudioOpen(it,{items,removed,draw})};
  const touchish=()=>('ontouchstart'in window)||(navigator.maxTouchPoints>0)||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'');
  const closeDesk=()=>{const d=$('#mdesk');if(!d)return;d.querySelectorAll('video').forEach(v=>{try{const s=v.srcObject;if(s)s.getTracks().forEach(t=>t.stop());v.srcObject=null}catch(_){}});d.remove()};
  const openDesk=async kind=>{
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){ (kind==='video'?fv:fc).click();return }
    closeDesk();
    let stream;try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:kind==='video'})}catch(e){say(tr('Kamera nicht verfügbar – bitte Datei wählen oder Berechtigung erlauben.'),true);(kind==='video'?fv:fc).click();return}
    const ov=document.createElement('div');ov.id='mdesk';ov.innerHTML=`<div class="mdcard"><video id="mdvid" autoplay playsinline muted></video><div class="row"><button type="button" class="btn gem" id="mdact">${kind==='video'?'⏺ Aufnahme starten':'📷 Foto speichern'}</button><button type="button" class="btn s" id="mdx">Abbrechen</button></div><div class="mnote" id="mdhint">${kind==='video'?'Max. 60 Sekunden · danach Stopp tippen.':'Positioniere das Motiv und tippe auf Speichern.'}</div></div>`;
    document.body.appendChild(ov);const v=$('#mdvid');v.srcObject=stream;v.muted=true;$('#mdx').onclick=closeDesk;
    if(kind==='photo'){
      $('#mdact').onclick=()=>{const c=document.createElement('canvas');c.width=v.videoWidth||1280;c.height=v.videoHeight||720;c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.toBlob(b=>{if(!b){say(tr('Foto fehlgeschlagen.'),true);return}addFiles([new File([b],'kamera.jpg',{type:'image/jpeg'})]);closeDesk()},'image/jpeg',0.92)};
      return;
    }
    let rec=null,chunks=[],t0=0,tick=null;
    const stop=()=>{clearInterval(tick);try{if(rec&&rec.state!=='inactive')rec.stop()}catch(_){}};
    $('#mdact').onclick=()=>{
      if(rec){stop();return}
      chunks=[];try{rec=new MediaRecorder(stream,{mimeType:MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':(MediaRecorder.isTypeSupported('video/webm')?'video/webm':'')||undefined})}catch(e){say(tr('Videoaufnahme nicht unterstützt – bitte Datei wählen.'),true);closeDesk();fv.click();return}
      rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
      rec.onstop=()=>{const blob=new Blob(chunks,{type:rec.mimeType||'video/webm'});const ext=(blob.type||'').includes('mp4')?'mp4':'webm';addFiles([new File([blob],'aufnahme.'+ext,{type:blob.type||'video/webm'})]);closeDesk()};
      rec.start(200);t0=Date.now();$('#mdact').textContent='⏹ Stopp';
      tick=setInterval(()=>{const s=Math.round((Date.now()-t0)/1000);$('#mdhint').textContent=s+' / 60 s';if(s>=60)stop()},250);
    };
  };
  $('#maddb').onclick=()=>fi.click();
  $('#mcamb').onclick=()=>{if(!touchish()&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){openDesk('photo');return}fc.click()};
  if(fv){const vb=$('#mvidb');if(vb)vb.onclick=()=>{if(!touchish()&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder){openDesk('video');return}fv.click()};fv.onchange=e=>{addFiles(e.target.files);e.target.value=''}}
  fi.onchange=fc.onchange=e=>{addFiles(e.target.files);e.target.value=''};
  if(mup){
    const hasF=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
    const onDrag=e=>{if(!hasF(e))return;e.preventDefault();e.stopPropagation();mup.classList.add('drag')};
    ['dragenter','dragover'].forEach(n=>mup.addEventListener(n,onDrag));
    mup.addEventListener('dragleave',e=>{if(e.target===mup||!mup.contains(e.relatedTarget))mup.classList.remove('drag')});
    mup.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();mup.classList.remove('drag');if(e.dataTransfer)addFiles(e.dataTransfer.files)});
    const takePaste=e=>{const cd=e.clipboardData;if(!cd)return;const out=[];if(cd.files&&cd.files.length)out.push(...cd.files);else if(cd.items){for(const it of cd.items){if(/^image\//.test(it.type)||/^video\//.test(it.type)){const f=it.getAsFile();if(f)out.push(f)}}};if(out.length){e.preventDefault();addFiles(out)}};
    mup.addEventListener('paste',takePaste);const form=$('#gf');if(form)form.addEventListener('paste',takePaste);
  }
  draw();
  const put=(url,tok,blob,onp)=>new Promise((res,rej)=>{const x=new XMLHttpRequest();x.open('PUT',url);x.setRequestHeader('Authorization','Bearer '+tok);x.setRequestHeader('Content-Type','application/octet-stream');
    x.upload.onprogress=e=>onp(e.loaded);x.onload=()=>x.status<300?res():rej(new Error('HTTP '+x.status));x.onerror=()=>rej(new Error('network'));x.send(blob)});
  return{
    pending:()=>items.some(it=>it.f),
    async upload(){
      const neu=items.filter(it=>it.f);const kept=items.filter(it=>it.ex&&!it.f).map(it=>{const x=it.ex;if(it.trimStart!=null||it.ts!=null){x.trimStart=it.trimStart??it.ts;x.trimEnd=it.trimEnd??it.te}if(it.studioApplied||it.studioBg){x.studioApplied=true;if(it.studioBg)x.studioBg=it.studioBg}return x});
      if(!neu.length)return kept;
      const tok=await getValidToken();if(!tok||!curUser)throw new Error('auth');
      const total=neu.reduce((a,it)=>a+it.f.size,0)||1;let doneB=0;
      const pw=$('#mprog'),bar=$('#mbar'),pt=$('#mptxt');pw.hidden=false;
      const show=b=>{const p=Math.min(100,Math.round(b/total*100));bar.style.width=p+'%';pt.textContent=tr('Hochladen… {0} %').replace('{0}',p)};show(0);say('');
      const out=[];
      for(const it of neu){
        if(it.res){out.push(it.res);doneB+=it.f.size;show(doneB);continue}
        const f=it.f,rid=Date.now().toString(36)+Math.random().toString(36).slice(2,10),base=`/api/media/${encodeURIComponent(curUser.uid)}/${rid}`;
        const n=Math.ceil(f.size/MED_CHUNK)||1;
        for(let c=0;c<n;c++){const blob=f.slice(c*MED_CHUNK,Math.min(f.size,(c+1)*MED_CHUNK));let tries=0;
          for(;;){try{await put(base+'/'+c,await getValidToken(),blob,l=>show(doneB+l));break}catch(err){if(++tries>=3)throw err}}
          doneB+=blob.size;show(doneB)}
        const r=await fetch(base+'/done',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await getValidToken()},body:JSON.stringify({type:f.type,size:f.size,name:f.name})});
        const d=await r.json().catch(()=>({}));if(!r.ok||!d.url)throw new Error('done '+r.status);
        it.res={url:location.origin+d.url,type:d.type,name:f.name.slice(0,120),size:f.size};if(it.trimStart!=null||it.ts!=null){it.res.trimStart=it.trimStart??it.ts;it.res.trimEnd=it.trimEnd??it.te}if(it.studioApplied){it.res.studioApplied=true;if(it.studioBg)it.res.studioBg=it.studioBg}const _op=abStudioMediaPath(it._origSrc||'');if(_op)it.res.srcPath=_op;out.push(it.res);
      }
      show(total);
      return kept.concat(out);
    },
    fail(){$('#mprog').hidden=true;say(tr('Upload fehlgeschlagen – bitte erneut versuchen.'),true)},
    cleanup(){const uid=curUser&&curUser.uid;removed.forEach(x=>{const m=String(x.url||'').match(/\/media\/([^/]+)\/([A-Za-z0-9]+)$/);if(m&&m[1]===uid)getValidToken().then(t=>fetch(`/api/media/${m[1]}/${m[2]}`,{method:'DELETE',headers:{Authorization:'Bearer '+t}})).catch(()=>{})})}
  };
}
/* --- r46 seller street/PLZ (private street; Ort/PLZ may be public) --- */
function abPlzNorm(s){
  s=String(s==null?'':s).replace(/\s+/g,' ').trim();
  if(!s)return '';
  const m=s.match(/^(\d{4,5})$/);
  return m?m[1]:s.slice(0,12);
}
function abStreetNorm(s){
  return String(s==null?'':s).replace(/\s+/g,' ').trim().slice(0,80);
}
function abStripStreet(f){
  if(!f||typeof f!=='object')return f;
  ['strasse','street','street_address','streetAddress','line1','hausnr','hausnummer'].forEach(k=>{try{if(k in f)delete f[k]}catch(_){}});
  return f;
}
function abOrtLine(f){
  if(!f)return '';
  const o=typeof abOrtShow==='function'?abOrtShow(f.ort||''):String(f.ort||'').trim();
  const z=abPlzNorm(f.plz||'');
  if(z&&o)return z+' '+o;
  return o||z||'';
}
function abPlzOf(x){
  if(!x)return '';
  const id=x.eid||(x.id&&String(x.id).indexOf('u_')==0?String(x.id).slice(2):'');
  if(id){const e=typeof getE==='function'?getE().find(y=>y.id==id):null;if(e&&e.f&&e.f.plz)return abPlzNorm(e.f.plz)}
  const p=typeof abProdOf==='function'?abProdOf(x):null;
  if(p&&p.eid){const e=typeof getE==='function'?getE().find(y=>y.id==p.eid):null;if(e&&e.f&&e.f.plz)return abPlzNorm(e.f.plz)}
  if(x.plz)return abPlzNorm(x.plz);
  if(x.f&&x.f.plz)return abPlzNorm(x.f.plz);
  return '';
}
function abListingIdOf(x){
  if(!x)return '';
  if(x.eid)return String(x.eid);
  if(x.id&&String(x.id).indexOf('u_')==0)return String(x.id).slice(2);
  const p=typeof abProdOf==='function'?abProdOf(x):null;
  if(p&&p.eid)return String(p.eid);
  return '';
}
function abAddrFieldsHtml(ef){
  ef=ef||{};
  const ort=ef.ort||'',plz=ef.plz||'',st=ef.strasse||'';
  const Lort=typeof tr==='function'?tr('Ort'):'Ort';
  const Lplz=typeof tr==='function'?tr('PLZ'):'PLZ';
  const Lstr=typeof tr==='function'?tr('Straße & Hausnr.'):'Straße & Hausnr.';
  const Lopt=typeof tr==='function'?tr('optional'):'optional';
  const hint=typeof tr==='function'?tr('Die Straße bleibt privat und wird nur für die Lieferzeit (Uber Direct, Test) verwendet. Ort und PLZ können sichtbar sein.'):'Die Straße bleibt privat und wird nur für die Lieferzeit (Uber Direct, Test) verwendet. Ort und PLZ können sichtbar sein.';
  const phPlz=typeof tr==='function'?tr('z. B. 10115'):'z. B. 10115';
  const phSt=typeof tr==='function'?tr('z. B. Musterstraße 1'):'z. B. Musterstraße 1';
  return `<label for="abaddr-ort">${Lort}</label><input id="abaddr-ort" name="ort" type="text" value="${esc(ort)}" autocomplete="address-level2">`+
    `<div class="abaddr"><div class="abaddr-plz"><label for="abaddr-plz">${Lplz} <small>(${Lopt})</small></label><input id="abaddr-plz" name="plz" type="text" inputmode="numeric" maxlength="12" autocomplete="postal-code" placeholder="${esc(phPlz)}" value="${esc(plz)}"></div>`+
    `<div class="abaddr-st"><label for="abaddr-st">${Lstr} <small>(${Lopt})</small></label><input id="abaddr-st" name="strasse" type="text" maxlength="80" autocomplete="street-address" placeholder="${esc(phSt)}" value="${esc(st)}"></div></div>`+
    `<p class="abaddrhint">${esc(hint)}</p>`;
}
async function abPickupFill(editEntry){
  if(!editEntry||!editEntry.id)return;
  const inp=document.querySelector('#gf [name="strasse"]');
  if(!inp)return;
  try{
    const tok=typeof getValidToken==='function'?await getValidToken():'';
    if(!tok)return;
    const r=await fetch('/api/listing/pickup?id='+encodeURIComponent(editEntry.id),{headers:{Authorization:'Bearer '+tok}});
    if(!r.ok)return;
    const d=await r.json().catch(()=>({}));
    if(!d||!d.ok)return;
    if(d.street&&!inp.value)inp.value=d.street;
    const pz=document.querySelector('#gf [name="plz"]');
    if(pz&&d.plz&&!pz.value)pz.value=d.plz;
  }catch(_){}
}
async function abPickupSave(id,rec){
  if(!id)return;
  try{
    const tok=typeof getValidToken==='function'?await getValidToken():'';
    if(!tok)return;
    const body={id:String(id),street:abStreetNorm(rec&&rec.street),plz:abPlzNorm(rec&&rec.plz),ort:String((rec&&rec.ort)||'').replace(/\s+/g,' ').trim()};
    await fetch('/api/listing/pickup',{method:'PUT',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify(body)});
  }catch(_){}
}
function openForm(t,editEntry){
  const T=TYPES[t],ef=(editEntry&&editEntry.f)||{};
  $('#gpanel').innerHTML=`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${T.i} ${editEntry?'Eintrag bearbeiten':T.l}</h2><button class="btn s" id="gb">← Zurück</button></div><form class="fm" id="gf">${T.f.map(([k,l,ty])=>{if(k==='ort'&&(t==='firma'||t==='produkt'))return abAddrFieldsHtml(ef);const val=ef[k]||'';return`<label>${l}</label>`+(ty=='ta'?`<textarea name="${k}" id="ta_${k}">${esc(val)}</textarea>${t=='firma'?`<button type="button" class="btn gem mic" id="micbtn" data-mic="${k}" style="margin-top:6px;font-size:13px">🎤 Sprechen</button><div id="mich" style="font-size:12px;color:#666;margin-top:4px"></div>`:''}`:ty=='kat'?katSel(k,ef,editEntry):ty=='pkat'?pkatSel(k,ef):ty=='zst'?`<select name="${k}"><option value="">keine Angabe</option>${['Neu','Gebraucht'].map(o=>`<option value="${o}" ${val==o?'selected':''}>${o}</option>`).join('')}</select>`:ty=='lz'?`<select name="${k}"><option value="">keine Angabe</option>${[['0','Sofort / Abholung'],['1','1 Werktag'],['2','2 Werktage'],['3','3–5 Werktage'],['7','ca. 1 Woche'],['14','länger']].map(([v,l])=>`<option value="${v}" ${String(val)===v?'selected':''}>${l}</option>`).join('')}</select>`:Array.isArray(ty)?`<select name="${k}">${ty.map(o=>`<option ${val==o?'selected':''}>${o}</option>`).join('')}</select>`:ty=='stars'?`<input type="hidden" name="${k}" value="${esc(val||5)}"><div id="st" class="stars" style="font-size:30px;cursor:pointer">${[1,2,3,4,5].map(i=>`<span data-s="${i}">★</span>`).join('')}</div>`:ty=='img'?`<input type="file" accept="image/*" id="gimg"><div id="gprev">${ef.bild?`<img ${abAttr('src',ef.bild)} alt="${esc(ef.name||ef.titel||'Bild')}" style="max-width:100%;max-height:200px;border-radius:12px;margin-top:8px">`:''}</div>`:`<input name="${k}" type="${ty=='date'?'date':'text'}" value="${esc(val)}" ${k==T.f[0][0]?'required':''}${ty=='contact'?' placeholder="E-Mail oder Telefonnummer" autocomplete="off"':''}>`)}).join('')}${t=='firma'||t=='produkt'||t=='blog'||t=='warnung'||t=='erfahrung'||t=='news'?mediaHtml(t):''}${t=='produkt'?abRabattHtml(ef):''}${t=='produkt'?abShipHtml(ef):''}${t=='produkt'?abPayHtml():''}<br><br><button class="btn gem gembig" type="submit" id="gsub">${editEntry?'Änderungen in Cloud speichern':'In Cloud speichern'}</button></form><p class="demo">${curUser?'Wird unter deinem Konto ('+esc(curUser.email)+') gespeichert.':'Beim Speichern wirst du kurz nach deinem E-Mail-Login gefragt.'}</p>`;
  const F=$('#gf'),get=k=>(F.elements[k]&&F.elements[k].value||'').trim();let img=ef.bild||'';$('#gb').onclick=editEntry?closeGem:openGem;const MBX=(t=='firma'||t=='produkt'||t=='blog'||t=='warnung'||t=='erfahrung'||t=='news')?mediaBox(ef,t):null;if(t=='produkt'){abRabattBind();abShipBind();abPayInit();}if((t==='firma'||t==='produkt')&&editEntry){try{abPickupFill(editEntry)}catch(_){}}
  F.querySelectorAll('[data-ai]').forEach(b=>b.onclick=()=>{const ta=$('#ta_'+b.dataset.ai);if(t==='produkt'||t==='firma'||t==='erfahrung'||t==='warnung'||t==='blog'||t==='news')return;ta.value=aiTidy(ta.value,t,get);toast('Text überarbeitet (Demo)')});
  const mb=$('#micbtn');if(mb){const ta=$('#ta_'+mb.dataset.mic),h=$('#mich');let rec=null,fin='',failed=false,gotRes=false,wd=null;
  const fb=document.createElement('button');fb.type='button';fb.className='btn gem';fb.style.cssText='margin:6px 0 0 6px;font-size:13px';fb.textContent='✨ Formulieren';
  fb.onclick=()=>{if(!ta.value.trim()){ta.focus();hint('Bitte zuerst Text tippen oder diktieren.');return}if(t==='produkt'||t==='firma'||t==='erfahrung'||t==='warnung'||t==='blog'||t==='news')return;ta.value=aiTidy(ta.value,t,get);h.style.color='#666';h.textContent='';toast('Beschreibung formuliert (Demo)')};
  const hint=(m,err)=>{h.style.color=err?'#b91c1c':'#666';h.textContent=m};
  const fallback=m=>{hint((m?m+' ':'')+'👉 Tippe auf das 🎤 in deiner Tastatur und sprich.',true);try{ta.focus()}catch(_){}};
  const ERR={'not-allowed':'Mikrofon blockiert – bitte Berechtigung erlauben (bei Datei-Öffnung oft gesperrt).','service-not-allowed':'Spracherkennung hier nicht erlaubt – öffne die Seite in Chrome.','network':'Spracherkennung braucht Internet.','no-speech':'Nichts gehört – bitte nochmal sprechen.','audio-capture':'Kein Mikrofon gefunden.','aborted':'Spracheingabe abgebrochen.','language-not-supported':'Deutsch wird hier nicht unterstützt.'};
  window.onSpeechDone=txt=>{ta.value=aiTidy(txt,t,get);hint('');toast('Beschreibung aus Sprache formuliert (Demo)')};
  const idle=()=>{clearTimeout(wd);mb.textContent='🎤 Sprechen';mb.classList.remove('rec');mb.disabled=false;rec=null};
  mb.onclick=async()=>{if(rec){try{rec.stop()}catch(_){idle()}return}if(mb.disabled)return;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){fallback('Browser unterstützt das nicht – öffne in Chrome.');return}
  if(window.isSecureContext===false||/^(file|content):/.test(location.protocol)){hint('Hinweis: Als Datei geöffnet – Mikrofon geht evtl. nicht (braucht https). Versuche es…')}
  mb.disabled=true;
  if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(x=>x.stop())}catch(e){mb.disabled=false;fallback(e&&e.name==='NotFoundError'?ERR['audio-capture']:ERR['not-allowed']);return}}
  const r=new SR();rec=r;r.lang=uiLang==='de'?'de-DE':(document.documentElement.lang||uiLoc());r.interimResults=true;r.continuous=false;r.maxAlternatives=1;fin='';failed=false;gotRes=false;const base=ta.value.trim();
  r.onstart=()=>{clearTimeout(wd);hint('🎙 Ich höre zu… sprich jetzt.')};
  r.onresult=e=>{if(rec!==r)return;gotRes=true;let it='';for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];if(x.isFinal)fin+=x[0].transcript+' ';else it+=x[0].transcript}ta.value=((base?base+' ':'')+fin+it).trim();hint('🎙 '+(fin+it))};
  r.onerror=e=>{if(rec!==r)return;failed=true;const m=ERR[e.error]||('Spracheingabe fehlgeschlagen ('+e.error+').');idle();if(e.error==='no-speech'||e.error==='aborted')hint(m,true);else fallback(m)};
  r.onend=()=>{if(rec!==r&&rec!==null)return;const ok=!failed;idle();if(!ok)return;const txt=((base?base+' ':'')+fin).trim();if(fin.trim())onSpeechDone(txt);else if(!gotRes)fallback('Nichts erkannt.')};
  try{r.start();mb.disabled=false;mb.textContent='⏹ Stopp';mb.classList.add('rec');hint('Starte Mikrofon…');wd=setTimeout(()=>{if(rec===r&&!gotRes){try{r.abort()}catch(_){}failed=true;idle();fallback('Spracherkennung startet hier nicht.')}},8000)}catch(err){failed=true;idle();fallback('Spracheingabe nicht möglich.')}}}
  const st=$('#st');if(st){const paint=n=>st.querySelectorAll('span').forEach(s=>s.style.color=+s.dataset.s<=n?'#f59e0b':'#ddd');paint(+(ef.bewertung||5));st.onclick=e=>{const n=e.target.dataset.s;if(n){F.elements.bewertung.value=n;paint(+n)}}}
  const gi=$('#gimg');if(gi)gi.onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),sc=Math.min(1,600/im.width);c.width=im.width*sc;c.height=im.height*sc;c.getContext('2d').drawImage(im,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',.7);$('#gprev').innerHTML=`<img ${abAttr('src',img)} alt="Bild" style="max-width:100%;max-height:200px;border-radius:12px;margin-top:8px">`};im.src=r.result};r.readAsDataURL(f)};
  F.onsubmit=async e=>{
    e.preventDefault();
    const f={};T.f.forEach(([k,,ty])=>{if(ty!='img')f[k]=ty=='pkat'?abCatNorm(get(k)):get(k)});if(img)f.bild=img;if(t==='firma'||t==='produkt'){const plz=abPlzNorm(get('plz'));if(plz)f.plz=plz;else delete f.plz;var abPickupStreet=abStreetNorm(get('strasse'));abStripStreet(f)}else var abPickupStreet='';
    if(t==='produkt'){const rerr=abRabattApply(f);if(rerr){toast(rerr);return}const serr=abShipApply(f);if(serr){toast(serr);return}
      const sub0=$('#gsub');if(sub0)sub0.disabled=true;
      try{const sp=await abSpellCheck(f.name,f.beschreibung);
        if(sp&&sp.changed&&!(abSpellSame(f.name,sp.name)&&abSpellSame(f.beschreibung,sp.beschreibung))){const choice=await abSpellDialog(f.name,f.beschreibung,sp.name,sp.beschreibung);
          if(choice==='back'){if(sub0)sub0.disabled=false;return}
          if(choice==='apply'){f.name=sp.name;f.beschreibung=sp.beschreibung;try{const n=document.querySelector('#gf [name=name]');if(n)n.value=sp.name;const d=document.querySelector('#gf [name=beschreibung],#ta_beschreibung');if(d)d.value=sp.beschreibung}catch(_){}}}
      }catch(_){} finally{/* keep disabled through save */}}
    if(f&&f.ort){try{const o=await abOrtFix(f.ort);if(o)f.ort=o}catch(_){}}
    if(t==='produkt'){try{abAutoCatPrep(f,editEntry&&editEntry.f)}catch(_){}}
    const entryObj=editEntry?{...editEntry,f}:{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t,d:Date.now(),f};
    const sub=$('#gsub');if(sub)sub.disabled=true;
    if(MBX){const needAuth=()=>{if(sub)sub.disabled=false;openAuth('Bitte melde dich kurz an, um deine Fotos/Videos hochzuladen.')};
      if(MBX.pending()&&!(curUser&&await getValidToken())){needAuth();return}
      try{f.media=await MBX.upload()}catch(err){if(String(err&&err.message)==='auth'){needAuth();return}if(sub)sub.disabled=false;MBX.fail();return}
      if(t==='produkt'&&Array.isArray(f.media)&&f.media.length){
        const prevIds=new Set();
        try{(Array.isArray(ef&&ef.media)?ef.media:[]).forEach(x=>{const mm=String(x&&x.url||'').match(/\/media\/[^/]+\/([A-Za-z0-9]{6,64})/);if(mm)prevIds.add(mm[1])})}catch(_){}
        const neu=f.media.filter(m=>{if(m&&(m.studioApplied||abStudioKeepBg(m)))return false;const mm=String(m&&m.url||'').match(/\/media\/[^/]+\/([A-Za-z0-9]{6,64})/);return mm&&!prevIds.has(mm[1])});
        if(neu.length){
          try{
            const cleaned=await abProdCutoutSave(neu,f.name||'',f.beschreibung||'');
            const byOld=new Map(neu.map((m,i)=>[String(m.url),cleaned[i]||m]));
            f.media=f.media.map(m=>byOld.has(String(m.url))?byOld.get(String(m.url)):m);
          }catch(_){}
        }
      }
      if(!f.media.length)delete f.media}
    const ok=await saveEntryToCloud(entryObj,!!editEntry);
    if(sub)sub.disabled=false;
    if(!ok){closeGem();return}
    if((t==='firma'||t==='produkt')&&typeof abPickupStreet==='string'){try{await abPickupSave(entryObj.id,{street:abPickupStreet,plz:f.plz,ort:f.ort})}catch(_){}}
    if(MBX)MBX.cleanup();
    closeGem();
    if(t=='firma')fBr=(f.branche||'Sonstige').trim();
    if(t=='produkt'){tab='Marktplatz';seg='shop';try{localStorage.setItem('ab_seg','shop')}catch(_){};try{abAiCategorizeSaved(entryObj)}catch(_){}}
    mineFilter='';
    toast(editEntry?'Änderungen gespeichert ✓':'In Cloud gespeichert ✓');
    render();
  };
}
$('#gsheet').onclick=e=>{if(e.target.id=='gsheet')closeGem()};
$('#fsheet').onclick=e=>{if(e.target.id=='fsheet')closeFirm()};
let abImpPushed=false;function openImp(push){try{abWlSuppress()}catch(_){}if(push&&location.hash!=='#impressum'){try{history.pushState({abImp:1},'',location.pathname+location.search+'#impressum');abImpPushed=true}catch(_){}}$('#isheet').classList.add('open');abLnavCenter(document.getElementById('ipanel'));const x=$('#ix');if(x)x.focus()}
function closeImp(){$('#isheet').classList.remove('open');abWlAfterLegal();if(abImpPushed&&location.hash==='#impressum'){abImpPushed=false;history.back();return}abImpPushed=false;if(location.hash==='#impressum')history.replaceState(null,'',location.pathname+location.search)}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-imp]');if(a){e.preventDefault();openImp(true)}});
$('#ix').onclick=closeImp;{const x2=$('#ix2');if(x2)x2.onclick=closeImp;const x3=$('#ix3');if(x3)x3.onclick=closeImp}$('#isheet').onclick=e=>{if(e.target.id=='isheet')closeImp()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#isheet').classList.contains('open'))closeImp()});
if(location.hash==='#impressum')openImp();
window.addEventListener('hashchange',()=>{if(location.hash==='#impressum')openImp();else if($('#isheet').classList.contains('open')){abImpPushed=false;$('#isheet').classList.remove('open');abWlAfterLegal()}});window.addEventListener('popstate',()=>{if(location.hash!=='#impressum'&&$('#isheet').classList.contains('open')){abImpPushed=false;$('#isheet').classList.remove('open');abWlAfterLegal()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#fsheet').classList.contains('open'))closeFirm()});
function abLnavCenter(root){try{const n=root&&root.querySelector('.lnav'),a=n&&n.querySelector('[aria-current="page"]');if(!n||!a)return;const nr=n.getBoundingClientRect(),ar=a.getBoundingClientRect();n.scrollLeft+=(ar.left+ar.width/2)-(nr.left+nr.width/2)}catch(_){}}
function openPz(){try{abWlSuppress()}catch(_){}document.documentElement.classList.add('pg-preise');document.title=tr('Preise & Gebühren')+' – about-buy.com';window.scrollTo(0,0);abLnavCenter(document.getElementById('preise'))}
let abPzPushed=false;function closePz(viaBtn){abWlAfterLegal();if(viaBtn&&abPzPushed&&location.hash==='#preise'){abPzPushed=false;history.back();return}abPzPushed=false;document.documentElement.classList.remove('pg-preise');document.title=tr('Shop & Marktplatz')+' – about-buy.com';if(location.hash==='#preise')history.replaceState(null,'',location.pathname+location.search)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-preise],[data-pz-close]');if(!t)return;e.preventDefault();if(t.hasAttribute('data-pz-close'))closePz(true);else if(location.hash!=='#preise'){abPzPushed=true;location.hash='preise'}else openPz()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('pg-preise')&&!document.querySelector('.sheet.open'))closePz(true)});
function abLnavGo(k){const S=$('#isheet'),imp=S.classList.contains('open'),H=document.documentElement,pz=H.classList.contains('pg-preise'),base=location.pathname+location.search;
  if(k==='preise'){if(pz)return;if(imp){const pushed=abImpPushed;abImpPushed=false;S.classList.remove('open');if(location.hash==='#impressum'){history.replaceState(history.state,'',base+'#preise');abPzPushed=pushed;openPz();return}}abPzPushed=true;if(location.hash!=='#preise')location.hash='preise';else openPz();return}
  if(k==='impressum'){if(imp)return;if(pz){const pushed=abPzPushed;abPzPushed=false;H.classList.remove('pg-preise');document.title=tr('Shop & Marktplatz')+' – about-buy.com';if(location.hash==='#preise'){history.replaceState(history.state,'',base+'#impressum');abImpPushed=pushed;openImp(false);return}}openImp(true)}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-lnav]');if(!a)return;e.preventDefault();abLnavGo(a.getAttribute('data-lnav'))});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const hr=a.getAttribute('href')||'';if(!/^\/(agb|widerruf|datenschutz|erstattung)(?:[?#]|$)/.test(hr))return;try{const fromShop=!document.documentElement.classList.contains('pg-preise')&&!$('#isheet').classList.contains('open')&&!document.querySelector('.sheet.open');sessionStorage.setItem('ab_shop_ret',fromShop?'1':'0')}catch(_){}},true);
window.addEventListener('hashchange',()=>{if(location.hash==='#preise')openPz();else if(document.documentElement.classList.contains('pg-preise'))closePz()});
if(location.hash==='#preise')openPz();
/* --- E-MAIL-BENACHRICHTIGUNGEN (gespeicherte Suchen, Gefällt mir, Preissenkung, Anfragen) --- */
let nfProf=null,nfMode=null,nfT=null;
async function nfApi(path,opt){const tok=await getValidToken();if(!tok){const e=new Error('auth');e.status=401;throw e}opt=opt||{};
  const r=await fetch('/api/notify/'+path,{method:opt.method||'GET',headers:Object.assign({Authorization:'Bearer '+tok},opt.body?{'Content-Type':'application/json'}:{}),body:opt.body?JSON.stringify(opt.body):undefined});
  const d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.error||('http '+r.status));e.status=r.status;throw e}return d}
function nfLikes(){return liked.filter(x=>x&&x.eid).map(x=>({eid:String(x.eid),p:+x.p||0,n:String(x.n||'')}))}
function nfSyncSoon(){if(!curUser)return;clearTimeout(nfT);nfT=setTimeout(()=>{nfApi('profile',{method:'POST',body:{lang:uiLang,likes:nfLikes()}}).then(p=>{nfProf=p;nfMode=p.mode}).catch(()=>{})},2500)}
async function nfStatus(){if(nfMode)return nfMode;try{const r=await fetch('/api/notify/status');const d=await r.json();nfMode=d.mode||'off'}catch(_){nfMode='off'}return nfMode}
const NF_NOCAT=['','Alle','News','Händler'];
function nfSsUpd(){const el=$('#nfss');if(!el)return;const q=$('#q').value.trim(),c=$('#cat').value;el.hidden=!(q||!NF_NOCAT.includes(c))}
async function nfSaveSearch(){
  if(!curUser){openAuth('Bitte melde dich an, um Benachrichtigungen zu nutzen.');return}
  const q=$('#q').value.trim().slice(0,100),c0=$('#cat').value,c=NF_NOCAT.includes(c0)?'':c0;
  if(!q&&!c){toast('Bitte gib zuerst einen Suchbegriff ein oder wähle eine Kategorie.');return}
  try{const p=(nfProf&&Array.isArray(nfProf.searches))?nfProf:await nfApi('profile');const L=(p.searches||[]).slice();
    if(L.some(s=>String(s.q||'').toLowerCase()===q.toLowerCase()&&(s.c||'')===c)){toast('Diese Suche ist bereits gespeichert.');return}
    if(L.length>=20){toast('Maximal 20 gespeicherte Suchen.');return}
    L.push({id:Math.random().toString(36).slice(2,12).padEnd(6,'x'),q,c,t:Date.now()});
    nfProf=await nfApi('profile',{method:'POST',body:{searches:L,lang:uiLang,likes:nfLikes()}});nfMode=nfProf.mode;
    toast('Suche gespeichert – du bekommst eine E-Mail bei neuen passenden Anzeigen.')}catch(e){toast('Speichern fehlgeschlagen')}}
function nfSlHtml(){const L=(nfProf&&nfProf.searches)||[];return L.length?L.map(s=>`<div class="nfs"><span>🔎 ${s.q?esc(s.q):'<span>Alle Anzeigen</span>'}${s.c?` · <span>${esc(s.c)}</span>`:''}</span><button type="button" class="btn s" data-nfdel="${esc(s.id)}">Löschen</button></div>`).join(''):'<p class="nfmuted">Noch keine gespeicherten Suchen.</p>'}
function nfBindSl(P){P.querySelectorAll('[data-nfdel]').forEach(b=>b.onclick=async()=>{const L=((nfProf&&nfProf.searches)||[]).filter(s=>s.id!==b.dataset.nfdel);try{nfProf=await nfApi('profile',{method:'POST',body:{searches:L}});const w=$('#nfsl');if(w){w.innerHTML=nfSlHtml();nfBindSl(w)}toast('Einstellungen gespeichert')}catch(_){toast('Speichern fehlgeschlagen')}})}
function nfAdminHtml(p){return`<div class="nfadm" data-noi18n><h3>🛠️ Admin (nur für dich sichtbar)</h3><label style="font-size:14px">Versand-Modus: <select id="nfmode"><option value="off">aus – nichts wird gesendet</option><option value="test">Test – nur an alarja120@gmail.com</option><option value="live">live – an alle Nutzer</option></select></label><div class="row" style="margin-top:8px"><button type="button" class="btn s" id="nfrun">Probelauf (ohne Versand)</button><button type="button" class="btn s" id="nftest">Test-E-Mail an mich</button><button type="button" class="btn s" id="nflog">Versand-Log</button></div><pre id="nfout"></pre></div>`}
function nfBindAdmin(P,p){const sel=$('#nfmode');if(!sel)return;sel.value=p.mode||'off';const out=$('#nfout'),show=o=>{out.textContent=typeof o==='string'?o:JSON.stringify(o,null,1)};
  sel.onchange=async()=>{const v=sel.value;if(v==='live'&&!confirm('Wirklich an ALLE Nutzer E-Mails senden?')){sel.value=nfMode||'off';return}try{const c=await nfApi('admin/cfg',{method:'POST',body:{mode:v}});nfMode=c.mode;show(c)}catch(e){show('Fehler: '+e.message);sel.value=nfMode||'off'}};
  $('#nfrun').onclick=async()=>{show('…');try{show(await nfApi('admin/run',{method:'POST',body:{dry:true}}))}catch(e){show('Fehler: '+e.message)}};
  $('#nftest').onclick=async()=>{show('…');try{show(await nfApi('admin/test',{method:'POST',body:{k:'s',lang:uiLang}}))}catch(e){show('Fehler: '+e.message)}};
  $('#nflog').onclick=async()=>{show('…');try{show(await nfApi('admin/log'))}catch(e){show('Fehler: '+e.message)}}}
async function openNotif(){
  if(!curUser){openAuth('Bitte melde dich an, um Benachrichtigungen zu nutzen.');return}
  $('#asheet').classList.add('open');const P=$('#apanel'),head='<div class="row" style="justify-content:space-between"><h2 style="margin:0">🔔 <span>Benachrichtigungen</span></h2><button class="btn s" id="ax" aria-label="Schließen">✕</button></div>';
  P.innerHTML=head+'<p class="nfmuted">…</p>';$('#ax').onclick=closeAuth;
  let p,inq=[];try{p=await nfApi('profile');inq=await nfApi('inquiries').catch(()=>[])}catch(e){P.innerHTML=head+'<p class="nfmuted">Speichern fehlgeschlagen</p>';$('#ax').onclick=closeAuth;return}
  nfProf=p;nfMode=p.mode;
  const lab={s:'Neue Anzeigen zu meinen gespeicherten Suchen',a:'Artikel aus „Gefällt mir“ wieder verfügbar',p:'Preissenkung bei Artikeln aus „Gefällt mir“',m:'Nachrichten und Anfragen zu meinen Anzeigen'};
  P.innerHTML=head+(p.mode==='off'?'<div class="nfnote">Der E-Mail-Versand wird gerade eingerichtet. Deine Einstellungen werden schon gespeichert.</div>':'')
    +'<h3>Startseite</h3><div class="nftg"><label class="nfrow"><input type="checkbox" id="nfrqshow" '+(abRQShowOn()?'checked':'')+'><span>Zuletzt gesucht anzeigen</span></label></div>'
    +'<h3>E-Mail-Benachrichtigungen</h3><div class="nftg">'+['s','a','p','m'].map(k=>`<label class="nfrow"><input type="checkbox" data-nfk="${k}" ${p.on&&p.on[k]?'checked':''}><span>${lab[k]}</span></label>`).join('')
    +`<label class="nfrow"><input type="checkbox" id="nfnews" ${p.newsletterServices?'checked':''}><span>Per E-Mail über neue Services auf about-buy.com informiert werden</span></label></div>`
    +`<p class="nfmuted">E-Mails gehen an ${esc(p.email)}. Jede E-Mail enthält einen Abmeldelink. Die Info zu neuen Services ist optional und standardmäßig aus. Du kannst das Häkchen jederzeit selbst setzen oder wieder entfernen.</p>`
    +'<h3>Gespeicherte Suchen</h3><div id="nfsl">'+nfSlHtml()+'</div>'
    +`<h3>Anfragen zu meinen Anzeigen (${inq.length})</h3>`+(inq.length?inq.map(q=>`<div class="nfq"><div class="nfqh"><b>${esc(q.n)}</b><small>${esc(new Date(q.t).toLocaleString(uiLoc()))}</small></div><div class="nfqt" data-noi18n>${esc(q.text)}</div><div class="nfqf"><small data-noi18n>${esc(q.fromEmail)}</small><a class="btn s" ${abAttr('href','mailto:'+esc(q.fromEmail)+'?subject='+encodeURIComponent('Re: '+q.n))}>Antworten</a></div></div>`).join(''):'<p class="nfmuted">Noch keine Anfragen.</p>')
    +(p.admin?nfAdminHtml(p):'');
  $('#ax').onclick=closeAuth;nfBindSl(P);if(p.admin)nfBindAdmin(P,p);
  P.querySelectorAll('[data-nfk]').forEach(cb=>cb.onchange=async()=>{const on={};on[cb.dataset.nfk]=cb.checked;try{nfProf=await nfApi('profile',{method:'POST',body:{on}});toast('Einstellungen gespeichert')}catch(_){cb.checked=!cb.checked;toast('Speichern fehlgeschlagen')}});
  const news=$('#nfnews');if(news)news.onchange=async()=>{try{nfProf=await nfApi('profile',{method:'POST',body:{newsletterServices:news.checked}});toast('Einstellungen gespeichert')}catch(_){news.checked=!news.checked;toast('Speichern fehlgeschlagen')}};
  const rq=$('#nfrqshow');if(rq)rq.onchange=()=>{abRQShowSet(rq.checked);try{if(typeof render==='function')render()}catch(_){}try{if(typeof syncUserPrefs==='function')syncUserPrefs()}catch(_){}toast('Einstellungen gespeichert')};
}
function nfProdExtras(id){const P=$('#fpanel'),e=getE().find(x=>x.id==id&&x.t=='produkt');if(!P||!e)return;const f=e.f||{};P.dataset.nfid=id;
  if(f.status&&f.status!=='Verfügbar'){const fa=P.querySelector('.abfacts');if(fa)fa.insertAdjacentHTML('beforeend',`<div><small>Verfügbarkeit</small><b><span>${esc(f.status)}</span></b></div>`)}
  if(isMine(e)||!e.uid)return;
  nfStatus().then(mode=>{if(mode==='off'&&!(nfProf&&nfProf.admin))return;if(!P.isConnected||P.dataset.nfid!==String(id)||P.querySelector('#nfinq'))return;
    P.insertAdjacentHTML('beforeend',`<div class="nfinq" id="nfinq"><button type="button" class="btn" id="nfinqb">✉️ <span>Anfrage an Anbieter senden</span></button><div id="nfinqf" hidden><textarea id="nfinqt" maxlength="2000" placeholder="Deine Nachricht an den Anbieter…"></textarea><button type="button" class="btn p" id="nfinqs">Senden</button></div></div>`);
    $('#nfinqb').onclick=()=>{if(!curUser){openAuth('Bitte melde dich an, um eine Anfrage zu senden.');return}$('#nfinqf').hidden=false;$('#nfinqt').focus()};
    $('#nfinqs').onclick=async()=>{const t=$('#nfinqt').value.trim();if(t.length<2){toast('Bitte gib eine Nachricht ein.');return}const b=$('#nfinqs');b.disabled=true;
      try{await nfApi('inquiry',{method:'POST',body:{eid:String(id),text:t}});$('#nfinq').innerHTML='<p class="nfok">✓ <span>Anfrage gesendet</span></p>'}
      catch(err){b.disabled=false;toast(err.status===429?'Zu viele Anfragen heute – bitte morgen erneut versuchen.':'Senden fehlgeschlagen – bitte später erneut versuchen.')}}})}
function nfHash(){const h=location.hash||'';const clr=()=>history.replaceState(null,'',location.pathname+location.search);
  if(h.indexOf('#anzeige-')===0){const id=decodeURIComponent(h.slice(9));if(getE().some(x=>x.id==id&&x.t=='produkt')){clr();openProd(id)}}
  else if(h==='#benachrichtigungen'){clr();openNotif()}}
(function(){
  const _sl=saveL;saveL=function(){const r=_sl.apply(this,arguments);nfSyncSoon();return r};
  const _lp=loadUserPrefs;loadUserPrefs=async function(){const r=await _lp.apply(this,arguments);nfSyncSoon();return r};
  const _al=applyLang;applyLang=function(){const r=_al.apply(this,arguments);const done=()=>{if(curUser&&uiLang)nfSyncSoon()};if(r&&typeof r.then==='function')return r.then(v=>{done();return v});done();return r};
  const _op=openProd;openProd=function(id){const r=_op.apply(this,arguments);try{nfProdExtras(id)}catch(_){}return r};
  const _se=saveEntryToCloud;saveEntryToCloud=async function(e){const r=await _se.apply(this,arguments);try{if(r&&e&&e.t==='produkt'&&curUser)nfApi('changed',{method:'POST',body:{id:String(e.id)}}).catch(()=>{})}catch(_){}return r};
  const _lc=loadCloudEntries;loadCloudEntries=async function(){const r=await _lc.apply(this,arguments);try{nfHash()}catch(_){}return r};
  const _lb=lbar;lbar=function(){return _lb.apply(this,arguments)};
  const _oa=openAuth;openAuth=function(){const r=_oa.apply(this,arguments);if(curUser){const g=$('#agomine');if(g&&!$('#anotif')){g.insertAdjacentHTML('afterend','<button class="btn" id="anotif" type="button">🔔 <span>Benachrichtigungen</span></button>');$('#anotif').onclick=openNotif}try{abEnsureRecatBtn()}catch(_){}}return r};
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-nf]');if(a){e.preventDefault();openNotif()}});
  window.addEventListener('hashchange',()=>{if((location.hash||'').indexOf('#anzeige-')===0||location.hash==='#benachrichtigungen')nfHash()});
  $('#q').addEventListener('input',nfSsUpd);$('#cat').addEventListener('change',nfSsUpd);$('#nfssb').onclick=nfSaveSearch;nfSsUpd();
})();
if(!cloudEntries.length)cloudLoading=true;
render();
document.getElementById('gemtopbtn').onclick=()=>openGem();
if(curUser)setTimeout(abIpCheck,600);
window.__abInitLangP=applyLang(mailLocale());
if(!curUser){
  if(hasLangChoice())abLangPersist(mailLocale());
  try{abWlLoadShow(false)}catch(_){document.documentElement.classList.remove('wl-gate');abWlRptSchedule(AB_WL_FIRST_MS)}
}else if(hasLangChoice()){abLangPersist(mailLocale());document.documentElement.classList.remove('wl-gate');document.documentElement.classList.add('wl-haslang')}
else (async()=>{
  const to=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
  let acc='';
  try{const tok=await to(getValidToken(),2500);if(tok&&curUser){const p=await to(fetchPrefsObj(curUser.uid,tok),2500);acc=prefsValidLang(p&&!p.__missing?p.lang:'')}}catch(_){}
  if(acc&&!hasLangChoice()&&!abLangKeepLocal()){abLangPersist(acc);try{applyLang(acc);refreshLangLine();renderAuthBar()}catch(_){}}
  if(hasLangChoice())document.documentElement.classList.remove('wl-gate');
  else if(!welcomeShownOnce)abWlLoadShow(true);
})();
(async()=>{
  if(curUser&&await ensureVerifiedSession()){await migrateLocalEntries();await loadUserPrefs()}
  await loadCloudEntries();
})();
;(function(){const _al=applyLang;const done=()=>{try{abDaysRefresh()}catch(e){}};applyLang=function(){const r=_al.apply(this,arguments);if(r&&typeof r.then==='function')return r.then(v=>{done();return v});done();return r};if(window.__abInitLangP&&typeof window.__abInitLangP.then==='function')window.__abInitLangP.then(done)})();
;
/* --- Versandauswahl v3: Käufer sieht nur Ortskuriere --- */
(function(){
  function abVsRegisterI18n(){}
  const PH_SHOPS = [
    {id:'ph1', x:'28%', y:'38%'},
    {id:'ph2', x:'58%', y:'52%'},
    {id:'ph3', x:'42%', y:'72%'}
  ];
  const state = {buyMethod:'', plz:'', shop:null, pickerOpen:false, ud:null, udLoading:true, err:'', dhl:false};

  function T(s){ return (typeof tr==='function') ? tr(s) : s; }
  function Tf(s,a,b){ let out=T(s); if(a!=null) out=out.split('{0}').join(String(a)); if(b!=null) out=out.split('{1}').join(String(b)); return out; }
  function ev(s){ if(typeof esc==='function') return esc(s); return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function translateHost(host){
    try{
      if(host && typeof trTree==='function' && typeof uiLang==='string' && uiLang!=='de') trTree(host);
    }catch(_){}
  }

  function vanSvg(){
    return `<svg class="abvs-van" viewBox="0 0 72 52" aria-hidden="true" focusable="false">
      <rect x="3" y="15" width="42" height="22" rx="3.5" fill="#1e3a8a"/>
      <path d="M45 19h11.5l9 11v7H45z" fill="#1e40af"/>
      <path d="M47.5 21h8.2l6 9H47.5z" fill="#dbeafe"/>
      <rect x="8" y="19" width="14" height="9" rx="1.5" fill="#93c5fd"/>
      <circle cx="18" cy="40" r="6.2" fill="#0f172a"/>
      <circle cx="18" cy="40" r="2.8" fill="#e2e8f0"/>
      <circle cx="54" cy="40" r="6.2" fill="#0f172a"/>
      <circle cx="54" cy="40" r="2.8" fill="#e2e8f0"/>
      <circle cx="24" cy="25" r="7" fill="#2563eb" stroke="#fff" stroke-width="2.2"/>
    </svg>`;
  }
  function boltSvg(){
    return `<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <rect x="6" y="10" width="52" height="28" rx="8" fill="#eef2ff"/>
      <path d="M34 12 L22 27 h10 L26 38 L42 22 h-10 L38 12 z" fill="#4f46e5"/>
    </svg>`;
  }
  function boxSvg(){
    return `<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <path d="M12 18 L32 10 L52 18 L32 26 Z" fill="#cbd5e1"/>
      <path d="M12 18 L12 32 L32 40 L32 26 Z" fill="#94a3b8"/>
      <path d="M52 18 L52 32 L32 40 L32 26 Z" fill="#64748b"/>
      <rect x="30" y="16" width="4" height="22" fill="#e2e8f0"/>
    </svg>`;
  }
  function parcelSvg(){
    return `<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <rect x="14" y="14" width="36" height="26" rx="3" fill="#dbeafe" stroke="#1e3a8a" stroke-width="2"/>
      <path d="M14 20 H50" stroke="#1e3a8a" stroke-width="2"/>
      <path d="M32 14 V40" stroke="#1e3a8a" stroke-width="2"/>
    </svg>`;
  }
  function bikeSvg(){
    return `<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <circle cx="16" cy="34" r="8" fill="none" stroke="#1e3a8a" stroke-width="2.2"/>
      <circle cx="48" cy="34" r="8" fill="none" stroke="#1e3a8a" stroke-width="2.2"/>
      <path d="M16 34 L28 20 H42 L48 34 M28 20 L24 34 M36 14 H44" fill="none" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <rect x="38" y="16" width="10" height="8" rx="1.5" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1.5"/>
    </svg>`;
  }
  function moreSvg(){
    return `<svg viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <circle cx="20" cy="24" r="8" fill="none" stroke="#1e3a8a" stroke-width="2.2"/>
      <circle cx="36" cy="24" r="8" fill="none" stroke="#1e3a8a" stroke-width="2.2"/>
      <circle cx="48" cy="24" r="3.2" fill="#1e3a8a"/>
      <circle cx="55" cy="24" r="2.2" fill="#93c5fd"/>
    </svg>`;
  }

  function udLabel(st){
    if(!st || st.ok !== true){
      return {badge:'in Vorbereitung', tone:'wait', detail:'Same-Day per Uber Direct ist in Vorbereitung. Status gerade nicht prüfbar.'};
    }
    if(st.liveEnabled){
      return {badge:'verfügbar', tone:'ok', detail:'Same-Day per Uber Direct.'};
    }
    const detail = st.configured
      ? 'Same-Day per Uber Direct ist in Vorbereitung (Testmodus, für Käufer noch nicht live).'
      : 'Same-Day per Uber Direct ist in Vorbereitung.';
    return {badge:'in Vorbereitung', tone:'wait', detail:detail};
  }

  let udPromise = null;
  function loadUd(){
    if(udPromise) return udPromise;
    udPromise = fetch('/api/delivery/uber/status', {method:'GET', credentials:'same-origin'})
      .then(function(r){ return r.ok ? r.json() : Promise.reject(); })
      .then(function(d){ state.ud = d; state.udLoading = false; return d; })
      .catch(function(){ state.ud = {ok:false}; state.udLoading = false; return state.ud; });
    return udPromise;
  }

  function shopById(id){
    for(let i=0;i<PH_SHOPS.length;i++) if(PH_SHOPS[i].id===id) return PH_SHOPS[i];
    return null;
  }
  function shopName(s){ return Tf('PaketShop (Platzhalter) {0}', s && s.id ? String(PH_SHOPS.indexOf(s)+1 || s.id.replace('ph','')) : ''); }
  function shopNameById(id){
    const s=shopById(id);
    if(!s) return id||'';
    const n=PH_SHOPS.indexOf(s)+1;
    return Tf('PaketShop (Platzhalter) {0}', n);
  }

  function optHtml(id, name, sub, badge, badgeTone, kind, icon, selected){
    const cls = 'abvs-opt' + (kind==='off'?' is-off':'') + (kind==='wait'?' is-wait':'');
    const disabled = kind==='off' || kind==='wait';
    return '<button type="button" class="'+cls+'" data-abvs="'+id+'" role="listitem" aria-selected="'+(selected?'true':'false')+'" '+(disabled?'aria-disabled="true" ':'')+'data-kind="'+kind+'">' +
      '<span class="abvs-sticker">'+icon+'</span>' +
      '<span class="abvs-body"><span class="abvs-name">'+ev(name)+(badge?(' <span class="abvs-badge '+badgeTone+'">'+ev(badge)+'</span>'):'')+'</span>' +
      '<span class="abvs-sub">'+ev(sub)+'</span></span></button>';
  }

  function pickerHtml(idPrefix){
    const shops = state.plz && /^\d{5}$/.test(state.plz) ? PH_SHOPS : [];
    let map = '';
    let list = '';
    if(shops.length){
      map = '<div class="abvs-map" role="group" aria-label="'+ev('Platzhalter-Karte mit blauen Punkten')+'">'+
        shops.map(function(s){
          const on = state.shop && state.shop.id===s.id;
          const nm = shopNameById(s.id);
          return '<button type="button" class="abvs-dot" data-abvs-shop="'+s.id+'" style="left:'+s.x+';top:'+s.y+'" aria-label="'+ev(nm)+'" aria-pressed="'+(on?'true':'false')+'" title="'+ev(nm)+'"></button>';
        }).join('')+'</div>';
      list = '<ul class="abvs-shops">'+shops.map(function(s){
        const on = state.shop && state.shop.id===s.id;
        const hint = state.plz ? Tf('Keine echte Adresse – nur Vorschau für PLZ {0}.', state.plz) : 'Keine echte Adresse – nur Vorschau.';
        return '<li><button type="button" data-abvs-shop="'+s.id+'" aria-pressed="'+(on?'true':'false')+'"><span>'+ev(shopNameById(s.id))+'</span><small>'+ev(hint)+'</small></button></li>';
      }).join('')+'</ul>';
    }
    return '<div class="abvs-picker" id="'+idPrefix+'-picker">' +
      '<h5>Hermes-PaketShop wählen</h5>' +
      '<p class="abvs-ph">Platzhalter – echte Hermes-PaketShops erscheinen, sobald die Anbindung steht. Die Partnerschaft ist noch nicht live.</p>' +
      '<div class="abvs-search" id="'+idPrefix+'-search">' +
        '<label>Postleitzahl<input class="in" id="'+idPrefix+'-plz" name="plz" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="z. B. 10115" value="'+(state.plz||'')+'"></label>' +
        '<button type="button" class="btn s" id="'+idPrefix+'-find">Suchen</button>' +
      '</div>' +
      (state.err ? '<p class="abvs-err">'+ev(state.err)+'</p>' : '') +
      map + list +
    '</div>';
  }

  function infoHtml(name, sub, price, icon, live){
    return '<div class="abvs-opt is-info" role="listitem">' +
      '<span class="abvs-sticker">'+icon+'</span>' +
      '<span class="abvs-body"><span class="abvs-name">'+ev(name)+(price?(' <span class="abvs-badge off">'+ev(price)+'</span>'):'')+(live?(' <span class="abvs-badge ok">'+ev('Live-Tracking')+'</span>'):'')+'</span>' +
      '<span class="abvs-sub">'+ev(sub)+'</span></span></div>';
  }

  function paintBuyer(host, where){
    if(!host) return;
    const item = (typeof cart!=='undefined' && cart && cart[0]) || (window._abUdList && window._abUdList[0]) || null;
    const quotes = typeof abCalcShipQuotes==='function' ? abCalcShipQuotes(item) : [];
    const byId = {}; quotes.forEach(function(q){ byId[q.id] = q; });
    const items = (typeof cart!=='undefined' && cart && cart.length) ? cart : (item ? [item] : []);
    const av = {dhl:false, hermes:false};
    items.forEach(function(x){ const c = typeof abProdCarriers==='function' ? abProdCarriers(x) : null; if(c && c.dhl) av.dhl = true; if(c && c.hermes) av.hermes = true; });
    const uq = byId.uber || {price:'ab 7,90 €', sub:'Sofortkurier'};
    const fq = byId.fahrwerk || {price:'ab 6,90 €', sub:'Fahrradkurier'};
    const dq = byId.dhl || {price:'5,49 €', sub:'DHL Paket · 1–3 Werktage'};
    const hq = byId.hermes || {price:'4,50 €', sub:'Hermes Paket · 2–4 Werktage'};
    host.innerHTML =
      '<div class="abvs-inner">' +
        '<h4 class="abvs-h">Versandart & Preise</h4>' +
        '<p class="abvs-note">Der Verkäufer versendet mit einer der angezeigten Versandarten.</p>' +
        '<div class="abvs-list" role="list" aria-label="'+ev('Verfügbare Versandarten')+'">' +
          infoHtml('Uber Direct', uq.sub, uq.price, boltSvg(), true) +
          infoHtml('Fahrwerk Kurierkollektiv', fq.sub, fq.price, bikeSvg(), true) +
          (av.dhl ? infoHtml('DHL Paket', dq.sub, dq.price, boxSvg(), false) : '') +
          (av.hermes ? infoHtml('Hermes Paket', hq.sub, hq.price, vanSvg(), false) : '') +
        '</div>' +
      '</div>';
    translateHost(host);
  }

  function paintSeller(host){
    if(!host) return;
    const on = !!(document.getElementById('abship_on') && document.getElementById('abship_on').checked);
    let chosen = 'Tippe auf den Lieferwagen, um einen Hermes-PaketShop (blauer Punkt) als Abgabestelle zu wählen.';
    if(state.shop){
      const nm = shopNameById(state.shop.id);
      chosen = state.plz ? Tf('Gewählt: {0} · Suche PLZ {1} (Platzhalter)', nm, state.plz) : Tf('Gewählt: {0}', nm);
    }
    const picker = (on && state.pickerOpen) ? pickerHtml('abvs-se') : '';
    host.innerHTML =
      '<p class="abvs-note">Uber Direct und Fahrradkurier sind immer verfügbar. DHL und Hermes bietest du pro Produkt zusätzlich an.</p>' +
      '<div class="abvs-list" role="list">' +
        optHtml('uber', 'Uber Direct', 'immer verfügbar', 'Live-Tracking', 'ok', 'wait', boltSvg(), true) +
        optHtml('fahrwerk', 'Fahrradkurier', 'immer verfügbar', 'Live-Tracking', 'ok', 'wait', bikeSvg(), true) +
        optHtml('hermes', 'Hermes', chosen, on ? 'PaketShop-Platzhalter' : '', 'wait', 'on', vanSvg(), on) +
        optHtml('dhl', 'DHL', state.dhl ? 'Paketversand mit Sendungsnummer – für dieses Produkt angeboten.' : 'Tippe, um DHL für dieses Produkt zusätzlich anzubieten.', state.dhl ? 'angeboten' : '', 'ok', 'on', boxSvg(), !!state.dhl) +
      '</div>' + picker;
    translateHost(host);
    bindSeller(host);
  }

  function bindPicker(host, afterSearch){
    function doSearch(e){
      if(e) e.preventDefault();
      const inp = host.querySelector('input.in');
      const plz = String((inp && inp.value) || '').replace(/\s+/g,'').trim();
      if(!/^\d{5}$/.test(plz)){
        state.err = 'Bitte eine 5-stellige Postleitzahl eingeben.';
        state.plz = plz;
        afterSearch();
        const again = host.querySelector('input.in');
        if(again) again.focus();
        return;
      }
      state.err = '';
      state.plz = plz;
      state.shop = null;
      state.pickerOpen = true;
      afterSearch();
    }
    const find = host.querySelector('#abvs-se-find, #abvs-find');
    if(find) find.addEventListener('click', doSearch);
    const inp = host.querySelector('input.in');
    if(inp) inp.addEventListener('keydown', function(e){ if(e.key==='Enter') doSearch(e); });
    host.querySelectorAll('[data-abvs-shop]').forEach(function(btn){
      btn.addEventListener('click', function(){
        const id = btn.getAttribute('data-abvs-shop');
        const shop = shopById(id);
        if(!shop) return;
        state.shop = {id:shop.id, name:shopNameById(id), placeholder:true};
        state.pickerOpen = true;
        afterSearch();
      });
    });
  }

  function bindSeller(host){
    const hermesBtn = host.querySelector('[data-abvs="hermes"]');
    if(hermesBtn){
      hermesBtn.addEventListener('click', function(e){
        const onEl = document.getElementById('abship_on');
        const onVan = e.target && (e.target.closest && e.target.closest('.abvs-sticker, .abvs-van, svg'));
        if(onVan){
          if(onEl && !onEl.checked){ onEl.checked = true; onEl.dispatchEvent(new Event('change', {bubbles:true})); }
          state.pickerOpen = !state.pickerOpen;
          if(state.pickerOpen) state.err = '';
          paintSeller(host);
          return;
        }
        if(onEl){
          onEl.checked = !onEl.checked;
          onEl.dispatchEvent(new Event('change', {bubbles:true}));
          if(!onEl.checked) state.pickerOpen = false;
          paintSeller(host);
        }
      });
    }
    const dhlBtn = host.querySelector('[data-abvs="dhl"]');
    if(dhlBtn){
      dhlBtn.addEventListener('click', function(e){
        e.preventDefault();
        state.dhl = !state.dhl;
        paintSeller(host);
      });
    }
    bindPicker(host, function(){ paintSeller(host); });
  }

  function paymentAnchor(form){
    const radio = form.querySelector('input[name=copay]');
    if(radio){
      let n = radio.closest('label') || radio;
      while(n && n.parentElement && n.parentElement !== form) n = n.parentElement;
      if(n && n.previousElementSibling && n.previousElementSibling.tagName==='H4') return n.previousElementSibling;
      return n;
    }
    const hs = form.querySelectorAll('h4');
    return hs.length ? hs[hs.length-1] : null;
  }

  function mountCart(){
    if(typeof tab==='undefined' || tab!=='Korb') return;
    if(typeof cart==='undefined' || !cart.length) return;
    const buy = document.getElementById('buy');
    if(!buy || !buy.parentNode) return;
    let host = document.getElementById('abvs-cart');
    if(!host){
      host = document.createElement('div');
      host.id = 'abvs-cart';
      host.className = 'abvs';
      buy.parentNode.insertBefore(host, buy);
    }
    paintBuyer(host, 'cart');
  }

  function mountCheckout(){
    const form = document.getElementById('coform');
    if(!form) return;
    const pay = paymentAnchor(form);
    let host = document.getElementById('abvs-co');
    if(!host){
      host = document.createElement('div');
      host.id = 'abvs-co';
      host.className = 'abvs';
      if(pay) form.insertBefore(host, pay);
      else form.appendChild(host);
    }
    paintBuyer(host, 'checkout');
  }

  function mountSeller(){
    const box = document.getElementById('abship');
    if(!box) return;
    let host = document.getElementById('abvs-seller');
    if(!host){
      host = document.createElement('div');
      host.id = 'abvs-seller';
      host.className = 'abvs';
      const tog = box.querySelector('.abship-tog');
      if(tog && tog.parentNode) tog.parentNode.insertBefore(host, tog.nextSibling);
      else box.appendChild(host);
    }
    paintSeller(host);
  }

  function paintAll(){
    const cartH = document.getElementById('abvs-cart');
    const co = document.getElementById('abvs-co');
    const se = document.getElementById('abvs-seller');
    if(cartH) paintBuyer(cartH, 'cart');
    if(co) paintBuyer(co, 'checkout');
    if(se) paintSeller(se);
  }

  function hookApply(){
    if(typeof abShipApply==='function' && !abShipApply._abvs3){
      const _apply = abShipApply;
      const wrapped = function(f){
        const err = _apply.apply(this, arguments);
        try{
          if(!err && f && f.versandMit==='hermes' && state.shop){
            f.versandPaketShop = {id:state.shop.id, name:state.shop.name||shopNameById(state.shop.id), plz:state.plz||'', placeholder:true};
          }else if(f){ delete f.versandPaketShop; }
          if(!err && f){ f.shipping = {dhl:!!state.dhl, hermes:(typeof abShipOn==='function' ? abShipOn(f) : f.versandMit==='hermes')}; }
        }catch(_){}
        return err;
      };
      wrapped._abvs3 = true;
      abShipApply = wrapped;
    }
  }

  function hook(){
    abVsRegisterI18n();
    hookApply();
    if(typeof render==='function' && !render._abvs3){
      const _render = render;
      const wrapped = function(){
        const r = _render.apply(this, arguments);
        try{ mountCart(); }catch(_){}
        return r;
      };
      wrapped._abvs3 = true;
      render = wrapped;
    }
    if(typeof openCheckout==='function' && !openCheckout._abvs3){
      const _open = openCheckout;
      const wrapped = async function(){
        const r = await _open.apply(this, arguments);
        try{ mountCheckout(); }catch(_){}
        return r;
      };
      wrapped._abvs3 = true;
      openCheckout = wrapped;
    }
    if(typeof openForm==='function' && !openForm._abvs3){
      const _of = openForm;
      const wrapped = function(t, editEntry){
        try{
          if(t==='produkt'){
            const rec = editEntry && editEntry.f && editEntry.f.versandPaketShop;
            if(rec && rec.id){
              state.shop = {id:rec.id, name:rec.name||shopNameById(rec.id), placeholder:true};
              state.plz = rec.plz || '';
            }else{
              state.shop = null; state.plz=''; state.err='';
            }
            state.pickerOpen = false;
            const sh = editEntry && editEntry.f && editEntry.f.shipping;
            state.dhl = editEntry ? !!(sh && sh.dhl===true) : (typeof abShipDefGet==='function' && abShipDefGet().dhl);
          }
        }catch(_){}
        const r = _of.apply(this, arguments);
        try{
          if(t==='produkt' && !editEntry && typeof abShipDefGet==='function' && abShipDefGet().hermes){
            const onEl = document.getElementById('abship_on');
            if(onEl && !onEl.checked){ onEl.checked = true; onEl.dispatchEvent(new Event('change', {bubbles:true})); }
          }
        }catch(_){}
        try{ if(t==='produkt') mountSeller(); }catch(_){}
        return r;
      };
      wrapped._abvs3 = true;
      openForm = wrapped;
    }
    if(typeof applyLang==='function' && !applyLang._abvs3){
      const _al = applyLang;
      const done = function(){ try{ paintAll(); }catch(_){} };
      const wrapped = function(){
        const r = _al.apply(this, arguments);
        if(r && typeof r.then==='function') return r.then(function(v){ done(); return v; });
        done();
        return r;
      };
      wrapped._abvs3 = true;
      applyLang = wrapped;
      if(window.__abInitLangP && typeof window.__abInitLangP.then==='function') window.__abInitLangP.then(done);
    }
    loadUd().then(function(){ paintAll(); });
    try{ mountCart(); }catch(_){}
    try{ mountCheckout(); }catch(_){}
    try{ mountSeller(); }catch(_){}
  }

  hook();
  window.abVsPreview = {state:state, render:paintAll, mountCart:mountCart, mountCheckout:mountCheckout, mountSeller:mountSeller, udLabel:udLabel};
})();
/* --- Menü (☰) neben der E-Mail: Blogbeitrag & Produkte; Versandoptionen DHL/Hermes pro Produkt --- */
function abMenuBind(b){
  const btn=b.querySelector('#abmenubtn'),m=b.querySelector('#abmenu');if(!btn||!m)return;
  const close=()=>{m.hidden=true;btn.setAttribute('aria-expanded','false')};
  btn.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const open=m.hidden;m.hidden=!open;btn.setAttribute('aria-expanded',open?'true':'false');if(open){const f=m.querySelector('[role=menuitem]');if(f)try{f.focus({preventScroll:true})}catch(_){}}};
  m.onclick=ev=>{const it=ev.target.closest('[data-abmenu]');if(!it)return;ev.preventDefault();ev.stopPropagation();close();abMenuGo(it.dataset.abmenu)};
  m.onkeydown=ev=>{if(ev.key==='Escape'){ev.preventDefault();close();btn.focus()}};
  if(!abMenuBind._doc){abMenuBind._doc=true;
    document.addEventListener('click',ev=>{const mm=document.getElementById('abmenu');if(!mm||mm.hidden)return;if(ev.target&&ev.target.closest&&ev.target.closest('#abmenu,#abmenubtn'))return;mm.hidden=true;const bb=document.getElementById('abmenubtn');if(bb)bb.setAttribute('aria-expanded','false')});
    document.addEventListener('keydown',ev=>{if(ev.key!=='Escape')return;const mm=document.getElementById('abmenu');if(mm&&!mm.hidden){mm.hidden=true;const bb=document.getElementById('abmenubtn');if(bb)bb.setAttribute('aria-expanded','false')}})}
}
function abMenuGo(k){
  if(k==='lang'){showWelcome(refreshLangLine);return}
  if(k==='prod'){abOpenProdShip();return}
  if(k==='verk'){abOpenVerkaeufe();return}
  if(k==='shop'){try{closeAuth()}catch(_){}setSeg('shop');tab='Marktplatz';abRub='';render();try{window.scrollTo({top:0,behavior:'smooth'})}catch(_){}return}
  if(k==='blog'){
    try{closeAuth()}catch(_){}
    seg='shop';try{localStorage.setItem('ab_seg','shop')}catch(_){}
    tab='Marktplatz';abRub='blog';render();
    try{const r=document.querySelector('#view .shop-rubrics h3')||document.querySelector('#view .shop-rubrics');if(r)r.scrollIntoView({behavior:'smooth',block:'start'})}catch(_){}
  }
}
/* Standard-Versandoptionen gehören zum Konto (Firestore users/{uid} prefsJson.shipDefaults); localStorage ab_ship_def ist nur Spiegel/Cache */
function abShipDefRaw(){try{const v=JSON.parse(localStorage.getItem('ab_ship_def')||'null');if(v&&typeof v==='object')return v}catch(_){}return null}
function abShipDefGet(){const v=abShipDefRaw();if(v&&!(curUser&&v.uid&&v.uid!==curUser.uid))return{dhl:v.dhl===true,hermes:v.hermes===true};return{dhl:false,hermes:false}}
function abShipDefStore(v,t){try{localStorage.setItem('ab_ship_def',JSON.stringify({dhl:!!(v&&v.dhl),hermes:!!(v&&v.hermes),uid:(curUser&&curUser.uid)||'',t:+t||0}))}catch(_){}}
async function abShipDefSet(v){abShipDefStore(v,Date.now());if(!curUser)return false;try{const tok=await getValidToken();if(!tok)return false;return await writeUserPrefs(curUser.uid,tok)}catch(_){return false}}
function abShipDefForPrefs(){const v=abShipDefRaw();if(!v||!curUser||v.uid!==curUser.uid)return null;return{dhl:v.dhl===true,hermes:v.hermes===true,t:+v.t||0}}
function abShipDefApplyRemote(r){if(!curUser)return false;const loc=abShipDefRaw(),mine=!!(loc&&loc.uid===curUser.uid);if(r&&typeof r==='object'){if(mine&&(+loc.t||0)>(+r.t||0))return true;abShipDefStore({dhl:r.dhl===true,hermes:r.hermes===true},+r.t||0);return false}return mine&&(+loc.t||0)>0}
function abShipCarriersOf(f){f=f||{};const s=(f.shipping&&typeof f.shipping==='object')?f.shipping:{};return{uber:true,fahrwerk:true,dhl:s.dhl===true,hermes:abShipOn(f)}}
function abProdEntryOf(it){try{if(!it)return null;if(it.f&&it.t==='produkt')return it;const id=typeof abListingIdOf==='function'?abListingIdOf(it):String(it.eid||'');if(!id)return null;return getE().find(y=>String(y.id)==String(id)&&y.t=='produkt')||null}catch(_){return null}}
function abProdCarriers(it){const e=abProdEntryOf(it);return abShipCarriersOf(e&&e.f)}
function abShipDefHtml(inProd){const d=abShipDefGet();return `<div class="abshipdef" id="abshipdef"><h3>📦 Versandoptionen</h3><p class="abshipdef-note">Uber Direct und Fahrradkurier sind immer verfügbar. DHL und Hermes bietest du pro Produkt zusätzlich an.</p><ul class="abshipdef-list"><li><span>⚡ Uber Direct</span><span class="abshipdef-fix">✓ immer verfügbar</span></li><li><span>🚲 Fahrradkurier</span><span class="abshipdef-fix">✓ immer verfügbar</span></li><li><label><input type="checkbox" data-abshipdef="dhl"${d.dhl?' checked':''}><span>DHL anbieten</span></label></li><li><label><input type="checkbox" data-abshipdef="hermes"${d.hermes?' checked':''}><span>Hermes anbieten</span></label></li></ul><p class="abshipdef-note">Standard für neue Produkte. Pro Produkt änderst du das unter ☰ → Produkte.</p>${inProd?'':'<button type="button" class="btn" data-abshipdef-prod style="width:100%">📦 Produkte & Versand</button>'}</div>`}
function abShipDefBind(root){if(!root)return;root.querySelectorAll('[data-abshipdef]').forEach(cb=>cb.onchange=async()=>{const d=abShipDefGet();d[cb.dataset.abshipdef]=!!cb.checked;cb.disabled=true;let ok=false;try{ok=await abShipDefSet(d)}catch(_){ok=false}cb.disabled=false;toast(ok?tr('Versandoptionen gespeichert'):tr('Fehler beim Speichern in der Cloud'))});const pb=root.querySelector('[data-abshipdef-prod]');if(pb)pb.onclick=()=>abOpenProdShip()}
function abOpenProdShip(){
  if(!curUser){openAuth(tr('Bitte melde dich an, um deine Produkte zu verwalten.'));return}
  const {P,head}=abSheet('📦 <span>'+esc(tr('Produkte & Versand'))+'</span>');
  const paint=()=>{
    const mine=getE().filter(e=>e&&e.t==='produkt'&&isMine(e));
    const rows=mine.length?mine.map(e=>{const f=e.f||{},c=abShipCarriersOf(f);return `<li class="abps-row" data-abps="${esc(e.id)}"><div class="abps-nm" data-noi18n>${esc(f.name||'Produkt')}</div><div class="abps-opts"><span class="abps-fix">⚡ Uber Direct ✓</span><span class="abps-fix">🚲 Fahrradkurier ✓</span><label class="abps-tog"><input type="checkbox" data-abps-c="dhl"${c.dhl?' checked':''}><span>DHL</span></label><label class="abps-tog"><input type="checkbox" data-abps-c="hermes"${c.hermes?' checked':''}><span>Hermes</span></label><button type="button" class="btn s" data-abps-edit>Bearbeiten</button></div></li>`}).join(''):'<p class="abps-empty">Noch keine eigenen Produkte.</p>';
    P.innerHTML=head+abShipDefHtml(true)+'<h3 class="abps-h">Versand pro Produkt</h3><p class="abshipdef-note">Der Verkäufer versendet mit einer der angezeigten Versandarten.</p><ul class="abps-list">'+rows+'</ul>';
    $('#ax').onclick=closeAuth;abShipDefBind(P);
    P.querySelectorAll('.abps-row').forEach(row=>{const id=row.dataset.abps;row.querySelectorAll('[data-abps-c]').forEach(cb=>cb.onchange=()=>abProdShipToggle(id,cb.dataset.abpsC,cb.checked,cb,paint));const ed=row.querySelector('[data-abps-edit]');if(ed)ed.onclick=()=>abProdShipEdit(id,false)});
  };
  paint();
}
async function abProdShipToggle(id,k,on,cb,repaint){
  const e=getE().find(x=>String(x.id)==String(id)&&x.t==='produkt');if(!e){if(repaint)repaint();return}
  const f=Object.assign({},e.f||{}),c=abShipCarriersOf(f);
  if(k==='hermes'){
    if(on){const z=String(f.versandZahlt||'');const ok=z==='verkaeufer'||z==='seller'||((z==='kaeufer'||z==='buyer')&&abShipParse(f.versandPreis)!=null);if(!ok){toast(tr('Bitte lege die Hermes-Versandkosten im Produkt fest.'));abProdShipEdit(id,true);return}f.versandMit='hermes'}
    else delete f.versandMit;
  }
  if(k==='dhl')c.dhl=!!on;
  f.shipping={dhl:!!c.dhl,hermes:abShipOn(f)};
  if(cb)cb.disabled=true;
  let ok=false;try{ok=await saveEntryToCloud(Object.assign({},e,{f}),true)}catch(_){ok=false}
  if(ok){toast(tr('Versandoptionen gespeichert'));try{render()}catch(_){}}
  if(repaint)repaint();
}
function abProdShipEdit(id,hermesOn){
  const e=getE().find(x=>String(x.id)==String(id)&&x.t==='produkt');if(!e)return;
  try{closeAuth()}catch(_){}
  $('#gsheet').classList.add('open');openForm('produkt',e);
  if(hermesOn){const on=document.getElementById('abship_on');if(on&&!on.checked){on.checked=true;on.dispatchEvent(new Event('change',{bubbles:true}))}try{if(window.abVsPreview)window.abVsPreview.mountSeller()}catch(_){}}
  try{const bx=document.getElementById('abship');if(bx)bx.scrollIntoView({block:'center'})}catch(_){}
}
/* --- Konto-Menü: Verkäufer-/Kunden-Ansicht (Konto: prefsJson.acctView; localStorage ab_acct_view = Cache) --- */
function abAcctViewRaw(){try{const v=JSON.parse(localStorage.getItem('ab_acct_view')||'null');if(v&&typeof v==='object'&&(v.v==='seller'||v.v==='kunde'))return v}catch(_){}return null}
function abAcctViewGet(){const r=abAcctViewRaw();if(r&&curUser&&r.uid===curUser.uid)return r.v;try{return getE().some(e=>e&&e.t==='produkt'&&isMine(e))?'seller':'kunde'}catch(_){return 'seller'}}
function abAcctViewStore(v,t){try{localStorage.setItem('ab_acct_view',JSON.stringify({v:v==='kunde'?'kunde':'seller',uid:(curUser&&curUser.uid)||'',t:+t||0}))}catch(_){}try{abTabsSync()}catch(_){}}
function abAcctViewForPrefs(){const r=abAcctViewRaw();if(!r||!curUser||r.uid!==curUser.uid)return null;return{v:r.v,t:+r.t||0}}
function abAcctViewApplyRemote(x){if(!curUser)return false;const loc=abAcctViewRaw(),mine=!!(loc&&loc.uid===curUser.uid);if(x&&typeof x==='object'&&(x.v==='seller'||x.v==='kunde')){if(mine&&(+loc.t||0)>(+x.t||0))return true;abAcctViewStore(x.v,+x.t||0);return false}return mine&&(+loc.t||0)>0}
function abAcctViewHtml(){return `<div class="abviewtog" role="radiogroup" aria-label="Ansicht wechseln"><button type="button" role="radio" data-abview="seller" title="Verkäufer-Ansicht">Verkäufer</button><button type="button" role="radio" data-abview="kunde" title="Kunden-Ansicht">Kunde</button></div>`}
function abAcctKundeHtml(){return `<div class="abacc-grp" data-abgrp="kunde" role="group" aria-label="Kunden-Ansicht"><div class="row"><button class="btn" id="abk-orders" type="button" style="width:100%">📦 Meine Bestellungen</button></div><div class="row" style="margin-top:10px"><button class="btn" id="abk-track" type="button" style="width:100%">📍 Sendungsverfolgung</button></div><div class="row" style="margin-top:10px"><button class="btn" id="abk-merk" type="button" style="width:100%">⭐ Merkliste</button></div><div class="row" style="margin-top:10px"><button class="btn" id="abk-addr" type="button" style="width:100%">🏠 Adressen</button></div><div class="row" style="margin-top:10px"><button class="btn" id="abk-ret" type="button" style="width:100%">↩️ Rücksendungen & Widerruf</button></div><div class="row" style="margin-top:10px"><button class="btn" id="abk-rev" type="button" style="width:100%">⭐ Bewertungen</button></div></div>`}
function abAcctViewPaint(p){if(!p)return;const v=abAcctViewGet();p.querySelectorAll('[data-abview]').forEach(b=>{const on=b.dataset.abview===v;b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false')});p.querySelectorAll('[data-abgrp]').forEach(g=>{g.hidden=g.dataset.abgrp!==v});p.querySelectorAll('[data-abdup]').forEach(r=>{r.hidden=v==='kunde'})}
function abAcctViewBind(p){
  if(!p)return;
  p.querySelectorAll('[data-abview]').forEach(b=>b.onclick=()=>{abAcctViewStore(b.dataset.abview,Date.now());abAcctViewPaint(p);try{syncUserPrefs()}catch(_){}});
  const on=(id,fn)=>{const b=p.querySelector('#'+id);if(b)b.onclick=fn};
  on('abk-orders',()=>openOrders('bought'));
  on('abk-track',()=>abOpenBuyerTrack());
  on('abk-merk',()=>{closeAuth();showMerk();try{window.scrollTo({top:0,behavior:'smooth'})}catch(_){}});
  on('abk-addr',()=>openAddrManage());
  on('abk-ret',()=>abOpenReturns());
  on('abk-rev',()=>abOpenMyReviews());
  abAcctViewPaint(p);
}
async function abBoughtOrders(S){S.P.innerHTML=S.head+'<p class="abord-load">Lade Bestellungen…</p>';$('#ax').onclick=closeAuth;try{const d=await coApi('orders');return (d&&d.bought)||[]}catch(e){S.P.innerHTML=S.head+'<p>'+esc(e&&e.status===401?'Bitte melde dich an, um deine Bestellungen zu sehen.':'Bestellungen konnten nicht geladen werden.')+'</p>';$('#ax').onclick=closeAuth;return null}}
async function abOpenBuyerTrack(){
  if(!curUser){openAuth('Bitte melde dich an, um deine Bestellungen zu sehen.');return}
  const S=abSheet('📍 <span>'+esc(tr('Sendungsverfolgung'))+'</span>');
  const list=await abBoughtOrders(S);if(!list)return;
  const cards=list.length?list.map(o=>{const items=(o.items||[]).map(i=>`${esc(i.q)} × ${esc(i.n)}`).join('<br>');const tid=o.tracking&&o.tracking.id;const t=tid?`<p><a class="abord-tlink" href="${esc(coTrackUrl(tid))}" target="_blank" rel="noopener">Sendung verfolgen</a> · ${esc(tid)}</p>`:'<p class="abord-hint">Noch keine Sendungsnummer vom Verkäufer.</p>';return `<div class="abord-card"><h4>${esc(o.id)}</h4><div>${items}</div><div><small>${esc(tr(o.statusText||o.status||''))}</small></div>${t}</div>`}).join(''):'<p>Noch keine Bestellungen.</p>';
  S.P.innerHTML=S.head+'<p class="abshipdef-note">Live-Tracking gibt es nur bei Uber Direct und Fahrradkurier. Bei DHL und Hermes verfolgst du die Sendung mit der Sendungsnummer.</p>'+cards;$('#ax').onclick=closeAuth;
}
function abOpenReturns(){
  const S=abSheet('↩️ <span>'+esc(tr('Rücksendungen & Widerruf'))+'</span>');
  S.P.innerHTML=S.head+'<p class="abshipdef-note">Für eine Rücksendung oder einen Widerruf wende dich an den Verkäufer. Deine Bestelldaten findest du unter „Meine Bestellungen“.</p><div class="row" style="margin-top:10px"><a class="btn" href="/widerruf" style="width:100%;text-align:center;box-sizing:border-box">📄 Widerrufsbelehrung & Muster-Formular</a></div><div class="row" style="margin-top:10px"><a class="btn" href="/erstattung" style="width:100%;text-align:center;box-sizing:border-box">💶 Erstattung</a></div><div class="row" style="margin-top:10px"><button class="btn" type="button" id="abret-ord" style="width:100%">📦 Meine Bestellungen</button></div>';
  $('#ax').onclick=closeAuth;const b=$('#abret-ord');if(b)b.onclick=()=>openOrders('bought');
}
async function abOpenMyReviews(){
  if(!curUser){openAuth('Bitte melde dich an, um deine Bestellungen zu sehen.');return}
  const S=abSheet('⭐ <span>'+esc(tr('Bewertungen'))+'</span>');
  const list=await abBoughtOrders(S);if(!list)return;
  const seen=new Set(),items=[];list.forEach(o=>(o.items||[]).forEach(i=>{if(i&&i.eid&&!seen.has(String(i.eid))){seen.add(String(i.eid));items.push(i)}}));
  const rows=items.length?'<ul class="abps-list">'+items.map(i=>`<li class="abps-row"><div class="abps-opts"><span class="abps-nm" data-noi18n style="margin:0">${esc(i.n||'Produkt')}</span><button type="button" class="btn s" data-abrv="${esc(i.eid)}">Bewertung schreiben</button></div></li>`).join('')+'</ul>':'<p class="abps-empty">Noch keine gekauften Artikel zum Bewerten.</p>';
  S.P.innerHTML=S.head+'<p class="abshipdef-note">Bewerte Artikel, die du gekauft hast.</p>'+rows;$('#ax').onclick=closeAuth;
  S.P.querySelectorAll('[data-abrv]').forEach(b=>b.onclick=()=>{const eid=b.dataset.abrv;closeAuth();try{abOpenReviewsFor({eid})}catch(_){}});
}
function abShopList(){try{return userProds().concat(products).sort(abPC)}catch(_){try{return userProds().concat(products)}catch(__){return[]}}}
function abShopCount(){return abShopList().length}
function abOpenVerkaeufe(){
  const S=abSheet('🏷️ <span>'+esc(tr('Verkäufe'))+'</span>'),L=abShopList();
  S.P.innerHTML=S.head+(L.length?'<ul class="abvk-list">'+L.map(p=>`<li class="abvk-row"${p.eid?` data-abvk="${esc(p.eid)}" role="button" tabindex="0"`:''}><span class="abvk-th">${p.img?`<img ${abCutSrcAttr(p.img)} alt="${esc(p.n||'Produktbild')}" loading="lazy">`:esc(p.e||'🛍️')}</span><span class="abvk-tx"><b data-noi18n>${esc(p.n||'Produkt')}</b><small data-noi18n>${esc(p.s||'')}</small></span><span class="abvk-pr">${abPriceHtml(p)}</span></li>`).join('')+'</ul>':'<p class="abps-empty">Noch keine Artikel vorhanden.</p>');
  $('#ax').onclick=closeAuth;
  S.P.querySelectorAll('[data-abvk]').forEach(r=>{const go=()=>{const id=r.dataset.abvk;closeAuth();openProd(id)};r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
}
/* --- Ein Menü (☰) für angemeldete Nutzer: Blogbeitrag, Produkte, Sprache + bisheriges Konto-Menü --- */
function abMenuNavHtml(){const langName=esc((MAIL_LANGS.find(l=>l[0]===mailLocale())||[,'Deutsch'])[1]);return `<nav class="abm-nav" aria-label="Menü"><button type="button" class="abm-item" data-abmenu="shop">🛍️ Shoppen (${abShopCount()})</button><button type="button" class="abm-item" data-abmenu="verk">🏷️ Verkäufe</button><button type="button" class="abm-item" data-abmenu="prod">📦 Produkte</button><button type="button" class="abm-item abm-lang" data-abmenu="lang" title="Sprache ändern">🌐 ${langName}</button></nav><div class="abacc-grp-h abm-acct-h" id="abgrp-konto">👤 Mein Konto</div>`}
function abMenuPanelBind(p){
  if(!p)return;
  p.querySelectorAll('.abm-nav [data-abmenu]').forEach(b=>b.onclick=ev=>{ev.preventDefault();const k=b.dataset.abmenu;if(k!=='prod'&&k!=='verk')try{closeAuth()}catch(_){}abMenuGo(k)});
  const mb=document.getElementById('abmenubtn');if(mb){mb.setAttribute('aria-expanded','true');const sh=document.getElementById('asheet');if(sh&&!sh._abmo){sh._abmo=new MutationObserver(()=>{const x=document.getElementById('abmenubtn');if(x)x.setAttribute('aria-expanded',sh.classList.contains('open')?'true':'false')});sh._abmo.observe(sh,{attributes:true,attributeFilter:['class']})}}
}