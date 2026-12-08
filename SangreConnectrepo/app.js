/* SangreConnect - lógica de la interfaz (se comunica con los PHP) */
var Z=[];
var H=[];
var TS=['A+','A-','B+','B-','AB+','AB-','O+','O-'];
var HORAS=['Mañana (8 am a 12 pm)','Tarde (12 a 4 pm)','Noche (4 a 8 pm)'];
var COMP={'A+':['A+','A-','O+','O-'],'A-':['A-','O-'],'B+':['B+','B-','O+','O-'],'B-':['B-','O-'],'AB+':TS,'AB-':['A-','B-','AB-','O-'],'O+':['O+','O-'],'O-':['O-']};
var S={tab:'inicio',me:localStorage.getItem('sc_me')||null,tok:localStorage.getItem('sc_tok')||null,sent:null,rev:false,edit:null,draft:null,aed:null,adel:null,how:'need',step:0,tipoIA:'',admin:false,fil:'',chat:[{de:'ia',t:'Hola, soy el asistente de SangreConnect. Puedo explicarte qué tipos de sangre son compatibles, qué se necesita para donar y cómo usar la app.'}],donors:[],reqs:[],cargado:false,err:''};

/* ---------- Comunicación con PHP ---------- */
function api(url,datos){
 var op={credentials:'same-origin'};
 if(datos){op.method='POST';op.headers={'Content-Type':'application/json'};op.body=JSON.stringify(datos)}
 return fetch(url,op).then(function(r){return r.json()}).catch(function(){return {error:'No hay conexión con el servidor. Revisa que Apache y MySQL estén encendidos en XAMPP.'}});
}
function cargar(){
 var q=S.me&&S.tok?'?me='+encodeURIComponent(S.me)+'&token='+encodeURIComponent(S.tok):'';
 return api('estado.php'+q).then(function(j){
  if(j.error){S.err=j.error;return}
  S.err='';Z=j.zonas;H=j.hospitales;S.donors=j.donors;S.reqs=j.reqs;S.admin=j.admin;S.cargado=true;
  if(S.me&&!S.donors.some(function(d){return d.id===S.me})){S.me=null;S.tok=null;localStorage.removeItem('sc_me');localStorage.removeItem('sc_tok')}
 });
}
function guardarMe(id,tok){S.me=id;S.tok=tok;try{localStorage.setItem('sc_me',id);localStorage.setItem('sc_tok',tok)}catch(e){}}
function olvidarMe(){S.me=null;S.tok=null;try{localStorage.removeItem('sc_me');localStorage.removeItem('sc_tok')}catch(e){}}
function falla(j,pref){
 if(j.campo&&$((pref||'')+j.campo)){se((pref||'')+j.campo,j.error);return}
 S.err=j.error;render();window.scrollTo(0,0);
}
function hecho(){return cargar().then(function(){render();rIA()})}
var $=function(i){return document.getElementById(i)};
function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
function ini(n){var p=n.trim().split(/\s+/);return esc(p[0]+(p[1]?' '+p[1][0]+'.':''))}
function edad(v){var n=new Date(v),h=new Date(),a=h.getFullYear()-n.getFullYear(),m=h.getMonth()-n.getMonth();if(m<0||(m===0&&h.getDate()<n.getDate()))a--;return a}
function opts(a,ph){return '<option value="">'+ph+'</option>'+a.map(function(x){return '<option>'+x+'</option>'}).join('')}
function fld(id,lab,inp){return '<label for="'+id+'">'+lab+'</label>'+inp+'<div class="err" id="e-'+id+'"></div>'}
function se(i,m){var e=$('e-'+i);if(e)e.textContent=m||'';var x=$(i);if(x)x.classList.toggle('bad',!!m)}
function clear(ids){ids.forEach(function(i){se(i,'')})}
function tp(s){return s==='?'?'Tipo por confirmar':s}
var RK={ahora:0,hoy:1,pronto:2},UL={ahora:'Lo antes posible (próximas 6 horas)',hoy:'Hoy',pronto:'En 2 o 3 días'};

