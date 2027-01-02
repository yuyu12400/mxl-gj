function getRelationship(db,aType,aId,bType,bId){
  if(!db.relationships) return null;
  const direct=db.relationships.find(x=>x.aType===aType&&x.aId===aId&&x.bType===bType&&x.bId===bId);
  if(direct) return direct.label;
  const rev=db.relationships.find(x=>x.bidir&&x.aType===bType&&x.aId===bId&&x.bType===aType&&x.bId===aId);
  return rev?rev.label:null;
}
function build(character,db,autoLabel){
  let prompt="";
  const _relCharId=character.originalCharId||character.id;
  const _relM=getRelationship(db,"user","self","char",_relCharId);
  let _relA=autoLabel||"";
  const _relNow=String(_relM||_relA||"").trim();
  if(_relNow){prompt+="【角色关系·既定事实】你和 TA 的关系："+_relNow+"。\n";}
  return prompt;
}
const t=[];
const db1={relationships:[{aType:"user",aId:"self",bType:"char",bId:"c1",label:"恋人"}]};
t.push(["direct", build({id:"c1"},db1,"").includes("恋人")]);
const db2={relationships:[{aType:"char",aId:"c1",bType:"user",bId:"self",bidir:true,label:"夫妻"}]};
t.push(["bidir", build({id:"c1"},db2,"").includes("夫妻")]);
const db3={relationships:[]};
t.push(["auto", build({id:"c1"},db3,"恋人").includes("恋人")]);
t.push(["empty", build({id:"c1"},db3,"")===""]);
const db4={relationships:[{aType:"user",aId:"self",bType:"char",bId:"c1",label:"朋友"}]};
t.push(["manual wins", build({id:"c1"},db4,"恋人").includes("朋友")]);
t.push(["maskid", build({id:"m1",originalCharId:"c1"},db1,"").includes("恋人")]);
let bad=0;t.forEach(([n,ok])=>{if(!ok)bad++;console.log((ok?"PASS":"FAIL")+" "+n)});
console.log("total",t.length,"fail",bad);
