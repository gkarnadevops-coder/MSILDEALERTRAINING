(function(){
var C=window.CONFIG,T=window.TRAINING,AU=window.AUTH,DL=window.DATA.dealers,V=C.volume,RC=C.rating,TOT=T.length;
var LV={0:"Not assessed",1:"L1 Aware",2:"L2 Trained",3:"L3 Certified",4:"L4 Expert"};
var QS=[],QL=[],qy=C.startYear,qq=C.startQuarter,k;
for(k=0;k<C.quarters;k++){QS.push("Q"+qq+"'"+String(qy).slice(2));QL.push("Q"+qq+" "+qy+(k==1?" (launch quarter)":""));qq++;if(qq>4){qq=1;qy++}}
var session=null,nav={s:"home",d:0,e:0},selQ=1,loginTab="management",loginErr="";
try{var sv=sessionStorage.getItem("shevSession");if(sv)session=JSON.parse(sv)}catch(x){}
function save(){try{if(session)sessionStorage.setItem("shevSession",JSON.stringify(session));else sessionStorage.removeItem("shevSession")}catch(x){}}
function el(id){return document.getElementById(id)}
function fmt(n){return Number(n).toLocaleString("en-IN")}
function dt(s){return new Date(s+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
function daysTo(s){var t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(s+"T00:00:00")-t)/86400000)}
function dleft(s){var n=daysTo(s);return n<0?'<span class="red">overdue by '+(-n)+' days</span>':n==0?'<b>today</b>':'in '+n+' days'}
function col(p){return p>=80?"green":p>=40?"amber":"red"}
function bar(p,c){return '<div class="bar"><i style="width:'+Math.max(0,Math.min(100,p))+'%;background:var(--'+(c||col(p))+')"></i></div>'}
function kpi(v,l,c){return '<div class="card kpi"><div class="v '+(c||"")+'">'+v+'</div><div class="l">'+l+'</div></div>'}
function pill(l){return '<span class="pill L'+l+'">'+LV[l]+'</span>'}
function rt(e){return e.rating==null?"-":e.rating.toFixed(1)}
function vol(qi){return V.q1*Math.pow(1+V.growthPct/100,qi)}
function req(d,qi){return Math.max(V.minPerDealer,Math.ceil(vol(qi)*V.visitPct/100*d.share*V.hoursPerVisit/V.productiveHoursPerQuarter))}
function dstat(d,qi){var q=req(d,qi);return{r:q,c:d.c,t:d.t,gap:Math.max(0,q-d.c),hire:Math.max(0,q-d.c-d.t),cov:Math.min(d.c,q)}}
function agg(list,qi){var o={r:0,c:0,t:0,gap:0,hire:0,cov:0,n:0,green:0,amber:0,red:0};
 list.forEach(function(d){var s=dstat(d,qi),p=100*s.cov/s.r;o.r+=s.r;o.c+=d.c;o.t+=d.t;o.gap+=s.gap;o.hire+=s.hire;o.cov+=s.cov;o.n+=d.emps.length;if(p>=80)o.green++;else if(p>=40)o.amber++;else o.red++});
 o.p=o.r?Math.round(100*o.cov/o.r):0;return o}
function nextFrom(lv){var n=null;RC.levels.forEach(function(x){if(x.lv==lv+1)n=x.from});return n}

/* ---------- charts and shared blocks ---------- */
function chart(list){
 var rq=[],c=0,t=0,i;for(i=0;i<QS.length;i++)rq.push(agg(list,i).r);
 list.forEach(function(d){c+=d.c;t+=d.t});
 var n=QS.length,mx=Math.max(Math.max.apply(null,rq),c+t,1)*1.15,w=560,h=230,x0=50,bw=36,gap=(w-x0-10-n*bw)/n,y=function(v){return 185-v*(150/mx)};
 var s='<svg viewBox="0 0 '+w+' '+h+'" width="100%" role="img" aria-label="Technicians required by quarter versus certified and in training">';
 for(i=0;i<n;i++){var x=x0+gap/2+i*(bw+gap);s+='<rect x="'+x+'" y="'+y(rq[i])+'" width="'+bw+'" height="'+(185-y(rq[i]))+'" rx="5" fill="'+(i==selQ?'var(--brand)':'var(--line)')+'"/><text x="'+(x+bw/2)+'" y="'+(y(rq[i])-5)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)">'+fmt(rq[i])+'</text><text x="'+(x+bw/2)+'" y="203" text-anchor="middle" font-size="11" fill="var(--mute)">'+QS[i]+'</text>'}
 s+='<line x1="'+x0+'" x2="'+(w-6)+'" y1="'+y(c)+'" y2="'+y(c)+'" stroke="var(--green)" stroke-width="2.5"/><line x1="'+x0+'" x2="'+(w-6)+'" y1="'+y(c+t)+'" y2="'+y(c+t)+'" stroke="var(--l2)" stroke-width="2.5" stroke-dasharray="6 4"/></svg>';
 return s+'<div class="lg"><span><i style="border-color:var(--brand)"></i>Required (bars)</span><span><i style="border-color:var(--green)"></i>Certified today: '+fmt(c)+'</span><span><i style="border-color:var(--l2);border-top-style:dashed"></i>Certified + in training: '+fmt(c+t)+'</span></div>'}
function funnel(list){var all=[];list.forEach(function(d){all=all.concat(d.emps)});var n=all.length,f=function(m){return all.filter(function(e){return e.lv>=m}).length};
 return [["Employees",n],["Assessed (L1+)",f(1)],["Trained (L2+)",f(2)],["Certified (L3+)",f(3)],["Expert (L4)",f(4)]].map(function(x){return '<div class="row"><b>'+x[0]+'</b><div class="bar"><i style="width:'+(n?100*x[1]/n:0)+'%;background:var(--brand)"></i></div><span>'+fmt(x[1])+'</span></div>'}).join('')}
function qsel(){return '<div class="row"><b>Plan for quarter</b><select onchange="shev.q(+this.value)">'+QL.map(function(l,i){return '<option value="'+i+'"'+(i==selQ?' selected':'')+'>'+l+'</option>'}).join('')+'</select></div>'}
function dealerTable(list){return '<div class="scroll"><table><tr><th>Dealership</th><th>Required</th><th>Certified</th><th>In training</th><th>Gap</th><th>Readiness</th></tr>'+list.map(function(d){var s=dstat(d,selQ),p=Math.round(100*s.cov/s.r);return '<tr><td><span class="link" onclick="shev.go(\'dealer\','+DL.indexOf(d)+')">'+d.id+'</span></td><td>'+s.r+'</td><td>'+s.c+'</td><td>'+s.t+'</td><td class="'+(s.gap?'red':'green')+'">'+s.gap+'</td><td class="'+col(p)+'"><b>'+p+'%</b></td></tr>'}).join('')+'</table></div>'}

/* ---------- MSIL management ---------- */
function assump(){return '<div class="card" style="margin-bottom:12px"><h2>Assumptions (MSIL management only, editable)</h2><div class="assump">'+
 [["q1","Q1 2028 SHEV vehicles sold"],["growthPct","Growth per quarter (%)"],["visitPct","Vehicles visiting for service per quarter (% of that quarter\'s sales)"],["hoursPerVisit","Service time per visit (hours)"],["productiveHoursPerQuarter","Productive hours per technician per quarter"],["minPerDealer","Minimum certified technicians per dealership"]].map(function(a){return '<label>'+a[1]+'<input type="number" value="'+V[a[0]]+'" onchange="shev.v(\''+a[0]+'\',this.value)"></label>'}).join('')+
 '</div><div style="font-size:12px;color:var(--mute);margin-top:8px">Defaults come from js/config.js; edits here last until you refresh. Each dealership gets an illustrative share of volume (average 0.1%). Required = vehicles sold x visit % x share x hours per visit / productive hours, rounded up, never below the minimum. Certified = rating 6+.</div></div>'}
function mgmt(){var t=agg(DL,selQ),worst=DL.slice().sort(function(a,b){return dstat(b,selQ).gap-dstat(a,selQ).gap||a.id.localeCompare(b.id)}).slice(0,10),none=DL.filter(function(d){return d.c==0}).length;
 return assump()+qsel()+'<div class="grid k4">'+kpi(fmt(t.r),"Technicians required, "+QS[selQ])+kpi(fmt(t.c),"Certified today (rating 6+)",col(t.p))+kpi(fmt(t.gap),"Gap to close",t.gap?"red":"green")+kpi(t.p+"%","Readiness",col(t.p))+'</div>'+
 '<div class="grid k2" style="margin-top:12px"><div class="card"><h2>Required vs ready, '+QS[0]+' to '+QS[QS.length-1]+'</h2>'+chart(DL)+'</div>'+
 '<div class="card"><h2>Dealerships by readiness</h2><div class="row"><b class="green">Green (80%+)</b><span class="big">'+fmt(t.green)+'</span></div><div class="row"><b class="amber">Amber (40-79%)</b><span class="big">'+fmt(t.amber)+'</span></div><div class="row"><b class="red">Red (&lt;40%)</b><span class="big">'+fmt(t.red)+'</span></div>'+
 '<h2 style="margin-top:16px">How we close the gap</h2><div class="row"><b>Upskill</b><span><span class="big">'+fmt(t.t)+'</span> already in training</span></div><div class="row"><b>Hire</b><span><span class="big">'+fmt(t.hire)+'</span> not covered by training pipeline</span></div></div>'+
 '<div class="card"><h2>Training funnel, all '+fmt(t.n)+' employees</h2>'+funnel(DL)+'</div>'+
 '<div class="card"><h2>Alerts</h2>'+(t.red?'<div class="alert"><b>'+fmt(t.red)+' dealerships</b> are below 40% readiness for '+QS[selQ]+'.</div>':'')+(none?'<div class="alert a"><b>'+fmt(none)+' dealerships</b> have no certified SHEV technician yet.</div>':'')+(t.hire?'<div class="alert a">Hiring needed in <b>'+fmt(DL.filter(function(d){return dstat(d,selQ).hire>0}).length)+' dealerships</b>.</div>':'')+'</div></div>'+
 '<div class="card" style="margin-top:12px"><h2>10 dealerships with the largest gap</h2>'+dealerTable(worst)+'</div>'}

/* ---------- Dealer ---------- */
function dlr(di){var d=DL[di],s=dstat(d,selQ),p=Math.round(100*s.cov/s.r);
 return '<h2 class="ttl">'+d.id+'</h2>'+qsel()+
 '<div class="grid k4">'+kpi(s.r,"Technicians required, "+QS[selQ])+kpi(s.c,"Certified today (rating 6+)",col(p))+kpi(s.gap,"Gap",s.gap?"red":"green")+kpi(p+"%","Readiness",col(p))+'</div>'+
 '<div class="grid k2" style="margin-top:12px"><div class="card"><h2>Required vs ready</h2>'+chart([d])+'</div><div class="card"><h2>Next steps</h2>'+(s.c==0?'<div class="alert">No certified SHEV technician yet.</div>':'')+(s.gap?'<div class="alert a"><b>'+s.t+'</b> in training can fill <b>'+Math.min(s.gap,s.t)+'</b> of the gap.'+(s.hire?' Hire <b>'+s.hire+'</b> more.':'')+'</div>':'<div class="alert g">Meets the requirement for '+QS[selQ]+'.</div>')+'<h2 style="margin-top:14px">Training funnel</h2>'+funnel([d])+'</div></div>'+
 '<div class="card" style="margin-top:12px"><h2>My team</h2><div class="scroll"><table><tr><th>Staff ID</th><th>Rating (1-10)</th><th>Level</th><th>Modules</th><th>Next assessment</th></tr>'+d.emps.map(function(e,i){return '<tr><td><span class="link" onclick="shev.go(\'emp\','+di+','+i+')">'+e.id+'</span></td><td>'+rt(e)+'</td><td>'+pill(e.lv)+'</td><td>'+e.modulesDone+'/'+TOT+'</td><td>'+dt(e.nextAssessment)+'</td></tr>'}).join('')+'</table></div>'+(d.emps.length?'':'<div class="alert">No employees registered for this dealership yet.</div>')+'</div>'}

/* ---------- Employee ---------- */
function emp(di,ei){var d=DL[di],e=d.emps[ei],r=e.rating,lv=e.lv,sc=e.scores,nt=nextFrom(lv),gap=(r!=null&&nt!=null)?Math.max(0,nt-r):null,h="";
 var cards=kpi(r==null?"Pending":r.toFixed(1)+" / 10","My current rating")+
  kpi(dt(e.nextAssessment),"Next assessment, "+dleft(e.nextAssessment).replace(/<[^>]+>/g,""))+
  kpi(r==null?"Pending":lv==4?"Top level":gap.toFixed(1)+" points",r==null?"Gap shown after first assessment":lv==4?"You are at L4 Expert":"Gap to "+LV[lv+1]+" (rating "+nt+")",r==null?"":lv==4?"green":"amber")+
  kpi(e.modulesDone+" / "+TOT,"Training modules completed");
 h+='<h2 class="ttl">'+e.id+' <small class="mute">· '+d.id+'</small></h2><div class="row"><b>My level</b>'+pill(lv)+'</div><div class="grid k4">'+cards+'</div>';
 /* goals */
 h+='<div class="card" style="margin-top:12px"><h2>My goals and timelines</h2>'+C.goals.map(function(g){var done=(g.minModules!=null&&e.modulesDone>=g.minModules)||(g.minRating!=null&&r!=null&&r>=g.minRating),n=daysTo(g.date),st=done?'<span class="pill L3">Done</span>':n<0?'<span class="pill" style="background:var(--red)">Overdue</span>':n<=180?'<span class="pill" style="background:var(--amber)">Due soon</span>':'<span class="pill L1">Upcoming</span>';
  return '<div class="step"><span class="dot '+(done?'d':'')+'">'+(done?'✓':'•')+'</span><span style="flex:1"><b>'+g.label+'</b><br><small class="mute">By '+dt(g.date)+' · '+(done?'completed':dleft(g.date))+'</small></span>'+st+'</div>'}).join('')+'</div>';
 /* rating build-up */
 var mt=sc.mat==null?'<span class="mute">Pending</span>':sc.mat.toFixed(1);
 h+='<div class="grid k2" style="margin-top:12px"><div class="card"><h2>How my rating is calculated</h2><div style="font-size:14px;margin-bottom:10px">Rating = (Repairs score + Experience score + Skill matrix score) ÷ 3</div>'+
  '<div class="row"><b>Vehicle repairs</b>'+bar(sc.rep*10,"brand")+'<span><b>'+sc.rep.toFixed(1)+'</b> <small class="mute">('+e.repairs+' repairs)</small></span></div>'+
  '<div class="row"><b>Experience</b>'+bar(sc.exp*10,"brand")+'<span><b>'+sc.exp.toFixed(1)+'</b> <small class="mute">('+e.years+' years)</small></span></div>'+
  '<div class="row"><b>Skill matrix</b>'+bar((sc.mat||0)*10,"brand")+'<span><b>'+mt+'</b> <small class="mute">(avg of module ratings)</small></span></div>'+
  '<div style="font-size:12px;color:var(--mute)">Scale: '+RC.repairsForTen+' repairs = 10/10, '+RC.yearsForTen+' years = 10/10.</div></div>'+
 /* gap */
 '<div class="card"><h2>My gap to the next rating</h2>'+gapBlock(e,gap,nt)+'</div></div>';
 /* skill matrix, mapped against the training modules */
 h+='<div class="card" style="margin-top:12px"><h2>My skill matrix</h2><div style="font-size:13px;color:var(--mute);margin-bottom:8px">Your seniors rate your work from 1 to 10 for each training module you have completed. The matrix score is the average of these ratings.</div>'+
  (e.matrix?T.map(function(m,i){var v=e.matrix[i];return '<div class="row"><b style="min-width:230px;flex:1 1 230px">'+(i+1)+'. '+m.title+'</b>'+(v==null?'<span class="mute">Not rated yet (module pending)</span>':bar(v*10,v>=RC.certifiedFrom?"green":"amber")+'<span><b>'+v+'</b>/10</span>')+'</div>'}).join('')+'<div style="font-size:12px;color:var(--mute)">Last rated by your seniors on '+dt(e.matrixDate)+'.</div>':'<div class="alert a">Your seniors have not rated you yet. Ratings start after you complete a module and are done at your assessment on <b>'+dt(e.nextAssessment)+'</b>.</div>')+'</div>';
 /* training */
 h+='<div class="card" style="margin-top:12px"><h2>My training modules</h2><div class="scroll"><table><tr><th>#</th><th>Module</th><th>Hours</th><th>Format</th><th>Due</th><th>Senior rating</th><th>Status</th></tr>'+T.map(function(m,i){var due=addDays(window.DATA.today,m.dueInDays),done=i<e.modulesDone,cur=i==e.modulesDone;
  return '<tr><td>'+(i+1)+'</td><td><b>'+m.title+'</b></td><td>'+m.hours+'</td><td>'+m.format+'</td><td>'+dt(due)+'</td><td>'+(e.matrix&&e.matrix[i]!=null?'<b>'+e.matrix[i]+'</b>/10':'-')+'</td><td>'+(done?'<span class="pill L3">Completed</span>':cur?'<span class="pill L2">Next up</span>':'<span class="pill L1">Pending</span>')+'</td></tr>'}).join('')+'</table></div></div>';
 return h}
function addDays(s,n){var d=new Date(s+"T00:00:00");d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function gapBlock(e,gap,nt){var r=e.rating,sc=e.scores;
 if(r==null)return '<div class="alert a">You will get your first rating at your assessment on <b>'+dt(e.nextAssessment)+'</b>. Complete training module 1 before then.</div>';
 if(gap==null)return '<div class="alert g">You are at the top level, L4 Expert. Keep your skill matrix high and mentor your colleagues.</div>';
 var need=gap*3,rows=[["Vehicle repairs",sc.rep,function(s){return "about "+Math.ceil(s/10*RC.repairsForTen)+" repairs"}],["Experience",sc.exp,function(s){return "about "+(Math.ceil(s/10*RC.yearsForTen*2)/2)+" years"}],["Skill matrix",sc.mat,function(s){return "senior average "+s.toFixed(1)}]];
 return '<div class="alert a">Rating now <b>'+r.toFixed(1)+'</b>. You need <b>'+nt+'</b> for '+LV[e.lv+1]+': a gap of <b>'+gap.toFixed(1)+'</b> points.</div><div style="font-size:13px;margin:6px 0">If you improve only one score, it must reach:</div>'+
  '<div class="scroll"><table><tr><th>Score</th><th>Now</th><th>Must reach</th></tr>'+rows.map(function(x){var t=x[1]+need;return '<tr><td>'+x[0]+'</td><td>'+x[1].toFixed(1)+'</td><td>'+(t>10?'<span class="mute">Not enough alone</span>':'<b>'+t.toFixed(1)+'</b> <small class="mute">('+x[2](t)+')</small>')+'</td></tr>'}).join('')+'</table></div>'}

/* ---------- login and shell ---------- */
function loginScreen(){var tabs=[["management","MSIL Management"],["dealer","Dealer"],["employee","Employee"]],hint={management:"Demo: msil / msil@123",dealer:"Demo: D001 / dlr@001",employee:"Demo: E0001 / emp@0001"};
 return '<div class="card" style="max-width:420px;margin:24px auto"><h2 style="font-size:18px">Sign in</h2><div class="tabs" style="padding:0 0 12px">'+tabs.map(function(t){return '<button class="tab'+(loginTab==t[0]?' on':'')+'" onclick="shev.tab(\''+t[0]+'\')">'+t[1]+'</button>'}).join('')+'</div>'+
  '<div class="assump" style="flex-direction:column;align-items:stretch"><label>'+(loginTab=="management"?"User name":loginTab=="dealer"?"Dealership ID":"Staff ID")+'<input id="lu" style="width:100%" autocomplete="username"></label><label>Password<input id="lp" type="password" style="width:100%" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')shev.login()"></label>'+
  '<button class="tab on" onclick="shev.login()">Sign in</button></div>'+(loginErr?'<div class="alert" style="margin-top:10px">'+loginErr+'</div>':'')+(C.demoHints?'<div class="note" style="margin:12px 0 0">'+hint[loginTab]+' (demo only, see README)</div>':'')+'</div>'}
function canGo(s,d,e){if(!session)return false;if(session.role=="management")return true;if(session.role=="dealer")return d==session.d&&s!="home";return s=="emp"&&d==session.d&&e==session.e}
function render(){
 var hd=el("hdr"),ap=el("app");
 if(!session){hd.innerHTML="";ap.innerHTML=loginScreen();return}
 if(session.role=="dealer"&&nav.s=="home")nav={s:"dealer",d:session.d,e:0};
 if(session.role=="employee")nav={s:"emp",d:session.d,e:session.e};
 if(!canGo(nav.s,nav.d,nav.e))nav=session.role=="management"?{s:"home",d:0,e:0}:{s:"dealer",d:session.d,e:0};
 var who=session.role=="management"?"MSIL Management":session.role=="dealer"?DL[session.d].id:DL[session.d].emps[session.e].id;
 var canBack=(session.role=="management"&&nav.s!="home")||(session.role=="dealer"&&nav.s=="emp");
 hd.innerHTML='<div class="hrow"><div><h1>SHEV Skill Readiness</h1><p>Dealer training prototype · launch June 2028 · '+fmt(DL.length)+' dealerships · '+fmt(window.EMPLOYEES.length)+' employees</p></div><div class="who">'+who+'<br><a class="link wl" onclick="shev.logout()">Log out</a></div></div>';
 ap.innerHTML=(canBack?'<div class="row"><button class="tab" onclick="shev.back()">← Back</button></div>':'')+(nav.s=="home"?mgmt():nav.s=="dealer"?dlr(nav.d):emp(nav.d,nav.e))}
window.shev={
 go:function(s,d,e){nav={s:s,d:d||0,e:e||0};render();window.scrollTo(0,0)},
 back:function(){nav=nav.s=="emp"&&session.role!="employee"?{s:"dealer",d:nav.d,e:0}:{s:"home",d:0,e:0};render();window.scrollTo(0,0)},
 q:function(i){selQ=i;render()},
 v:function(key,val){V[key]=Math.max(0,+val||0);render()},
 tab:function(t){loginTab=t;loginErr="";render()},
 login:function(){var u=el("lu").value.trim().toUpperCase(),p=el("lp").value,ok=false,i,j;
  function has(list){return list.some(function(a){return a.user.toUpperCase()==u&&a.pass===p})}
  if(loginTab=="management"){if(has(AU.management)){ok=true;session={role:"management"}}}
  else if(loginTab=="dealer"){if(has(AU.dealer))for(i=0;i<DL.length;i++)if(DL[i].id==u){ok=true;session={role:"dealer",d:i};break}}
  else if(has(AU.employee)){for(i=0;i<DL.length&&!ok;i++)for(j=0;j<DL[i].emps.length;j++)if(DL[i].emps[j].id==u){ok=true;session={role:"employee",d:i,e:j};break}}
  if(!ok){loginErr="Wrong ID or password. "+({management:"Use the user name msil.",dealer:"Dealer IDs look like D001 (password dlr@001).",employee:"Employee IDs look like E0001, 4 digits (password emp@0001)."})[loginTab];render();return}
  loginErr="";nav={s:"home",d:0,e:0};save();render()},
 logout:function(){session=null;save();loginErr="";render()}};
render();
})();
