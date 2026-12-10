/* ===== DATA ASSEMBLER: joins dealers.js + employees.js + training.js and works out each employee's rating.
   To use real data, replace dealers.js and employees.js (same shape). ===== */
(function(){
  var C=window.CONFIG,RC=C.rating;
  function pad(n,l){return String(n).padStart(l,"0")}
  function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1,2)+"-"+pad(d.getDate(),2)}
  var base=C.referenceDate?new Date(C.referenceDate+"T00:00:00"):new Date();base.setHours(0,0,0,0);
  function addDays(n){var d=new Date(base);d.setDate(d.getDate()+n);return iso(d)}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  window.lvOf=function(r){if(r==null)return 0;var l=0;RC.levels.forEach(function(x){if(r>=x.from)l=x.lv});return l};
  window.round1=function(x){return Math.round(x*10)/10};
  // rating = average of repairs score, experience score and skill-matrix score (average of senior ratings per module)
  window.scoreOf=function(emp){
    var rep=clamp(emp.repairs/RC.repairsForTen*10,1,10),exp=clamp(emp.years/RC.yearsForTen*10,1,10),mat=null;
    if(emp.matrix){var s=0,n=0;emp.matrix.forEach(function(m){if(m!=null){s+=m;n++}});if(n)mat=s/n}
    var rating=mat==null?null:round1((rep+exp+mat)/3);
    return {rep:round1(rep),exp:round1(exp),mat:mat==null?null:round1(mat),rating:rating}};
  var sum=0,map={};
  window.DEALERS.forEach(function(d){sum+=d.share});
  var dealers=window.DEALERS.map(function(d){var o={id:d.id,region:d.region,share:d.share/sum,emps:[],c:0,t:0};map[d.id]=o;return o});
  window.EMPLOYEES.forEach(function(e){
    var emp={id:e.id,dealer:e.dealer,role:e.role,years:e.years,repairs:e.repairs,modulesDone:e.modulesDone,matrix:e.matrix,
      matrixDate:e.matrixDaysAgo==null?null:addDays(-e.matrixDaysAgo),nextAssessment:addDays(e.nextAssessmentInDays)};
    var s=window.scoreOf(emp);emp.scores=s;emp.rating=s.rating;emp.lv=window.lvOf(s.rating);
    map[e.dealer].emps.push(emp)});
  dealers.forEach(function(d){
    d.c=d.emps.filter(function(e){return e.rating!=null&&e.rating>=RC.certifiedFrom}).length;
    d.t=d.emps.filter(function(e){return e.rating!=null&&e.rating<RC.certifiedFrom}).length});
  window.DATA={dealers:dealers,today:iso(base)};
})();