var HOW={need:[['Llena la solicitud','Nombre del paciente, tipo de sangre, hospital y tu teléfono. Si no sabes el tipo, elige “No sé”.'],['El hospital la confirma','Revisan la solicitud y, cuando la confirman, avisamos a los donantes compatibles, los más cercanos primero.'],['Habla con quien acepta','Cuando alguien acepta, ves su contacto y pueden ponerse de acuerdo por llamada o WhatsApp.']],give:[['Regístrate','Tu tipo de sangre, tu zona y los días que puedes.'],['Recibe avisos','Te avisamos cuando haya una solicitud compatible contigo.'],['Acepta y ve al hospital','Si puedes ayudar, aceptas y te decimos a qué hospital ir.']]};
function howIn(){
 var L=HOW[S.how],i=S.step,last=i===L.length-1,n=S.how==='need';
 var h='<h2>Cómo funciona</h2><div class="card"><div class="seg"><button class="'+(n?'on':'')+'" data-a="how" data-v="need">Necesito sangre</button><button class="'+(n?'':'on')+'" data-a="how" data-v="give">Quiero donar</button></div><div class="prog"><i style="width:'+Math.round((i+1)/L.length*100)+'%"></i></div>';
 L.forEach(function(x,k){h+='<button class="stp'+(k===i?' on':k<i?' done':'')+'" data-a="step" data-i="'+k+'"><span>'+(k<i?'✓':k+1)+'</span><div>'+x[0]+'<p>'+x[1]+'</p></div></button>'});
 return h+'<button class="sec" id="hnext" data-a="next"'+(last?' hidden':'')+'>Siguiente paso</button><button id="hgo" data-t="'+(n?'pedir':'donar')+'"'+(last?'':' hidden')+'>'+(n?'Hacer una solicitud':'Registrarme como donante')+'</button></div>';
}
function howUpd(){
 var L=HOW[S.how],i=S.step,last=i===L.length-1;
 [].forEach.call(document.querySelectorAll('.stp'),function(e,k){e.className='stp'+(k===i?' on':k<i?' done':'');e.firstChild.textContent=k<i?'✓':k+1});
 document.querySelector('.prog i').style.width=Math.round((i+1)/L.length*100)+'%';
 $('hnext').hidden=last;$('hgo').hidden=!last;
}
function countUp(){
 var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 [].forEach.call(document.querySelectorAll('[data-n]'),function(e){var n=+e.dataset.n;if(!n||calm||!window.requestAnimationFrame)return;var t0=performance.now();(function f(t){var k=Math.min((t-t0)/700,1);e.textContent=Math.round(n*k);if(k<1)requestAnimationFrame(f)})(t0)});
}
function revisar(){
 var d=S.draft,R=function(k,v){return v?'<div class="rv"><span>'+k+'</span><b>'+esc(v)+'</b></div>':''};
 return '<h1>Revisa tus datos</h1><p class="mute">Si algo está mal, corrígelo antes de registrarte.</p><div class="card">'+R('Nombre',d.nombre)+R('Nacimiento',d.nac)+R('Teléfono',d.tel)+R('Tipo de sangre',d.sangre)+R('Zona',d.zona)+R('Días',d.dias.join(', '))+R('Horario',d.hora)+'</div><button data-a="regok">Todo está bien, confirmar</button><button class="sec" data-a="regedit">Corregir mis datos</button>';
}
function fillD(){
 var d=S.draft;if(!d||!$('fd'))return;
 ['nombre','nac','tel','sangre','zona','hora'].forEach(function(k){if(d[k]!=null)$(k).value=d[k]});
 [].forEach.call($('dias').querySelectorAll('input'),function(i){i.checked=(d.dias||[]).indexOf(i.value)>-1});
 $('priv').checked=true;
}
function admEdit(){
 var d=S.donors.filter(function(x){return x.id===S.aed})[0];if(!d)return '';
 var sel=function(a,ph,v){return opts(a,ph).replace('<option>'+v+'</option>','<option selected>'+v+'</option>')};
 return '<form id="fa" class="card" novalidate><b>Editar donante</b>'+
 fld('anombre','Nombre completo','<input id="anombre" value="'+esc(d.nombre)+'">')+
 fld('atel','Teléfono (10 dígitos)','<input id="atel" type="tel" inputmode="numeric" maxlength="10" value="'+esc(d.tel)+'">')+
 fld('asangre','Tipo de sangre','<select id="asangre">'+sel(TS,'Selecciona',d.sangre)+'</select>')+
 fld('azona','Zona','<select id="azona">'+sel(Z,'Selecciona',d.zona)+'</select>')+
 '<fieldset><legend>Días disponibles</legend><div class="d" id="adias">'+['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(function(x){return '<label><input type="checkbox" value="'+x+'"'+((d.dias||[]).indexOf(x)>-1?' checked':'')+'><span>'+x+'</span></label>'}).join('')+'</div></fieldset><div class="err" id="e-adias"></div>'+
 fld('ahorario','Horario','<select id="ahorario">'+sel(HORAS,'Selecciona',d.hora||'')+'</select>')+
 '<button type="submit">Guardar cambios</button><button type="button" class="sec" data-a="acanc">Cancelar</button></form>';
}
function vInicio(){
 var conf=S.reqs.filter(function(r){return r.estado==='confirmada'}).length;
 return '<div class="urgcard"><h1>¿Alguien necesita sangre ahora?</h1><p>Te guiamos paso a paso. Solo te pedimos lo básico.</p><button data-t="pedir">Necesito sangre ahora</button><p class="sm">Si la persona está en peligro, llama al 911 y acude al hospital.</p></div>'+
 '<button class="sec rolecard" data-t="donar" style="margin-top:0"><span class="ic"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="#7a1f40" stroke-width="1.8" stroke-linejoin="round"/></svg></span><span class="tx"><b>Quiero donar</b><small>Regístrate en 1 minuto y salva vidas</small></span><svg class="chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="#b02f5f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
 '<img class="ph" src="img/hero.svg" alt="Un donante, sangre compatible y un hospital conectados" width="640" height="260">'+
 '<div class="st" style="margin-top:16px"><div><b data-n="'+S.donors.length+'">'+S.donors.length+'</b>donantes registrados</div><div><b data-n="'+S.reqs.length+'">'+S.reqs.length+'</b>solicitudes</div><div><b data-n="'+conf+'">'+conf+'</b>confirmadas</div></div>'+
 '<h2>Quiénes somos</h2><div class="card"><p>Somos Drop of Life, el equipo detrás de SangreConnect. Conectamos a pacientes y familiares con donantes voluntarios compatibles y cercanos. Por ahora ayudamos en el municipio de Benito Juárez, en Cancún.</p><p style="margin:0">El hospital confirma cada solicitud antes de avisar a nadie. No sustituimos la atención médica: ayudamos a encontrar donantes.</p></div>'+
 '<div id="how">'+howIn()+'</div>';
}

function vDonar(){
 var me=S.donors.filter(function(d){return d.id===S.me})[0];
 if(S.rev)return revisar();
 if(!me||S.edit){return '<img class="ph" src="img/donar.svg" alt="" width="640" height="150">'+'<h1>'+(S.edit?'Editar mis datos':'Quiero donar')+'</h1><p class="mute">Registra tu tipo de sangre, tu zona y cuándo puedes ayudar.</p><form id="fd" class="card" novalidate><div class="bn" id="bn" hidden>Completa todos los campos</div>'+
 fld('nombre','Nombre completo','<input id="nombre" autocomplete="name">')+
 fld('nac','Fecha de nacimiento','<input id="nac" type="date">')+
 fld('tel','Teléfono (10 dígitos)','<input id="tel" type="tel" inputmode="numeric" maxlength="10">')+
 fld('sangre','Tipo de sangre','<select id="sangre">'+opts(TS,'Selecciona')+'</select>')+
 fld('zona','Zona donde vives','<select id="zona">'+opts(Z,'Selecciona tu zona')+'</select>')+
 '<fieldset><legend>Días disponibles</legend><div class="d" id="dias">'+['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(function(x){return '<label><input type="checkbox" value="'+x+'"><span>'+x+'</span></label>'}).join('')+'</div></fieldset><div class="err" id="e-dias"></div>'+
 fld('hora','Horario','<select id="hora">'+opts(HORAS,'Selecciona un horario')+'</select>')+
 '<label class="chk"><input type="checkbox" id="priv"><span>Acepto el aviso de privacidad: mis datos solo se usan para avisarme de solicitudes compatibles y mi teléfono se comparte únicamente si acepto ayudar.</span></label><div class="err" id="e-priv"></div>'+
 '<button type="submit">Revisar mis datos</button>'+(S.edit?'<button type="button" class="sec" data-a="canced">Cancelar</button>':'')+'</form>';}
 var av=[];S.reqs.forEach(function(r){r.avisos.forEach(function(a){if(a.d===me.id)av.push([r,a])})});
 var h='<div class="card okb"><div class="tick" aria-hidden="true">✓</div><b>Registro exitoso</b><p class="mute">Hola, '+ini(me.nombre)+'. Eres donante '+me.sangre+' en la zona '+esc(me.zona)+'. Te avisaremos cuando haya una solicitud compatible.</p><button class="sec" data-a="editme">Editar mis datos</button><button class="sec" data-a="otra">Registrar a otra persona</button></div><h2>Mis avisos</h2>';
 if(!av.length)h+='<p class="mute">Todavía no tienes avisos. Cuando el hospital confirme una solicitud compatible contigo, aparecerá aquí.</p>';
 av.forEach(function(x){var r=x[0],a=x[1];
  h+='<div class="card"><div class="hd"><b>Se necesita sangre '+r.sangre+'</b>'+(a.resp==='si'?'<span class="tag ok">Aceptaste</span>':a.resp==='no'?'<span class="tag">No puedes acudir</span>':'<span class="tag">Nuevo</span>')+'</div><p class="mute">'+esc(r.hospital)+' · zona '+esc(r.zona)+'<br>Se necesita: '+esc(r.fecha)+'</p>'+
  (a.resp?'':'<div class="row"><button data-a="si" data-r="'+r.id+'">Acepto ayudar</button><button class="sec" data-a="no" data-r="'+r.id+'">No puedo acudir</button></div>')+
  (a.resp==='si'?'<p class="mute">Gracias. Preséntate en el hospital y menciona la solicitud de '+esc(r.paciente)+'.</p>':'')+'</div>'});
 return '<h1>Quiero donar</h1>'+h;
}

function vPedir(){
 var h='';
 if(S.sent){
  var sr=S.reqs.filter(function(r){return r.id===S.sent})[0];
  h+='<div class="card okb"><div class="tick" aria-hidden="true">✓</div><b>Solicitud enviada</b><p class="mute">Ya quedó registrada para '+esc(sr.paciente)+'. El hospital la revisa y la confirma. Cuando lo haga, avisamos a los donantes compatibles y aquí verás quién acepta.</p><p class="mute">Mientras tanto, avisa al personal del hospital que ya hiciste la solicitud en SangreConnect.</p><a class="lnk" href="tel:911">Llamar al 911</a><button class="sec" data-a="nueva">Hacer otra solicitud</button></div>';
 }else{
  h+='<img class="ph" src="img/pedir.svg" alt="" width="640" height="150"><h1>Necesito sangre</h1><p class="mute">Solo lo básico. El hospital confirma la solicitud y SangreConnect avisa a los donantes compatibles.</p><div class="sos"><b>¿Hay peligro ahora mismo?</b> Llama al 911 y acude al hospital. SangreConnect ayuda a encontrar donantes, no sustituye la atención médica.</div><form id="fp" class="card" novalidate><div class="bn" id="bn" hidden>Completa los campos marcados</div>'+
  fld('paciente','Nombre del paciente','<input id="paciente" autocomplete="off">')+
  fld('sangre','Tipo de sangre','<select id="sangre">'+opts(TS,'Selecciona')+'<option value="?">No sé el tipo</option></select>')+'<div class="ai" id="aihint" hidden></div>'+
  fld('hosp','Hospital','<select id="hosp">'+opts(H.map(function(x){return x[0]}),'Selecciona el hospital')+'</select>')+
  '<fieldset><legend>¿Para cuándo lo necesitan?</legend><div class="d" id="urg">'+[['ahora','Lo antes posible (próximas 6 horas)'],['hoy','Hoy'],['pronto','En 2 o 3 días']].map(function(x,i){return '<label><input type="radio" name="urg" value="'+x[0]+'"'+(i===0?' checked':'')+'><span>'+x[1]+'</span></label>'}).join('')+'</div></fieldset>'+
  fld('tel','Tu teléfono de contacto (10 dígitos)','<input id="tel" type="tel" inputmode="numeric" maxlength="10">')+
  fld('cant','Donantes necesarios (1 a 10)','<input id="cant" type="number" min="1" max="10" inputmode="numeric" value="1">')+
  '<button type="submit">Enviar solicitud</button></form>';
 }
 h+='<h2>Mis solicitudes</h2>';
 if(!S.reqs.length)h+='<p class="mute">Aún no has enviado ninguna solicitud.</p>';
 S.reqs.slice().reverse().forEach(function(r){
  var si=r.avisos.filter(function(a){return a.resp==='si'});
  h+='<div class="card"><div class="hd"><b>'+esc(r.paciente)+' · '+tp(r.sangre)+'</b><span class="tag'+(r.estado==='confirmada'?' ok':'')+'">'+(r.estado==='confirmada'?'Confirmada':'Esperando al hospital')+'</span></div><p class="mute">'+esc(r.hospital)+' · '+esc(r.fecha)+' · '+r.cant+' donante(s)</p>';
  if(r.estado==='confirmada'){h+='<p class="mute">Se avisó a '+r.avisos.length+' donante(s) compatible(s). Aceptaron: '+si.length+' de '+r.cant+'.</p>';
   si.forEach(function(a){var d=a;h+='<div class="dn"><b>'+ini(d.nombre)+'</b> · '+d.sangre+' · zona '+esc(d.zona)+'<br>Tel. '+esc(d.tel)+'<br><a class="lnk" href="tel:'+esc(d.tel)+'">Llamar</a><a class="lnk" href="https://wa.me/52'+esc(d.tel)+'" target="_blank" rel="noopener">WhatsApp</a></div>'})}
  h+='</div>'});
 return h;
}

function vHosp(){
 var p=S.reqs.filter(function(r){return r.estado==='pendiente'}).sort(function(a,b){return RK[a.urg]-RK[b.urg]}),c=S.reqs.filter(function(r){return r.estado==='confirmada'});
 var h='<h1>Panel del hospital</h1><p class="mute">Confirma las solicitudes recibidas. Al confirmar, se avisa a los donantes compatibles, empezando por los de la misma zona. Si es urgente, primero solo avisamos a su zona.</p><h2>Por confirmar</h2>';
 if(!p.length)h+='<p class="mute">No hay solicitudes pendientes.</p>';
 p.forEach(function(r){h+='<div class="card"><div class="hd"><b>'+esc(r.paciente)+' · '+tp(r.sangre)+'</b>'+(r.urg==='ahora'?'<span class="tag ur">URGENTE</span>':'<span class="tag">Pendiente</span>')+'</div><p class="mute">'+esc(r.hospital)+' · '+esc(r.fecha)+' · '+r.cant+' donante(s)<br>Contacto: '+esc(r.tel)+'</p>'+(r.sangre==='?'?'<label for="ts-'+r.id+'">Tipo de sangre confirmado por el hospital</label><select id="ts-'+r.id+'">'+opts(TS,'Elige el tipo')+'</select><div class="err" id="e-ts-'+r.id+'"></div>':'')+'<button data-a="conf" data-r="'+r.id+'">Confirmar solicitud</button></div>'});
 h+='<h2>Confirmadas</h2>';
 if(!c.length)h+='<p class="mute">Todavía no has confirmado ninguna.</p>';
 c.forEach(function(r){var si=r.avisos.filter(function(a){return a.resp==='si'}).length;h+='<div class="card"><div class="hd"><b>'+esc(r.paciente)+' · '+r.sangre+'</b><span class="tag ok">Confirmada</span></div><p class="mute">Avisos enviados: '+r.avisos.length+' · Donantes que aceptaron: '+si+' de '+r.cant+'</p>'+(r.urg==='ahora'&&r.ampliado?'<p class="mute">Aviso ampliado a las zonas cercanas.</p>':'')+(r.urg==='ahora'&&!r.ampliado&&si<r.cant?'<button class="sec" data-a="amp" data-r="'+r.id+'">Nadie respondió: ampliar a otras zonas</button>':'')+'</div>'});
 return h;
}

function vAdmin(){
 if(!S.admin)return '<h1>Administrador</h1><p class="mute">Área restringida para quien administra la plataforma. Aquí se ve quién se registra y cómo van las solicitudes.</p><form id="fl" class="card" novalidate><label for="cod" style="margin-top:0">Código de acceso</label><input id="cod" type="password" inputmode="numeric" autocomplete="off"><div class="err" id="e-cod"></div><p class="mute" style="margin:8px 0 0">Código de demostración: 1234</p><button type="submit">Entrar</button></form>';
 var D=S.donors.filter(function(d){return !S.fil||d.sangre===S.fil});
 var av=0,si=0,conf=0,pend=0;
 S.reqs.forEach(function(r){if(r.estado==='confirmada'){conf++;av+=r.avisos.length;r.avisos.forEach(function(a){if(a.resp==='si')si++})}else pend++});
 var h='<h1>Panel de administración</h1><div class="st"><div><b>'+S.donors.length+'</b>donantes</div><div><b>'+S.reqs.length+'</b>solicitudes</div><div><b>'+pend+'</b>pendientes</div></div><div class="st"><div><b>'+conf+'</b>confirmadas</div><div><b>'+av+'</b>avisos enviados</div><div><b>'+si+'</b>aceptaron</div></div>';
 var cnt=function(t){return S.donors.filter(function(d){return d.sangre===t}).length},mx=1;
 TS.forEach(function(t){if(cnt(t)>mx)mx=cnt(t)});
 h+='<h2>Donantes por tipo de sangre</h2><div class="card">';
 TS.forEach(function(t){var n=cnt(t);h+='<div class="bar"><span style="width:34px">'+t+'</span><i style="width:'+Math.round(n/mx*100)+'%;min-width:'+(n?4:0)+'px"></i><span>'+n+'</span></div>'});
 h+='</div><h2>Donantes registrados</h2>'+admEdit()+'<label for="fil" style="margin-top:0">Filtrar por tipo de sangre</label><select id="fil">'+opts(TS,'Todos').replace('<option>'+S.fil+'</option>','<option selected>'+S.fil+'</option>')+'</select><div class="tw card" style="margin-top:10px;padding:6px"><table><tr><th>Nombre</th><th>Tipo</th><th>Zona</th><th>Teléfono</th><th>Días</th><th>Horario</th><th>Acciones</th></tr>';
 if(!D.length)h+='<tr><td colspan="7">Sin resultados</td></tr>';
 D.forEach(function(d){h+='<tr><td>'+esc(d.nombre)+'</td><td>'+d.sangre+'</td><td>'+esc(d.zona)+'</td><td>'+esc(d.tel)+'</td><td>'+(d.dias?esc(d.dias.join(', ')):'—')+'</td><td>'+(d.hora?esc(d.hora):'—')+'</td><td>'+(S.adel===d.id?'¿Eliminar? <button class="mini" data-a="adelok" data-d="'+d.id+'">Sí</button><button class="sec mini" data-a="adelno">No</button>':'<button class="sec mini" data-a="aed" data-d="'+d.id+'">Editar</button><button class="sec mini" data-a="adel" data-d="'+d.id+'">Eliminar</button>')+'</td></tr>'});
 h+='</table></div><h2>Solicitudes</h2><div class="tw card" style="padding:6px"><table><tr><th>Paciente</th><th>Tipo</th><th>Hospital</th><th>Donantes</th><th>Urgencia</th><th>Estado</th><th>Aceptaron</th></tr>';
 if(!S.reqs.length)h+='<tr><td colspan="7">Aún no hay solicitudes</td></tr>';
 S.reqs.forEach(function(r){h+='<tr><td>'+esc(r.paciente)+'</td><td>'+tp(r.sangre)+'</td><td>'+esc(r.hospital)+'</td><td>'+r.cant+'</td><td>'+esc(r.fecha)+'</td><td>'+(r.estado==='confirmada'?'Confirmada':'Pendiente')+'</td><td>'+r.avisos.filter(function(a){return a.resp==='si'}).length+'</td></tr>'});
 return h+'</table></div><button class="sec" data-a="salir">Cerrar sesión</button>';
}
function logo(f,s){return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2.5c3.2 4.1 6 7.3 6 11a6 6 0 0 1-12 0c0-3.7 2.8-6.9 6-11z" fill="'+f+'"/><path d="M12 10.5v6M9 13.5h6" stroke="'+s+'" stroke-width="1.8" stroke-linecap="round"/></svg>'}
function vIA(){
 var h='<div class="hero"><span class="av">'+logo('#fff','#0a6c85')+'</span><div><h1 style="margin:0">Asistente IA</h1><div class="mute">Drop of Life · SangreConnect</div></div></div><p class="mute">Ayuda guiada para resolver dudas rápidas sobre compatibilidad, donación y uso de la app.</p><div class="card"><label for="ttipo" style="margin-top:0">Mi tipo de sangre</label><select id="ttipo">'+opts(TS,'Selecciona').replace('<option>'+S.tipoIA+'</option>','<option selected>'+S.tipoIA+'</option>')+'</select></div><div class="chat">';
 S.chat.forEach(function(m){h+='<div class="m '+m.de+'">'+esc(m.t)+'</div>'});
 return h+'</div><div class="chips"><button data-a="q" data-q="recibir">¿De quién puedo recibir?</button><button data-a="q" data-q="donar">¿A quién puedo donar?</button><button data-a="q" data-q="req">Requisitos para donar</button><button data-a="q" data-q="como">¿Cómo funciona la app?</button></div>';
}
function preguntar(q,txt){
 var t=($('ttipo')||{}).value||'';S.tipoIA=t;S.chat.push({de:'yo',t:txt});var r;
 if(q==='recibir'||q==='donar'){
  if(!t)r='Primero elige tu tipo de sangre en el selector de arriba.';
  else if(q==='recibir')r='Con sangre '+t+' puedes recibir de: '+COMP[t].join(', ')+'.';
  else{var d=TS.filter(function(x){return COMP[x].indexOf(t)>-1});r='Con sangre '+t+' puedes donar a personas con tipo: '+d.join(', ')+'.'}
 }else if(q==='req')r='En general se pide ser mayor de 18 años, sentirte bien de salud ese día y llevar una identificación oficial. El personal del hospital hace una revisión médica antes de donar y es quien decide si puedes hacerlo.';
 else r='1) Los donantes se registran con su tipo de sangre, zona y disponibilidad. 2) Un familiar o paciente envía una solicitud. 3) El hospital la confirma. 4) SangreConnect avisa a los donantes compatibles, los más cercanos primero. 5) Quien acepta comparte su contacto con la persona que necesita la sangre.';
 S.chat.push({de:'ia',t:r});
}
function rIA(){
 var el=$('ia');
 el.innerHTML=(S.open?'<div class="pn" role="dialog" aria-label="Asistente IA"><button class="x" data-a="ia" aria-label="Cerrar">×</button><div class="pb">'+vIA()+'</div></div>':'')+'<button class="fab" data-a="ia" aria-label="Asistente IA">'+logo('#fff','#0a6c85')+'<span>Asistente IA</span></button>';
 var pb=el.querySelector('.pb');if(pb)pb.scrollTop=pb.scrollHeight;
}
function render(){
 var f={inicio:vInicio,donar:vDonar,pedir:vPedir,hosp:vHosp,admin:vAdmin}[S.tab];
 $('v').setAttribute('data-tab',S.tab);
 $('v').innerHTML=(S.err?'<div class="sos" style="border-color:var(--alert);background:var(--alertsoft)"><b>'+esc(S.err)+'</b></div>':'')+(S.cargado?f():'<p class="mute">Cargando…</p>');S.err='';
 [].forEach.call($('nav').querySelectorAll('button'),function(b){b.classList.toggle('on',b.dataset.t===S.tab)});
 fillD();var v=$('v');if(lastTab!==S.tab){v.classList.remove('in');void v.offsetWidth;v.classList.add('in');lastTab=S.tab;countUp()}
}
var lastTab;

document.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 if(b.dataset.t){S.tab=b.dataset.t;render();window.scrollTo(0,0);return}
 var a=b.dataset.a;if(!a)return;
 if(a==='how'){S.how=b.dataset.v;S.step=0;var w=$('how');w.innerHTML=howIn();w.classList.remove('sw');void w.offsetWidth;w.classList.add('sw');return}
 if(a==='step'||a==='next'){S.step=a==='next'?Math.min(S.step+1,HOW[S.how].length-1):+b.dataset.i;howUpd();return}
 if(a==='salir'){api('admin.php',{accion:'logout'}).then(function(){S.aed=null;S.adel=null;S.tab='admin';return hecho()});return}
 if(a==='regok'){var dr=S.draft;
  var dat=Object.assign({accion:S.edit?'editar':'crear',privacidad:true},dr);
  if(S.edit){dat.id=S.edit;dat.token=S.tok}
  api('donantes.php',dat).then(function(j){
   if(j.error){S.rev=false;render();falla(j);return}
   if(!S.edit)guardarMe(j.id,j.token);
   S.rev=false;S.edit=null;S.draft=null;hecho().then(function(){window.scrollTo(0,0)})});return}
 if(a==='regedit'){S.rev=false;render();return}
 if(a==='canced'){S.edit=null;S.draft=null;render();return}
 if(a==='editme'){var m=S.donors.filter(function(x){return x.id===S.me})[0];S.edit=m.id;S.draft={nombre:m.nombre,nac:m.nac||'',tel:m.tel,sangre:m.sangre,zona:m.zona,dias:(m.dias||[]).slice(),hora:m.hora||''};render();return}
 if(a==='aed'){S.aed=b.dataset.d;S.adel=null;render();return}
 if(a==='acanc'){S.aed=null;render();return}
 if(a==='adel'){S.adel=b.dataset.d;render();return}
 if(a==='adelno'){S.adel=null;render();return}
 if(a==='adelok'){var xd=b.dataset.d;api('donantes.php',{accion:'eliminar',id:xd}).then(function(j){if(j.error){S.err=j.error}else{if(S.me===xd)olvidarMe();S.adel=null;if(S.aed===xd)S.aed=null}hecho()});return}
 if(a==='amp'){api('solicitudes.php',{accion:'ampliar',id:b.dataset.r}).then(function(j){if(j.error)S.err=j.error;hecho()});return}
 if(a==='ia'){S.open=!S.open;rIA();return}
 if(a==='q'){preguntar(b.dataset.q,b.textContent);rIA();return}
 if(a==='otra'){olvidarMe();S.edit=null;S.draft=null}
 else if(a==='nueva'){S.sent=null}
 else if(a==='conf'){var q=S.reqs.filter(function(r){return r.id===b.dataset.r})[0],tipo=q.sangre;
  if(q.sangre==='?'){tipo=$('ts-'+q.id).value;if(!tipo){se('ts-'+q.id,'Elige el tipo de sangre');return}}
  api('solicitudes.php',{accion:'confirmar',id:q.id,sangre:tipo}).then(function(j){if(j.error)S.err=j.error;hecho()});return}
 else{api('avisos.php',{solicitud:b.dataset.r,donante:S.me,token:S.tok,resp:a}).then(function(j){if(j.error)S.err=j.error;hecho()});return}
 render();
});

document.addEventListener('submit',function(e){
 e.preventDefault();var vacio=false,malo=false;
 if(e.target.id==='fl'){api('admin.php',{accion:'login',codigo:$('cod').value.trim()}).then(function(j){if(j.error){se('cod',j.error);return}hecho()});return}
 if(e.target.id==='fa'){
  var A=['anombre','atel','asangre','azona'];clear(A.concat(['adias']));
  A.forEach(function(c){if(!$(c).value.trim()){vacio=true;se(c,'Este campo es obligatorio')}});
  var dd=[].filter.call($('adias').querySelectorAll('input'),function(i){return i.checked}).map(function(i){return i.value});
  if($('anombre').value.trim()&&!/^[\p{L}\s.'-]+$/u.test($('anombre').value.trim())){se('anombre','Escribe solo letras');malo=true}
  var ta=$('atel').value.trim();
  if(ta&&!/^\d{10}$/.test(ta)){se('atel','Escribe 10 dígitos, solo números');malo=true}
  if(vacio||malo)return;
  api('donantes.php',{accion:'editar',id:S.aed,nombre:$('anombre').value.trim(),tel:ta,sangre:$('asangre').value,zona:$('azona').value,dias:dd,hora:$('ahorario').value}).then(function(j){if(j.error){falla(j,'a');return}S.aed=null;hecho()});return
 }
 if(e.target.id==='fd'){
  var C=['nombre','nac','tel','sangre','zona','hora'];clear(C.concat(['dias','priv']));
  C.forEach(function(c){if(!$(c).value.trim()){vacio=true;se(c,'Este campo es obligatorio')}});
  var d=[].filter.call($('dias').querySelectorAll('input'),function(i){return i.checked}).map(function(i){return i.value});
  if(!d.length){vacio=true;se('dias','Elige al menos un día')}
  if(!$('priv').checked){vacio=true;se('priv','Debes aceptar el aviso de privacidad')}
  $('bn').hidden=!vacio;
  if($('nombre').value.trim()&&!/^[\p{L}\s.'-]+$/u.test($('nombre').value.trim())){se('nombre','Escribe solo letras');malo=true}
  if($('nac').value&&edad($('nac').value)<18){se('nac','Solo pueden registrarse mayores de 18 años');malo=true}
  var t=$('tel').value.trim();
  if(t){if(!/^\d{10}$/.test(t)){se('tel','Escribe 10 dígitos, solo números');malo=true}}
  if(vacio||malo)return;
  S.draft={nombre:$('nombre').value.trim(),nac:$('nac').value,tel:t,sangre:$('sangre').value,zona:$('zona').value,dias:d,hora:$('hora').value};S.rev=true;render();window.scrollTo(0,0);
 }
 if(e.target.id==='fp'){
  var P=['paciente','sangre','hosp','cant','tel'];clear(P);
  P.forEach(function(c){if(!$(c).value.trim()){vacio=true;se(c,'Este campo es obligatorio')}});
  $('bn').hidden=!vacio;
  if($('paciente').value.trim()&&!/^[\p{L}\s.'-]+$/u.test($('paciente').value.trim())){se('paciente','Escribe solo letras');malo=true}
  var n=Number($('cant').value);
  if($('cant').value&&(n<1||n>10||n%1)){se('cant','Escribe un número entero del 1 al 10');malo=true}
  var t2=$('tel').value.trim();
  if(t2&&!/^\d{10}$/.test(t2)){se('tel','Escribe 10 dígitos, solo números');malo=true}
  if(vacio||malo)return;
  var u=document.querySelector('input[name=urg]:checked').value;
  api('solicitudes.php',{accion:'crear',paciente:$('paciente').value.trim(),sangre:$('sangre').value,hospital:$('hosp').value,cant:n,urg:u,tel:t2}).then(function(j){if(j.error){falla(j);return}S.sent=j.id;hecho().then(function(){window.scrollTo(0,0)})});
 }
});
document.addEventListener('input',function(e){
 var t=e.target;
 if(t.type==='tel')t.value=t.value.replace(/\D/g,'').slice(0,10);
 if(t.id==='nombre'||t.id==='anombre'||t.id==='paciente')t.value=t.value.replace(/[^\p{L}\s.'-]/gu,'');
});
document.addEventListener('change',function(e){
 if(e.target.id==='ttipo'){S.tipoIA=e.target.value}
 if(e.target.id==='fil'){S.fil=e.target.value;render()}
 if(e.target.id==='sangre'&&e.target.form&&e.target.form.id==='fp'){var h=$('aihint'),t=e.target.value;
  if(!t){h.hidden=true;return}
  if(t==='?'){h.hidden=false;h.textContent='Asistente: no te preocupes. El hospital confirmará el tipo de sangre y avisaremos a los donantes compatibles.';return}
  var ok=COMP[t],n=S.donors.filter(function(d){return ok.indexOf(d.sangre)>-1}).length;
  h.hidden=false;h.textContent='Asistente: para '+t+' pueden donar personas con tipo '+ok.join(', ')+'. Hoy hay '+n+' donante(s) compatible(s) registrado(s).'}
});
render();rIA();
cargar().then(function(){render();rIA()});
