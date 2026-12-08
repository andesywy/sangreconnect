/* SangreConnect - mejoras visuales. Se carga después de app.js y no cambia su lógica:
   solo agrega la portada, los bloques de confianza y el selector de tipo de sangre en gotas. */
(function(){
 var v=document.getElementById('v');if(!v)return;
 var DROP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c3.2 4.1 6 7.3 6 11a6 6 0 0 1-12 0c0-3.7 2.8-6.9 6-11z"/></svg>';
 function ic(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
 var PIN=ic('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>');
 var TRUST=[
  [ic('<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>'),'El hospital confirma','Cada solicitud la revisa un hospital antes de avisar a nadie.'],
  [ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),'Tus datos están protegidos','Tu nombre y tu teléfono solo se comparten si aceptas ayudar.'],
  [ic('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6.1M18 14.8c2 .7 3.5 2.5 3.5 5.2"/>'),'Solo donantes compatibles','Avisamos a quien puede donar según el tipo de sangre y la zona.']
 ];
 function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}

 function inicio(){
  if(v.getAttribute('data-tab')!=='inicio'||v.querySelector('.banner'))return;
  var urg=v.querySelector(':scope>.urgcard'),rol=v.querySelector(':scope>.rolecard'),ph=v.querySelector(':scope>.ph'),st=v.querySelector(':scope>.st'),h2=v.querySelector(':scope>h2');
  if(!urg||!rol||!ph||!st||!h2||typeof S==='undefined'||!S.donors)return;
  /* portada */
  var banner=el('section','banner'),tx=el('div','bt','<span class="eyebrow">'+PIN+'Cancún · Benito Juárez</span><h1>Una gota puede <em>cambiarlo todo</em></h1><p>SangreConnect conecta a pacientes con donantes voluntarios compatibles y cercanos. Rápido, claro y con el hospital confirmando cada solicitud.</p>');
  banner.appendChild(tx);banner.appendChild(ph);
  var acc=el('div','acciones');
  v.insertBefore(banner,urg);v.insertBefore(acc,urg);acc.appendChild(urg);acc.appendChild(rol);
  /* donantes disponibles */
  var D=S.donors,cnt=function(k,val){return D.filter(function(d){return d[k]===val}).length};
  var g=TS.map(function(t){var n=cnt('sangre',t);return '<div class="gota'+(n?' hay':'')+'"><div class="gd">'+DROP+'<b>'+t+'</b></div><small>'+n+(n===1?' donante':' donantes')+'</small></div>'}).join('');
  var zs=(typeof Z!=='undefined'?Z:[]).map(function(z){var n=cnt('zona',z);return '<span class="z'+(n?' hay':'')+'">'+z+' <b>'+n+'</b></span>'}).join('');
  var disp=el('section','disp','<h2>Donantes disponibles ahora</h2><p class="mute">Según los registros actuales en Benito Juárez. No mostramos datos personales.</p><div class="gotas">'+g+'</div><h3>Por zona</h3><div class="zs">'+zs+'</div>');
  st.after(disp);
  /* confianza */
  var tr=el('section','trust',TRUST.map(function(t){return '<div class="tr"><span class="tic">'+t[0]+'</span><b>'+t[1]+'</b><p>'+t[2]+'</p></div>'}).join(''));
  disp.after(tr);
  /* quiénes somos junto a cómo funciona */
  var card=h2.nextElementSibling;if(card&&card.classList.contains('card')){var q=el('div','quien');h2.before(q);q.appendChild(h2);q.appendChild(card)}
 }

 function marcar(sel){
  var box=sel.nextElementSibling;if(!box||!box.classList.contains('tipos'))return;
  [].forEach.call(box.children,function(b){var on=b.dataset.v===sel.value;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
 }
 function tipos(){
  [].forEach.call(v.querySelectorAll('select#sangre'),function(sel){
   if(sel.classList.contains('vh'))return;
   sel.classList.add('vh');
   var box=el('div','tipos');box.setAttribute('role','group');box.setAttribute('aria-label','Tipo de sangre');
   [].forEach.call(sel.options,function(o){
    if(!o.value)return;
    var b=el('button',o.value==='?'?'tipo nose':'tipo',o.value==='?'?'No sé el tipo':DROP+'<span>'+o.value+'</span>');
    b.type='button';b.dataset.v=o.value;box.appendChild(b);
   });
   sel.after(box);marcar(sel);
  });
 }
 function run(){inicio();tipos()}

 document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button.tipo');if(!b)return;
  var sel=b.parentNode.previousElementSibling;if(!sel)return;
  sel.value=b.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}));marcar(sel);
  if(typeof se==='function')se('sangre','');
 });
 document.addEventListener('change',function(e){if(e.target&&e.target.id==='sangre')marcar(e.target)});
 new MutationObserver(run).observe(v,{childList:true});
 run();
})();
