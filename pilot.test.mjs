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

// Age boundary, an unrestricted junior category and a free entry after a paid one.
{
 const db=createState(true,now);
 const run=(action,input,actor=org,at=now)=>applyAction(db,actor,action,input,{demo:true,now:at});
 const draft={...data,capacity:0,documents:'',openDate:'',openTime:'',review:false,
   categories:[{name:'18+',minAge:18,minWeight:50,sex:'Ж',rank:'КМС',price:650},
               {name:'Юниоры',maxAge:17,price:0}]};
 const eventId=run('event',draft);
 run('publish',{id:eventId});
 for(const categories of [[{name:'Один'},{name:' один '}],[{name:'Два',minAge:15,maxAge:12}],[{name:'Три',price:1.5}]]){
   assert.throws(()=>run('event',{...draft,id:eventId,categories}),e=>e.categoryIndex!=null);
 }
 const adult={...person,eventId,category:'18+',birthDate:'2012-01-08',quotedFee:650};
 assert.throws(()=>run('register',{...adult,quotedFee:900}));
 assert.throws(()=>run('register',{...adult,category:'Юниоры',quotedFee:0}));
 const paid=run('register',adult);
 const ward={eventId,category:'Юниоры',birthDate:'2012-01-09',fullName:'Тест Юниор',
   email:person.email,phone:person.phone,forWard:'yes',quotedFee:0};
 assert.throws(()=>run('register',ward,user));
 const free=run('register',ward);
 assert.equal(run('register',ward),free);
 const view=viewFor(db,org,true);
 assert.equal(view.applications[1].total,0);
 assert.equal(view.applications[1].status,'confirmed');
 assert.equal(view.profile.fullName,adult.fullName);
 assert.equal(view.applications[0].payUntil,Date.parse('2030-01-06T20:00Z'));
 assert.throws(()=>run('demo-pay',{id:paid},org,view.applications[0].payUntil));
 run('register',{...ward,eventId:'park-run',forWard:'no',fullName:adult.fullName,birthDate:adult.birthDate,category:'',quotedFee:1200});
 assert.equal(viewFor(db,org,true).profile.rank,'КМС');
 assert.equal(viewFor(db,org,true).profile.weight,55);
 assert.equal(viewFor(db,org,true).profile.sex,'Ж');
 assert.throws(()=>run('event',{...draft,startDate:'2030-01-05',deadline:'2030-01-01',deadlineTime:'09:00'}));
 assert.throws(()=>run('event',{...draft,startTime:'',endDate:draft.startDate,endTime:'15:00',deadline:draft.startDate,deadlineTime:'16:00'}));
}
console.log('Проверки возрастных границ, категорий, профиля и сроков пройдены');

// A typed sport belongs to the event. Only built-in sports have a reference ID.
{
 const db=createState(true,now);
 const run=(action,input)=>applyAction(db,org,action,input,{demo:true,now});
 for(const sport of ['   ','а'.repeat(81),null,42])assert.throws(()=>run('event',{...data,sport}));
 const id=run('event',{...data,sport:'  лёгкая   АТЛЕТИКА '});
 const event=()=>db.events.find(e=>e.id===id);
 assert.equal(event().sport,'Лёгкая атлетика');
 assert.ok(event().sportId>0);
 run('event',{...data,id,sport:'  Снежный   футгольф  '});
 assert.equal(event().sportId,null);
 assert.ok(!viewFor(db,user,true).calendar.some(item=>item.id===id));
 run('publish',{id});
 assert.equal(viewFor(db,user,true).calendar.find(item=>item.id===id).sport,'Снежный футгольф');
}
