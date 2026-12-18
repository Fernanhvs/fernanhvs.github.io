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
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.r&&s.r.length===E.rutinas.length&&s.r.every(function(x,i){return x.t.length===E.rutinas[i].items.length}))return s}catch(e){}return blank()}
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
function seg(kind,ri,ii,val){
 var h='<div class="seg" role="group">';
 for(var v=0;v<5;v++)h+='<button type="button" aria-pressed="'+(val===v)+'" class="'+(val===v?"on":"")+'" data-k="'+kind+'" data-r="'+ri+'" data-i="'+ii+'" data-v="'+v+'">'+v+'</button>';
 return h+'</div>';
}
function selText(kind,v){if(v===null||v===undefined)return "";var l=E.claves[kind][v];return v+" · "+l[0]}
function renderRutinas(){
 var h="";
 E.rutinas.forEach(function(r,ri){
  var st=S.r[ri];
  h+='<section class="rut'+(st.skip?" off":"")+'" id="rut'+ri+'"><div class="rh"><b>'+(ri+1)+'. '+esc(r.nombre)+'</b><span class="cnt" id="cnt'+ri+'"></span></div>';
  if(r.opcional)h+='<label class="skip"><input type="checkbox" data-skip="'+ri+'"'+(st.skip?" checked":"")+'> <span>'+esc(r.opcional)+'</span></label>';
  r.items.forEach(function(it,ii){
   h+='<div class="it"><p>'+(ii+1)+'. '+esc(it.t)+'</p>'+
   '<div class="row"><span class="lb">Tipo</span>'+seg("t",ri,ii,st.t[ii])+'<span class="sel" id="s_t_'+ri+'_'+ii+'">'+esc(selText("tipo",st.t[ii]))+'</span></div>'+
   '<div class="row"><span class="lb">Frecuencia</span>'+seg("f",ri,ii,st.f[ii])+'<span class="sel" id="s_f_'+ri+'_'+ii+'">'+esc(selText("frec",st.f[ii]))+'</span></div></div>';
  });
  h+='<div class="it dur"><p><b>Duración del apoyo en esta rutina</b> <span class="muted">(una sola vez, para la rutina en conjunto)</span></p><div class="row"><span class="lb">Duración</span>'+seg("d",ri,-1,st.d)+'<span class="sel" id="s_d_'+ri+'">'+esc(selText("dur",st.d))+'</span></div></div>';
  h+='</section>';
 });
 $("rutinas").innerHTML=h;
 $("rutinas").addEventListener("click",function(e){
  var b=e.target.closest("button[data-k]");if(!b)return;
  var k=b.dataset.k,ri=+b.dataset.r,ii=+b.dataset.i,v=+b.dataset.v,st=S.r[ri];
  if(k==="d"){st.d=(st.d===v?null:v)}
  else{var arr=st[k];arr[ii]=(arr[ii]===v?null:v);
   var o=k==="t"?"f":"t";if(arr[ii]===0&&st[o][ii]===null)st[o][ii]=0;
   if(st.d===null&&st.t.every(function(x){return x===0})&&st.f.every(function(x){return x===0}))st.d=0;}
  save();refreshRut(ri);update();
 });
 $("rutinas").addEventListener("change",function(e){var ri=e.target.getAttribute("data-skip");if(ri===null)return;S.r[+ri].skip=e.target.checked;save();$("rut"+ri).classList.toggle("off",e.target.checked);update()});
}
function refreshRut(ri){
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
  var st=S.r[ri],b=0,m=8*r.items.length+4;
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
 h+='<div class="kpi"><div><b>'+R.bruta+'</b><span>Puntuación bruta (máximo '+R.max+')</span></div><div><b>'+fmt(R.c100,1)+'</b><span>Intensidad calibrada sobre 100</span></div><div><b>'+(R.maxmin?hm(R.min)+" – "+hm(R.maxmin):"0 min")+'</b><span>Tiempo de apoyo estimado en las rutinas valoradas</span></div></div>';
 if(R.rut.some(function(x){return x.skip}))h+='<p class="muted">Las rutinas que no se valoran puntúan 0, igual que en la versión en Excel.</p>';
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
 c.push(["total_bruta",R.bruta],["total_100",Math.round(R.c100*10)/10]);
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
 $("consent").addEventListener("change",update);
 $("enviar").addEventListener("click",enviar);
 $("csv").addEventListener("click",csv);
 $("imprimir").addEventListener("click",function(){window.print()});
 $("nuevo").addEventListener("click",nuevo);
 update();
});
})();
