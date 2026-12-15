// End-to-end test against a private, disposable SQLite database. Run with Node 24.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createState} from './domain.mjs';

const dir=await mkdtemp(join(tmpdir(),'echamps-'));
const script=fileURLToPath(new URL('./server.mjs',import.meta.url));
let server,base;
async function start(){
  server=spawn(process.execPath,[script],{
    env:{...process.env,PORT:'0',ECHAMPS_DB:join(dir,'test.sqlite')},
    stdio:['ignore','pipe','inherit']
  });
  const firstLine=await Promise.race([
    once(server.stdout,'data').then(([chunk])=>String(chunk)),
    once(server,'exit').then(()=>{throw Error('Сервер остановился до начала теста.')})
  ]);
  base=firstLine.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(base);
}
async function stop(){
  if(!server||server.exitCode!==null||server.signalCode)return;
  const closed=once(server,'exit');
  server.kill();
  await closed;
}
async function request(path,token,body){
  const res=await fetch(base+'/api/'+path,{
    method:body?'POST':'GET',
    headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(6000)
  });
  return {status:res.status,...await res.json()}
}
const session=actor=>request('session',null,{actor}).then(r=>r.token);
const action=(token,action,input)=>request('action',token,{action,input});
const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
try{
  await start();
  const org=await session('demo:organizer'),participant=await session('demo:participant');
  const draft=await action(org,'event',{
    ...createState(true).events[0],id:'',region:'77',capacity:1,startDate:day(10),deadline:day(9),
    title:'Проверка последнего места',categories:[{name:'Дистанция 5 км',price:300}]
  });
  assert.equal(draft.status,200);
  assert.equal((await action(participant,'publish',{id:draft.id})).status,403);
  assert.equal((await action(org,'publish',{id:draft.id})).status,200);
  const fields={birthDate:'2000-02-29',category:'Дистанция 5 км',phone:'+79995550001',
    email:'test@example.com',eventId:draft.id,quotedFee:300};
  const people=[{...fields,fullName:'Тест Первый'},{...fields,fullName:'Тест Второй',forWard:'yes'}];
  const actors=[participant,org];
  const attempts=await Promise.all(actors.map((token,i)=>action(token,'register',people[i])));
  assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);
  const winner=attempts.findIndex(r=>r.status===200),token=actors[winner];
  const id=attempts[winner].id;
  assert.equal((await action(token,'register',people[winner])).id,id);
  const view=await request('state',org);
  assert.equal(view.incoming.length,1);
  assert.equal(view.calendar.find(e=>e.id===draft.id).remaining,0);
  assert.equal((await request('state',participant)).incoming.length,0);
  const payments=await Promise.all([1,2].map(()=>action(token,'demo-pay',{id})));
  assert.ok(payments.every(p=>p.id===id&&p.view.applications.length===1));
  assert.equal(payments[0].view.applications[0].status,'checking');
  await stop();
  await start();
  const until=Date.now()+6000;
  let row;
  do{
    row=(await request('state',org)).incoming[0];
    if(row.status==='confirmed')break;
    await new Promise(resolve=>setTimeout(resolve,150));
  }while(Date.now()<until);
  assert.equal(row.status,'confirmed');
  assert.equal(row.invoice.id,id);
  assert.deepEqual(row.invoice.lines,[{title:'Дистанция 5 км',amount:300}]);
  assert.equal((await request('state',org)).incoming.length,1);
  console.log('SQLite: последнее место, повторная заявка, оплата и перезапуск проверены');
}finally{
  await stop();
  await rm(dir,{recursive:true,force:true})
}
