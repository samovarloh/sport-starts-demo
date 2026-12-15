import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createState, applyAction, settleDemoPayments,viewFor} from './domain.mjs';

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
assert.equal(read('index.html').split('/* domain:start */')[1].split('/* domain:end */')[0].trim(),
 read('domain.mjs').split('\n').slice(1).join('\n').split('export {')[0].trim());
const now=Date.parse('2030-01-01T00:00Z'), state=createState(true,now);
const org='demo:organizer',user='demo:participant';
const act=(action,input,actor=org,time=now)=>applyAction(state,actor,action,input,{demo:true,now:time});
const data={...state.events[0],id:'',region:'41',city:'Петропавловск-Камчатский',
 startDate:'2030-01-08',startTime:'10:00',endDate:'2030-01-09',endTime:'17:00',
 openDate:'2030-01-02',openTime:'12:00',deadline:'2030-01-07',deadlineTime:'08:00',
 capacity:2,documents:'Тестовая ссылка',categories:[{name:'Первая',minAge:18,maxAge:35,sex:'Ж',maxWeight:65,rank:'КМС',price:500}]};
for(const patch of [{city:'Москва'},{endDate:'2030-01-07'},{deadline:'2030-01-08',deadlineTime:'11:00'},{openDate:data.deadline}]){
 assert.throws(()=>act('event',{...data,...patch}));
}
const id=act('event',data);
act('event',{...data,id,title:'Старт'});
act('publish',{id});
assert.throws(()=>act('event',{...data,id},user));
const person={eventId:id,fullName:'Тест Один',birthDate:'2000-01-07',email:'qa@example.com',phone:'+79995550001',category:'Первая',sex:'Ж',weight:55,rank:'КМС'};
const start=now+86400000;
assert.throws(()=>act('register',person,user,start-1));
for(const patch of [{sex:'М'},{rank:'III'},{weight:80},{birthDate:'2015-01-01'}]){
 assert.throws(()=>act('register',{...person,...patch},user,start));
}
const app=act('register',person,user,start);
assert.equal(act('register',person,user,start),app);
act('demo-pay',{id:app},user,start);
act('demo-pay',{id:app},user,start+900);
settleDemoPayments(state,start+1500);
assert.equal(state.applications[0].status,'confirmed');
assert.throws(()=>act('admit',{id:app}));
act('documents',{id:app,link:'https://example.com/doc'},user);
assert.throws(()=>act('admit',{id:app},user));
act('admit',{id:app});
act('event',{...data,id,categories:[{name:'Первая',price:900}]},org,start);
act('register',{...person,fullName:'Тест Два'},org,start);
assert.throws(()=>act('register',{...person,forWard:'yes',fullName:'Тест Три'},org,start));
assert.deepEqual(state.applications.map(x=>x.total),[500,900]);
assert.equal(state.applications[0].invoice.lines[0].amount,500);
assert.equal(state.applications[0].admitted,true);
assert.equal(viewFor(state,user,true).incoming.length,0);
assert.equal(viewFor(state,org,true).incoming.length,2);
assert.equal(state.events.filter(x=>x.id===id).length,1);
console.log('Проверки регистрации, часовых поясов, доступа и оплаты пройдены');
