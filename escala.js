/* Motor común de las escalas de intensidad de apoyos escolares. */
(function(){
"use strict";
var E=window.ESCALA, CFG=window.CONFIG||{};
var KEY="escala:"+E.id;
var DOM={CA:["C","Conceptual: autodirección"],CL:["C","Conceptual: lenguaje"],CN:["C","Conceptual: normas"],Cnormas:["C","Conceptual: normas"],
 S:["S","Social"],PS:["P","Práctica: seguridad"],Pseguridad:["P","Práctica: seguridad"],PO:["P","Práctica: ocio"],PH:["P","Práctica: higiene"],PV:["P","Práctica: vestido"],PA:["P","Práctica: alimentación"]};
var DOMN={C:"Conceptual",S:"Social",P:"Práctico"};
var COL=["#d3e4d8","#9fd8b3","#4fae74","#0f7a3d","#0a4a26"];
var MIN=[[0,0],[1,15],[16,30],[31,44],[45,60]];
var DATOS=[
 ["nivel","Nivel",E.niveles],
 ["diagnostico","Diagnóstico principal",["TEA","TEA (grado 1)","TEA (grado 2)","TEA (grado 3)","Discapacidad intelectual leve","Discapacidad intelectual moderada","Discapacidad intelectual grave","Discapacidad intelectual profunda","Discapacidad auditiva","Discapacidad visual","Discapacidad motora","Plurideficiencia","Retraso global del desarrollo / retraso madurativo","Trastorno del desarrollo del lenguaje (TDL)","TDAH","Trastorno grave de conducta","Otro"]],
 ["modalidad_actual","Modalidad de escolarización actual",E.modalidades],
 ["modalidad_propuesta","Modalidad propuesta tras la evaluación psicopedagógica",E.modalidades.concat(["Sin propuesta todavía"])],
 ["puesto","Tu puesto",["Orientador/a educativo/a","Maestro/a de Pedagogía Terapéutica","Maestro/a de Audición y Lenguaje","Tutor/a","Profesor/a técnico/a de servicios a la comunidad","Otro"]],
 ["servicio","Servicio desde el que valoras",E.servicios],
 ["ccaa","Comunidad autónoma",["Andalucía","Aragón","Asturias (Principado de)","Balears (Illes)","Canarias","Cantabria","Castilla y León","Castilla-La Mancha","Catalunya","Comunitat Valenciana","Extremadura","Galicia","Madrid (Comunidad de)","Murcia (Región de)","Navarra (Comunidad Foral de)","País Vasco","Rioja (La)","Ceuta","Melilla"]]
];
var S=load();
function blank(){return {datos:{},r:E.rutinas.map(function(r){return {t:r.items.map(function(){return null}),f:r.items.map(function(){return null}),d:null,skip:false}}),sent:null}}
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.r&&s.r.length===E.rutinas.length&&s.r.every(function(x,i){return x.t.length===E.rutinas[i].items.length})){s.r.forEach(function(x,i){if(x.d!==null&&x.d>dmax(i))x.d=null});return s}}catch(e){}return blank()}
function save(){S.sent=null;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function toast(m){var t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(function(){t.style.display="none"},3500)}
function fmt(x,d){return (Math.round(x*Math.pow(10,d))/Math.pow(10,d)).toFixed(d).replace(".",",")}

/* ---------- datos ---------- */
function renderDatos(){
 var h="";
 DATOS.forEach(function(d){
  h+='<label class="f" for="d_'+d[0]+'">'+esc(d[1])+'</label><select id="d_'+d[0]+'" data-k="'+d[0]+'"><option value="">Elige una opción</option>'+
  d[2].map(function(o){return '<option'+(S.datos[d[0]]===o?" selected":"")+'>'+esc(o)+'</option>'}).join("")+'</select>';
 });
 $("datos").innerHTML=h;
 $("datos").addEventListener("change",function(e){var k=e.target.getAttribute("data-k");if(!k)return;S.datos[k]=e.target.value||undefined;save();update()});
}
/* ---------- rutinas ---------- */
function dmax(ri){return E.rutinas[ri].durMax===undefined?4:E.rutinas[ri].durMax}
function seg(kind,ri,ii,val){
 var h='<div class="seg" role="group">',mx=kind==="d"?dmax(ri):4;
 for(var v=0;v<5;v++)h+='<button type="button" aria-pressed="'+(val===v)+'" class="'+(val===v?"on":"")+'" data-k="'+kind+'" data-r="'+ri+'" data-i="'+ii+'" data-v="'+v+'"'+(v>mx?' disabled title="No aplicable en esta rutina"':'')+'>'+v+'</button>';
 return h+'</div>';
}
function lb(kind,t,ri,ii){return '<button type="button" class="lb" data-help="'+kind+'" data-r="'+ri+'" data-i="'+ii+'" aria-label="Qué significa cada código de '+t.toLowerCase()+'">'+t+' <span class="q">?</span></button>'}
function selText(kind,v){if(v===null||v===undefined)return "";var l=E.claves[kind][v];return v+" · "+l[0]}
function renderRutinas(){
 var h="";
 E.rutinas.forEach(function(r,ri){
  var st=S.r[ri];
  h+='<section class="rut'+(st.skip?" off":"")+'" id="rut'+ri+'"><div class="rh"><b>'+(ri+1)+'. '+esc(r.nombre)+'</b><span class="cnt" id="cnt'+ri+'"></span></div>';
  if(r.opcional)h+='<label class="skip"><input type="checkbox" data-skip="'+ri+'"'+(st.skip?" checked":"")+'> <span>'+esc(r.opcional)+'</span></label>';
  r.items.forEach(function(it,ii){
   h+='<div class="it"><p>'+(ii+1)+'. '+esc(it.t)+'</p>'+
   '<div class="row">'+lb("tipo","Tipo",ri,ii)+seg("t",ri,ii,st.t[ii])+'<span class="sel" id="s_t_'+ri+'_'+ii+'">'+esc(selText("tipo",st.t[ii]))+'</span></div>'+
   '<div class="row">'+lb("frec","Frecuencia",ri,ii)+seg("f",ri,ii,st.f[ii])+'<span class="sel" id="s_f_'+ri+'_'+ii+'">'+esc(selText("frec",st.f[ii]))+'</span></div></div>';
  });
  h+='<div class="it dur"><p><b>Duración del apoyo en esta rutina</b> <span class="muted">(una sola vez, para la rutina en conjunto'+(dmax(ri)<4?'; en esta rutina el máximo es '+dmax(ri):'')+')</span></p><div class="row">'+lb("dur","Duración",ri,-1)+seg("d",ri,-1,st.d)+'<span class="sel" id="s_d_'+ri+'">'+esc(selText("dur",st.d))+'</span></div></div>';
  h+='</section>';
 });
 $("rutinas").innerHTML=h;
 $("rutinas").addEventListener("click",function(e){
  var hb=e.target.closest("button[data-help]");if(hb){openSheet(hb.dataset.help,+hb.dataset.r,+hb.dataset.i);return}
  var b=e.target.closest("button[data-k]");if(!b||b.disabled)return;
  var k=b.dataset.k,ri=+b.dataset.r,ii=+b.dataset.i,v=+b.dataset.v,st=S.r[ri];
  setVal(k,ri,ii,v,true);
 });
 $("rutinas").addEventListener("change",function(e){var ri=e.target.getAttribute("data-skip");if(ri===null)return;S.r[+ri].skip=e.target.checked;save();$("rut"+ri).classList.toggle("off",e.target.checked);update()});
}
function setVal(k,ri,ii,v,toggle){
  var st=S.r[ri];
  if(k==="d"){st.d=(toggle&&st.d===v?null:v)}
  else{var arr=st[k];arr[ii]=(toggle&&arr[ii]===v?null:v);
   var o=k==="t"?"f":"t";if(arr[ii]===0&&st[o][ii]===null)st[o][ii]=0;
   if(st.d===null&&st.t.every(function(x){return x===0})&&st.f.every(function(x){return x===0}))st.d=0;}
  save();refreshRut(ri);update();
}
/* ---------- hoja de claves ---------- */
var KN={tipo:["t","Tipo de apoyo"],frec:["f","Frecuencia del apoyo"],dur:["d","Duración del apoyo"]};
var SH=null;
function openSheet(kind,ri,ii){
 SH={kind:kind,ri:ri,ii:ii};
 var k=KN[kind][0],cur=null,mx=4,ctx="";
 if(ri>=0){var st=S.r[ri];cur=k==="d"?st.d:st[k][ii];if(k==="d")mx=dmax(ri);
  ctx=E.rutinas[ri].nombre+(ii>=0?" · ítem "+(ii+1):"")}
 var h='<div class="sh-h"><div><b>'+KN[kind][1]+'</b>'+(ctx?'<div class="muted">'+esc(ctx)+'</div>':'')+'</div><button type="button" class="sh-x" data-close="1" aria-label="Cerrar">✕</button></div>';
 if(ri>=0)h+='<p class="muted" style="margin:0 0 8px">Pulsa una opción para elegirla.</p>';
 E.claves[kind].forEach(function(l,v){
  var dis=v>mx;
  h+='<button type="button" class="sh-o'+(cur===v?" on":"")+(dis?" na":"")+'" data-sv="'+v+'"'+(dis||ri<0?' disabled':'')+'><span class="sh-n">'+v+'</span><span><b>'+esc(l[0])+'</b>'+(dis?' <i class="muted">(no aplicable en esta rutina)</i>':'')+'<br><span class="sh-t">'+esc(l[1])+'</span></span></button>';
 });
 if(kind==="dur")h+='<p class="muted">La duración se valora una vez por rutina: durante cuánto tiempo sería necesario mantener los apoyos en la rutina en general.</p>';
 $("sheet").innerHTML=h;$("sheetbg").style.display="block";$("sheet").style.display="block";$("sheet").scrollTop=0;
 var f=$("sheet").querySelector(".sh-x");f&&f.focus();
}
function openAll(){
 SH={kind:"all",ri:-1,ii:-1};
 $("sheet").innerHTML='<div class="sh-h"><b>Claves para interpretar las respuestas</b><button type="button" class="sh-x" data-close="1" aria-label="Cerrar">✕</button></div>'+$("claves").innerHTML;
 $("sheetbg").style.display="block";$("sheet").style.display="block";$("sheet").scrollTop=0;
}
function closeSheet(){$("sheetbg").style.display="none";$("sheet").style.display="none";SH=null}
function sheetClick(e){
 if(e.target.closest("[data-close]")){closeSheet();return}
 var o=e.target.closest("button[data-sv]");if(!o||o.disabled||!SH||SH.ri<0)return;
 setVal(KN[SH.kind][0],SH.ri,SH.ii,+o.dataset.sv,false);closeSheet();
}
function refreshRut(ri){if(!$("rut"+ri))return;
 var st=S.r[ri];
 $("rut"+ri).querySelectorAll("button[data-k]").forEach(function(b){var k=b.dataset.k,ii=+b.dataset.i,v=+b.dataset.v;var cur=k==="d"?st.d:st[k][ii];b.classList.toggle("on",cur===v);b.setAttribute("aria-pressed",cur===v)});
 st.t.forEach(function(v,ii){$("s_t_"+ri+"_"+ii).textContent=selText("tipo",v);$("s_f_"+ri+"_"+ii).textContent=selText("frec",st.f[ii])});
 $("s_d_"+ri).textContent=selText("dur",st.d);
}
/* ---------- cálculo ---------- */
function pend(){
 var n=0,tot=0;
 E.rutinas.forEach(function(r,ri){var st=S.r[ri];if(st.skip)return;tot+=2*r.items.length+1;
  n+=st.t.filter(function(x){return x!==null}).length+st.f.filter(function(x){return x!==null}).length+(st.d!==null?1:0)});
 return {hechas:n,total:tot};
}
function calc(){
 var R={rut:[],bruta:0,max:0,dom:{},sub:{},tipo:[0,0,0,0,0],frec:[0,0,0,0,0],dur:[0,0,0,0,0],min:0,maxmin:0};
 E.rutinas.forEach(function(r,ri){
  var st=S.r[ri],b=0,m=8*r.items.length+dmax(ri);
  r.items.forEach(function(it,ii){
   var t=st.skip?0:(st.t[ii]||0),f=st.skip?0:(st.f[ii]||0);b+=t+f;
   var d=DOM[it.c]||["C","Conceptual"];
   [[R.dom,d[0]],[R.sub,d[1]]].forEach(function(p){var o=p[0][p[1]]=p[0][p[1]]||{b:0,m:0};o.b+=t+f;o.m+=8});
   if(!st.skip){if(st.t[ii]!==null)R.tipo[st.t[ii]]++;if(st.f[ii]!==null)R.frec[st.f[ii]]++}
  });
  var d=st.skip?0:(st.d||0);b+=d;
  if(!st.skip&&st.d!==null){R.dur[st.d]++;R.min+=MIN[st.d][0];R.maxmin+=MIN[st.d][1]}
  R.rut.push({n:r.nombre,b:b,m:m,s10:10*b/m,skip:st.skip});R.bruta+=b;R.max+=m;
 });
 R.c100=100*R.bruta/R.max;
 var vr=R.rut.filter(function(x){return !x.skip});R.glob=vr.length?10*vr.reduce(function(a,x){return a+x.s10},0)/vr.length:0;
 R.jor=null;if(E.horas){var hs=0,acc=0;R.rut.forEach(function(x,i){if(!x.skip&&E.horas[i]){hs+=E.horas[i];acc+=E.horas[i]*x.s10}});R.jor=hs?10*acc/hs:null}
 R.sen=[];E.rutinas.forEach(function(r,ri){var st=S.r[ri];if(st.skip)return;r.items.forEach(function(it,ii){if(it.crit&&(st.t[ii]>=3||(st.t[ii]>=1&&st.f[ii]>=3)))R.sen.push({r:r.nombre,t:it.t,tp:st.t[ii],fr:st.f[ii]})})});
 return R;
}
function hm(m){var h=Math.floor(m/60),mi=m%60;return h?(h+" h"+(mi?" "+mi+" min":"")):(mi+" min")}
function dist(arr,labels){
 var t=arr.reduce(function(a,b){return a+b},0)||1;
 return '<div class="dist">'+arr.map(function(c,i){return c?'<i title="'+esc(labels[i][0])+': '+c+'" style="width:'+(100*c/t)+'%;background:'+COL[i]+'"></i>':""}).join("")+'</div>'+
 '<div class="leg">'+arr.map(function(c,i){return '<span style="--c:'+COL[i]+'">'+i+' '+esc(labels[i][0])+': '+c+'</span>'}).join("")+'</div>';
}
function update(){
 var p=pend(),R=calc(),ok=p.hechas===p.total;
 $("prog").innerHTML="Respondido: "+p.hechas+" de "+p.total+'<div class="pbar"><i style="width:'+(100*p.hechas/p.total)+'%"></i></div>';
 E.rutinas.forEach(function(r,ri){var st=S.r[ri];var c=$("cnt"+ri);if(st.skip){c.textContent="No se valora";return}
  var n=st.t.filter(function(x){return x!==null}).length+st.f.filter(function(x){return x!==null}).length+(st.d!==null?1:0);
  c.textContent=n===2*r.items.length+1?"Completa ✓":n+" de "+(2*r.items.length+1)});
 var faltan=DATOS.filter(function(d){return !S.datos[d[0]]}).map(function(d){return d[1].toLowerCase()});
 var h="";
 if(!ok)h+='<p class="warn">Te faltan '+(p.total-p.hechas)+' respuestas. Los resultados se irán completando; para enviarlos tienes que responder todo.</p>';
 h+='<div class="kpi"><div><b>'+R.bruta+'</b><span>Puntuación bruta (máximo '+R.max+')</span></div><div><b>'+fmt(R.glob,1)+'</b><span>Puntuación calibrada por rutinas (0-100)</span></div>'+(R.jor!==null?'<div><b>'+fmt(R.jor,1)+'</b><span>Puntuación calibrada por tiempo (0-100)</span></div>':'')+'<div><b>'+(R.maxmin?hm(R.min)+" – "+hm(R.maxmin):"0 min")+'</b><span>Tiempo de apoyo estimado en las rutinas valoradas</span></div></div>';
 h+='<details><summary>Cómo leer estos resultados</summary><div>'+ayudaIndices()+'</div></details>';
 h+='<h3>Señales</h3>'+senalesHtml(R);
 h+='<h3>Intensidad por rutina (sobre 10)</h3><table><tr><th>Rutina</th><th></th><th class="n">Bruta</th><th class="n">/10</th></tr>'+
 R.rut.map(function(x){return '<tr><td>'+esc(x.n)+(x.skip?' <span class="muted">(no se valora)</span>':'')+'</td><td style="width:35%"><div class="hb"><i style="width:'+(10*x.s10)+'%"></i></div></td><td class="n">'+x.b+'/'+x.m+'</td><td class="n">'+fmt(x.s10,1)+'</td></tr>'}).join("")+'</table>';
 h+='<h3>Áreas de conducta adaptativa (AAIDD, sobre 10)</h3><table>'+["C","S","P"].filter(function(k){return R.dom[k]}).map(function(k){var o=R.dom[k],v=10*o.b/o.m;return '<tr><td><b>'+DOMN[k]+'</b></td><td style="width:35%"><div class="hb"><i style="width:'+(10*v)+'%"></i></div></td><td class="n">'+fmt(v,1)+'</td></tr>'}).join("")+'</table>';
 h+='<details><summary>Ver el desglose por tipo de habilidad</summary><div><table>'+Object.keys(R.sub).sort().map(function(k){var o=R.sub[k],v=10*o.b/o.m;return '<tr><td>'+esc(k)+'</td><td class="n">'+fmt(v,1)+'</td></tr>'}).join("")+'</table></div></details>';
 h+='<h3>Tipo de ayuda que predomina (número de ítems)</h3>'+dist(R.tipo,E.claves.tipo);
 h+='<h3>Frecuencia del apoyo (número de ítems)</h3>'+dist(R.frec,E.claves.frec);
 h+='<h3>Duración del apoyo (número de rutinas)</h3>'+dist(R.dur,E.claves.dur);
 h+='<p class="muted" style="margin-top:14px">Esta escala todavía no tiene propiedades psicométricas demostradas. La puntuación sirve para describir y comparar la intensidad de apoyo, no es un punto de corte ni decide por sí sola una modalidad de escolarización.</p>';
 $("resultado").innerHTML=h;
 $("printitems").innerHTML=printItems();
 $("informe").innerHTML=informe();
 var canSend=ok&&!faltan.length;
 $("faltan").textContent=canSend?"":(!ok?"Para enviar tienes que responder todos los ítems. ":"")+(faltan.length?"Faltan estos datos: "+faltan.join(", ")+".":"");
 var configured=!!CFG.endpoint;
 $("enviar").disabled=!(canSend&&configured&&$("consent").checked)||S.sent;
 $("noconfig").style.display=configured?"none":"block";
 $("enviado").style.display=S.sent?"block":"none";
}
function printItems(){
 var h='<h3>Datos</h3><table>'+DATOS.map(function(d){return '<tr><td>'+esc(d[1])+'</td><td>'+esc(S.datos[d[0]]||"—")+'</td></tr>'}).join("")+'</table><h3>Respuestas</h3><table><tr><th>Ítem</th><th class="n">Tipo</th><th class="n">Frec.</th></tr>';
 E.rutinas.forEach(function(r,ri){var st=S.r[ri];
  h+='<tr><td colspan="3"><b>'+esc(r.nombre)+'</b>'+(st.skip?" (no se valora)":" · duración: "+(st.d===null?"—":st.d))+'</td></tr>';
  if(!st.skip)r.items.forEach(function(it,ii){h+='<tr><td>'+(ii+1)+'. '+esc(it.t)+'</td><td class="n">'+(st.t[ii]===null?"—":st.t[ii])+'</td><td class="n">'+(st.f[ii]===null?"—":st.f[ii])+'</td></tr>'});
 });
 return h+'</table>';
}

function ayudaIndices(){
 return '<p><b>Puntuación calibrada por rutinas.</b> Lleva la escala a una puntuación de 0 a 100 en la que cada rutina cuenta lo mismo. Indica cuánto apoyo necesita el alumno, rutina a rutina.</p>'+
 (E.horas?'<p><b>Puntuación calibrada por tiempo.</b> También va de 0 a 100, pero cada rutina cuenta según el tiempo que ocupa en una semana escolar típica. Se acerca más a la cantidad de apoyo que hay que organizar a lo largo de la semana.</p><p><b>Comparar las dos cifras.</b> Si se parecen, el alumno necesita un apoyo parecido en todas las rutinas. Si la calibrada por tiempo es más alta, necesita más apoyo en las rutinas que ocupan muchas horas, como '+E.ej[0]+'. Si es más baja, ocurre lo contrario: el apoyo se concentra en rutinas cortas, como '+E.ej[1]+', y el resto del día necesita menos.</p>':'')+
 '<p><b>Señales.</b> Algunos ítems, como los de seguridad, permanecer en los espacios vigilados o el uso del WC, se muestran aparte porque pueden ser decisivos para organizar los apoyos aunque la rutina ocupe poco tiempo. Aparecen cuando el ítem necesita ayuda parcial o total, o un apoyo muy frecuente o constante.</p>'+
 '<p>Las rutinas que no se valoran quedan fuera del cálculo.</p>';
}
function senalesHtml(R){
 if(!R.sen.length)return '<p>Ninguno de los ítems críticos necesita ayuda parcial o total ni un apoyo muy frecuente.</p>';
 return '<ul>'+R.sen.map(function(x){return '<li>'+esc(x.t)+' <i>('+esc(x.r)+': '+(x.tp===null?'':E.claves.tipo[x.tp][0].toLowerCase())+(x.fr!==null?', '+E.claves.frec[x.fr][0].toLowerCase():'')+')</i></li>'}).join("")+'</ul>';
}
/* ---------- informe cualitativo ---------- */
var LT=["ningún apoyo","adaptación del entorno","incitación","ayuda parcial","ayuda total"];
var LTA=["la ausencia de apoyo","la adaptación del entorno","la incitación","la ayuda parcial","la ayuda total"];
var LF=["nunca","infrecuente","frecuente","muy frecuente","siempre"];
function lista(a){return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1]}
function pct(n,t){return t?Math.round(100*n/t):0}
function modas(arr){var c=[0,0,0,0,0];arr.forEach(function(v){if(v!==null)c[v]++});var m=Math.max.apply(null,c);return {m:m,v:c.map(function(x,i){return x===m&&m>0?i:-1}).filter(function(i){return i>=0})}}
function informe(){
 var R=calc(),p=pend(),h="",n10=function(x){return fmt(x,1)};
 h+='<h3>Informe cualitativo de la escala de intensidad de apoyos escolares</h3>';
 h+='<p class="muted">'+esc(document.title.split("·").pop().trim())+' · Fecha: '+new Date().toLocaleDateString("es-ES")+(p.hechas<p.total?' · <b>Escala incompleta: faltan '+(p.total-p.hechas)+' respuestas.</b>':'')+'</p>';
 var dd=DATOS.filter(function(d){return S.datos[d[0]]&&["nivel","diagnostico","modalidad_actual","modalidad_propuesta"].indexOf(d[0])>=0});
 if(dd.length)h+='<p>'+dd.map(function(d){return esc(d[1])+': '+esc(S.datos[d[0]])}).join(". ")+'.</p>';
 var val=R.rut.map(function(x,i){x.i=i;return x}).filter(function(x){return !x.skip});
 var ord=val.slice().sort(function(a,b){return b.s10-a.s10});
 h+='<h4>1. Intensidad global</h4><p>La puntuación calibrada por rutinas es '+n10(R.glob)+' sobre 100 (media de las rutinas valoradas, todas con el mismo peso).'+(R.jor!==null?' La puntuación calibrada por tiempo, en la que cada rutina cuenta según el tiempo que ocupa en la semana, es '+n10(R.jor)+' sobre 100'+(R.jor-R.glob>=5?': necesita más apoyo en las rutinas que ocupan muchas horas de la semana que en las cortas.':R.glob-R.jor>=5?': el apoyo se concentra en rutinas cortas, y en las que ocupan más horas de la semana necesita menos.':': el apoyo es parecido en las rutinas largas y en las cortas.'):'')+' ';
 if(ord.length>1){var top=ord.filter(function(x){return x.s10===ord[0].s10}),low=ord.filter(function(x){return x.s10===ord[ord.length-1].s10});
  if(ord[0].s10===ord[ord.length-1].s10)h+='La intensidad es la misma en todas las rutinas valoradas. ';
  else h+='La necesidad de apoyo es mayor en '+lista(top.map(function(x){return '«'+esc(x.n)+'»'}))+' ('+n10(top[0].s10)+' sobre 10) y menor en '+lista(low.map(function(x){return '«'+esc(x.n)+'»'}))+' ('+n10(low[0].s10)+' sobre 10). '}
 h+=(R.maxmin?'Sumando la duración estimada en cada rutina, el apoyo extraordinario ocupa entre '+hm(R.min)+' y '+hm(R.maxmin)+' de la jornada en las rutinas valoradas.':'No se estima tiempo de apoyo extraordinario en las rutinas valoradas.')+'</p>';
 var sk=R.rut.filter(function(x){return x.skip});
 if(sk.length)h+='<p>No se han valorado: '+lista(sk.map(function(x){return '«'+esc(x.n)+'»'}))+'.</p>';
 h+='<h4>Señales</h4>'+(R.sen.length?'<p>Estos ítems críticos necesitan ayuda parcial o total, o un apoyo muy frecuente, y conviene tenerlos en cuenta aunque la rutina ocupe poco tiempo:</p>':'')+senalesHtml(R);
 h+='<h4>2. Necesidades de apoyo en cada rutina</h4><p class="muted">Ordenadas de mayor a menor intensidad.</p>';
 ord.forEach(function(x){
  var r=E.rutinas[x.i],st=S.r[x.i],mt=modas(st.t),mf=modas(st.f);
  h+='<p><b>'+esc(x.n)+'</b> ('+n10(x.s10)+' sobre 10). ';
  if(mt.m)h+=(mt.v.length>1?'Predominan ':'Predomina ')+(mt.v.length>1?'por igual ':'')+lista(mt.v.map(function(v){return LTA[v]}))+' ('+mt.m+' de '+r.items.length+' ítems)';
  if(mf.m&&mf.v.length<=2)h+=', con una frecuencia '+lista(mf.v.map(function(v){return "«"+LF[v]+"»"}))+'. ';else if(mf.m)h+=', con frecuencias variadas. ';else h+='. ';
  if(st.d!==null)h+='Duración del apoyo en la rutina: '+(st.d===0?'no necesita apoyo':esc(E.claves.dur[st.d][0]))+'.';
  h+='</p>';
  var alt=[],bajo=[];r.items.forEach(function(it,ii){var t=st.t[ii];if(t>=3)alt.push(esc(it.t)+' <i>('+LT[t]+(st.f[ii]!==null?', '+LF[st.f[ii]]:'')+')</i>');else if(t===0)bajo.push(esc(it.t))});
  if(alt.length)h+='<p>Necesita ayuda parcial o total para:</p><ul>'+alt.map(function(a){return '<li>'+a+'</li>'}).join("")+'</ul>';
  if(bajo.length)h+='<p>No necesita apoyo extraordinario para:</p><ul>'+bajo.map(function(a){return '<li>'+a+'</li>'}).join("")+'</ul>';
 });
 var dk=["C","S","P"].filter(function(k){return R.dom[k]}).map(function(k){return {n:{C:"conceptual",S:"social",P:"práctica"}[k],v:10*R.dom[k].b/R.dom[k].m}}).sort(function(a,b){return b.v-a.v});
 h+='<h4>3. Áreas de conducta adaptativa</h4><p>Según las áreas de conducta adaptativa de la AAIDD, la necesidad de apoyo es '+dk.map(function(d,i){return (i===0?'mayor en el área ':i===dk.length-1?'y menor en el área ':'seguida del área ')+d.n+' ('+n10(d.v)+' sobre 10)'}).join(", ")+'.';
 var sub=Object.keys(R.sub).map(function(k){return {n:k,v:10*R.sub[k].b/R.sub[k].m}}).sort(function(a,b){return b.v-a.v});
 h+=' Por tipo de habilidad, el orden es: '+sub.map(function(d){return esc(d.n.toLowerCase())+' ('+n10(d.v)+')'}).join("; ")+'.</p>';
 var ti=R.tipo.reduce(function(a,b){return a+b},0),fi=R.frec.reduce(function(a,b){return a+b},0),di=R.dur.reduce(function(a,b){return a+b},0);
 h+='<h4>4. Tipo de ayuda</h4><p>En el conjunto de los ítems valorados ('+ti+'), '+[4,3,2,1,0].filter(function(v){return R.tipo[v]}).map(function(v){return 'el '+pct(R.tipo[v],ti)+' % '+(v===0?'no requiere apoyo':'requiere '+LT[v])}).join(", ").replace(/, ([^,]*)$/," y $1")+'. '+
  'En total, el '+pct(R.tipo[3]+R.tipo[4],ti)+' % de los ítems necesita ayuda parcial o total, que implica que un adulto realice parte o toda la conducta.</p>';
 h+='<h4>5. Frecuencia del apoyo</h4><p>El apoyo es necesario '+[4,3,2,1,0].filter(function(v){return R.frec[v]}).map(function(v){return (v===0?'nunca':v===4?'siempre':'de forma '+LF[v])+' en el '+pct(R.frec[v],fi)+' % de los ítems'}).join(", ").replace(/, ([^,]*)$/," y $1")+'. '+
  'Es muy frecuente o constante en el '+pct(R.frec[3]+R.frec[4],fi)+' % de los ítems.</p>';
 h+='<h4>6. Duración del apoyo</h4><p>'+[4,3,2,1,0].filter(function(v){return R.dur[v]}).map(function(v){var rs=val.filter(function(x){return S.r[x.i].d===v}).map(function(x){return '«'+esc(x.n)+'»'});return (v===0?'No necesita apoyo en ':'Necesita apoyo durante '+E.claves.dur[v][0].replace("min","minutos")+' en ')+lista(rs)}).join(". ")+(di?'.':'Sin datos de duración.')+'</p>';
 h+='<h4>7. Consideraciones</h4><p>Este informe describe la intensidad de los apoyos extraordinarios que el alumno necesita para participar en las rutinas del centro, en comparación con sus compañeros sin necesidades educativas especiales. Los ítems con ayuda parcial o total señalan dónde concentrar el diseño de los apoyos. La escala todavía no tiene propiedades psicométricas demostradas: sus puntuaciones no son puntos de corte y no deciden por sí solas la modalidad de escolarización, que requiere el conjunto de la evaluación psicopedagógica.</p>';
 return h;
}
function descargarWord(){
 var c='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Informe</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}h3{font-size:14pt;color:#0f7a3d}h4{font-size:12pt;color:#0f7a3d;margin-top:14pt}.muted{color:#555;font-size:10pt}</style></head><body>'+$("informe").innerHTML+'</body></html>';
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff",c],{type:"application/msword"}));a.download="informe-"+E.id+"-"+new Date().toISOString().slice(0,10)+".doc";document.body.appendChild(a);a.click();a.remove();
}
function imprimirInforme(){document.body.classList.add("solo-informe");window.print();setTimeout(function(){document.body.classList.remove("solo-informe")},500)}
/* ---------- envío y descarga ---------- */
function uid(){return "x".repeat(12).replace(/x/g,function(){return "0123456789abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random()*36)]})}
function campos(){
 var R=calc(),c=[["id_envio",uid()],["fecha",new Date().toISOString().slice(0,10)],["aplicacion",E.id],["version",E.version]];
 DATOS.forEach(function(d){c.push([d[0],S.datos[d[0]]||""])});
 E.rutinas.forEach(function(r,ri){var st=S.r[ri],p="r"+(ri+1);
  c.push([p+"_valorada",st.skip?"no":"si"]);
  r.items.forEach(function(it,ii){c.push([p+"_i"+(ii+1)+"_tipo",st.skip?"":st.t[ii]]);c.push([p+"_i"+(ii+1)+"_frec",st.skip?"":st.f[ii]])});
  c.push([p+"_duracion",st.skip?"":st.d]);c.push([p+"_bruta",R.rut[ri].b]);
 });
 c.push(["total_bruta",R.bruta],["total_100_excel",Math.round(R.c100*10)/10],["calibrada_rutinas",Math.round(R.glob*10)/10],["calibrada_tiempo",R.jor===null?"":Math.round(R.jor*10)/10],["senales",R.sen.length]);
 ["C","S","P"].forEach(function(k){if(R.dom[k])c.push(["area_"+{C:"conceptual",S:"social",P:"practica"}[k]+"_10",Math.round(100*R.dom[k].b/R.dom[k].m)/10])});
 return c;
}
function enviar(){
 var c=campos();
 $("enviar").disabled=true;
 fetch(CFG.endpoint,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({campos:c})})
 .then(function(){S.sent=c[0][1];try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}update();toast("Resultados enviados. Gracias.")})
 .catch(function(){$("enviar").disabled=false;toast("No se ha podido enviar. Revisa la conexión e inténtalo de nuevo.")});
}
function csv(){
 var c=campos(),q=function(v){v=String(v);return /[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 var txt="\ufeff"+c.map(function(x){return q(x[0])}).join(";")+"\n"+c.map(function(x){return q(x[1])}).join(";")+"\n";
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/csv"}));a.download=E.id+"-"+c[1][1]+".csv";document.body.appendChild(a);a.click();a.remove();
}
function nuevo(){if(!confirm("¿Borrar todas las respuestas y empezar una escala nueva?"))return;S=blank();save();location.reload()}
/* ---------- claves ---------- */
function renderClaves(){
 var b=function(t,k){return '<h3>'+t+'</h3><dl class="claves">'+E.claves[k].map(function(l,i){return '<dt>'+i+' · '+esc(l[0])+'</dt><dd>'+esc(l[1])+'</dd>'}).join("")+'</dl>'};
 $("claves").innerHTML=b("Tipo de apoyo","tipo")+b("Frecuencia del apoyo","frec")+b("Duración de los apoyos","dur");
}
document.addEventListener("DOMContentLoaded",function(){
 renderDatos();renderClaves();renderRutinas();
 var bg=document.createElement("div");bg.id="sheetbg";bg.setAttribute("data-close","1");var sh=document.createElement("div");sh.id="sheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
 document.body.appendChild(bg);document.body.appendChild(sh);bg.addEventListener("click",closeSheet);sh.addEventListener("click",sheetClick);
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&SH)closeSheet()});
 $("verclaves").addEventListener("click",openAll);
 $("consent").addEventListener("change",update);
 $("enviar").addEventListener("click",enviar);
 $("csv").addEventListener("click",csv);
 $("imprimir").addEventListener("click",function(){window.print()});
 $("infword").addEventListener("click",descargarWord);
 $("infpdf").addEventListener("click",imprimirInforme);
 $("nuevo").addEventListener("click",nuevo);
 update();
});
})();
