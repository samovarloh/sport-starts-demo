// This block also runs in the standalone HTML. Keep it in sync with index.html.
var ms=["\u0411\u0435\u0433","\u041F\u043B\u0430\u0432\u0430\u043D\u0438\u0435","\u0422\u0435\u043D\u043D\u0438\u0441","\u0412\u0435\u043B\u043E\u0441\u043F\u043E\u0440\u0442","\u0415\u0434\u0438\u043D\u043E\u0431\u043E\u0440\u0441\u0442\u0432\u0430","\u0414\u0440\u0443\u0433\u043E\u0439 \u0441\u043F\u043E\u0440\u0442"],ei=[{id:"demo:participant",fullName:"\u0410\u043B\u0435\u043A\u0441\u0430\u043D\u0434\u0440\u0430 \u0412\u043E\u043B\u043A\u043E\u0432\u0430"},{id:"demo:organizer",fullName:"\u041C\u0438\u0445\u0430\u0438\u043B \u041E\u0440\u043B\u043E\u0432"}],Ov=150,Ab={awaiting:"\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u043E\u043F\u043B\u0430\u0442\u044B",checking:"\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C \u043E\u043F\u043B\u0430\u0442\u0443",confirmed:"\u0423\u0447\u0430\u0441\u0442\u0438\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u043E"},_t=class extends Error{constructor(e,n=400){super(e),this.status=n}};const moscowDay=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Moscow"});function Bl(t=Date.now()){return moscowDay.format(t)}
function Eb(t,e){let n=new Date(Bl(e)+"T12:00:00Z");return n.setUTCDate(n.getUTCDate()+t),n.toISOString().slice(0,10)}
function rl(t,e,n,l=!1){if(typeof t!="string"||t.trim().length>n||!l&&!t.trim())throw new _t("\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u043E\u043B\u0435 \xAB"+e+"\xBB (\u0434\u043E "+n+" \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432).");return t.trim()}
function Mv(t){if(typeof t!="string"||!/^\d{4}-\d{2}-\d{2}$/.test(t))return!1;let e=Date.parse(t+"T00:00:00Z");return Number.isFinite(e)&&new Date(e).toISOString().slice(0,10)===t}
function Nb(t,e){let n=rl(t.fullName,"\u0424\u0418\u041E",120),l=rl(t.phone,"\u0422\u0435\u043B\u0435\u0444\u043E\u043D",32),a=rl(t.email,"\u042D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u0430\u044F \u043F\u043E\u0447\u0442\u0430",160),i=l.replace(/\D/g,"");if(!/^\+?[0-9 ()-]+$/.test(l)||i.length<10||i.length>15)throw new _t("\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0442\u0435\u043B\u0435\u0444\u043E\u043D \u0441 \u043A\u043E\u0434\u043E\u043C \u0441\u0442\u0440\u0430\u043D\u044B.");if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a))throw new _t("\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0430\u0434\u0440\u0435\u0441 \u044D\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u043D\u043E\u0439 \u043F\u043E\u0447\u0442\u044B.");if(!Mv(t.birthDate)||t.birthDate>Bl(e)||t.birthDate<"1900-01-01")throw new _t("\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0434\u0430\u0442\u0443 \u0440\u043E\u0436\u0434\u0435\u043D\u0438\u044F.");return{fullName:n,phone:l,email:a,birthDate:t.birthDate}}
function D3(t,{id:e,fullName:n}){t.users.some(l=>l.id===e)||t.users.push({id:e,fullName:n,email:"",phone:"",birthDate:""})}
function wb(t=!1,e=Date.now()){let n={users:[],organizations:[],events:[],applications:[]};if(!t)return n;ei.forEach(i=>D3(n,i));let l=ei[1].id;n.organizations.push({id:"club",ownerId:l,name:"\u0421\u0442\u0430\u0440\u0442\u043E\u0432\u044B\u0439 \u043A\u043B\u0443\u0431",city:"\u041C\u043E\u0441\u043A\u0432\u0430",description:"\u0421\u0435\u0440\u0438\u044F \u043B\u044E\u0431\u0438\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0445 \u0441\u0442\u0430\u0440\u0442\u043E\u0432."});let a=[{id:"park-run",title:"\u041F\u0430\u0440\u043A\u0440\u0430\u043D \u0432 \u041B\u0443\u0436\u043D\u0438\u043A\u0430\u0445",sport:"\u0411\u0435\u0433",city:"\u041C\u043E\u0441\u043A\u0432\u0430",venue:"\u041B\u0443\u0436\u043D\u0438\u043A\u0438, \u0421\u0435\u0432\u0435\u0440\u043D\u043E\u0435 \u0441\u043F\u043E\u0440\u0442\u0438\u0432\u043D\u043E\u0435 \u044F\u0434\u0440\u043E",days:8,price:1200,description:"\u0414\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u0438 5 \u0438 10 \u043A\u043C \u043F\u043E \u043D\u0430\u0431\u0435\u0440\u0435\u0436\u043D\u043E\u0439. \u041F\u043E\u0434\u0445\u043E\u0434\u0438\u0442 \u0434\u043B\u044F \u043F\u0435\u0440\u0432\u043E\u0433\u043E \u0441\u0442\u0430\u0440\u0442\u0430 \u0438 \u0434\u043B\u044F \u0442\u0435\u0445, \u043A\u0442\u043E \u0445\u043E\u0447\u0435\u0442 \u0443\u043B\u0443\u0447\u0448\u0438\u0442\u044C \u043B\u0438\u0447\u043D\u044B\u0439 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442."},{id:"pool-cup",title:"\u041A\u0443\u0431\u043E\u043A \u0432\u043E\u0434\u044B",sport:"\u041F\u043B\u0430\u0432\u0430\u043D\u0438\u0435",city:"\u0421\u0430\u043D\u043A\u0442-\u041F\u0435\u0442\u0435\u0440\u0431\u0443\u0440\u0433",venue:"\u0411\u0430\u0441\u0441\u0435\u0439\u043D \xAB\u041D\u0435\u0432\u0441\u043A\u0430\u044F \u0432\u043E\u043B\u043D\u0430\xBB",days:15,price:1800,description:"\u041B\u044E\u0431\u0438\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0435 \u0437\u0430\u043F\u043B\u044B\u0432\u044B \u043D\u0430 50 \u0438 100 \u043C\u0435\u0442\u0440\u043E\u0432 \u0432\u043E\u043B\u044C\u043D\u044B\u043C \u0441\u0442\u0438\u043B\u0435\u043C. \u0414\u043B\u044F \u0443\u0447\u0430\u0441\u0442\u043D\u0438\u043A\u043E\u0432 \u043F\u0440\u0435\u0434\u0443\u0441\u043C\u043E\u0442\u0440\u0435\u043D\u044B \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0435 \u0434\u043E\u0440\u043E\u0436\u043A\u0438 \u0434\u043B\u044F \u0440\u0430\u0437\u043C\u0438\u043D\u043A\u0438."},{id:"weekend-court",title:"\u0422\u0443\u0440\u043D\u0438\u0440 \u0432\u044B\u0445\u043E\u0434\u043D\u043E\u0433\u043E \u0434\u043D\u044F",sport:"\u0422\u0435\u043D\u043D\u0438\u0441",city:"\u041A\u0430\u0437\u0430\u043D\u044C",venue:"\u0410\u043A\u0430\u0434\u0435\u043C\u0438\u044F \u0442\u0435\u043D\u043D\u0438\u0441\u0430",days:22,price:2400,description:"\u041E\u0434\u0438\u043D\u043E\u0447\u043D\u044B\u0439 \u0442\u0443\u0440\u043D\u0438\u0440 \u0434\u043B\u044F \u0432\u0437\u0440\u043E\u0441\u043B\u044B\u0445 \u043B\u044E\u0431\u0438\u0442\u0435\u043B\u0435\u0439. \u0424\u043E\u0440\u043C\u0430\u0442 \u0438 \u0432\u0440\u0435\u043C\u044F \u043F\u0435\u0440\u0432\u043E\u0433\u043E \u043C\u0430\u0442\u0447\u0430 \u043E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0442\u043E\u0440 \u0443\u0442\u043E\u0447\u043D\u0438\u0442 \u043F\u0435\u0440\u0435\u0434 \u0441\u0442\u0430\u0440\u0442\u043E\u043C."},{id:"volga-ride",title:"\u0412\u0435\u043B\u043E\u0437\u0430\u0435\u0437\u0434 \u043F\u043E \u0412\u043E\u043B\u0433\u0435",sport:"\u0412\u0435\u043B\u043E\u0441\u043F\u043E\u0440\u0442",city:"\u041D\u0438\u0436\u043D\u0438\u0439 \u041D\u043E\u0432\u0433\u043E\u0440\u043E\u0434",venue:"\u041D\u0438\u0436\u043D\u0435\u0432\u043E\u043B\u0436\u0441\u043A\u0430\u044F \u043D\u0430\u0431\u0435\u0440\u0435\u0436\u043D\u0430\u044F",days:29,price:1500,description:"\u041C\u0430\u0440\u0448\u0440\u0443\u0442 \u0432\u0434\u043E\u043B\u044C \u0412\u043E\u043B\u0433\u0438 \u0434\u043B\u044F \u043B\u044E\u0431\u0438\u0442\u0435\u043B\u0435\u0439 \u0448\u043E\u0441\u0441\u0435\u0439\u043D\u044B\u0445 \u0432\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434\u043E\u0432. \u0428\u043B\u0435\u043C \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u0435\u043D."}];return n.events=a.map(({days:i,...u})=>({...u,organizationId:"club",status:"published",startDate:Eb(i,e),deadline:Eb(i-1,e)})),n}
function zv(data, now, original) {
  const poster = data.poster ?? original?.poster ?? "";
  if (typeof poster !== "string" || poster.length > 360000 || (poster && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(poster)))
    throw new _t("Выберите корректное изображение.");
  const today = Bl(now);
  const published = original?.status === "published";
  if (!ms.includes(data.sport)) throw new _t("Выберите вид спорта.");
  if (!Mv(data.startDate) || (data.startDate < today && !(published && data.startDate === original.startDate)))
    throw new _t("Укажите дату старта начиная с сегодняшнего дня.");
  const startTime = data.startTime ?? original?.startTime ?? "";
  if (typeof startTime !== "string" || (startTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)))
    throw new _t("Проверьте время старта.");
  if (!Mv(data.deadline) || data.deadline > data.startDate ||
      (data.deadline < today && !(published && data.deadline === original.deadline)))
    throw new _t("Проверьте срок регистрации. Он не может быть позже старта.");
  if (!Number.isSafeInteger(data.price) || data.price < 0 || data.price > 1000000)
    throw new _t("Укажите взнос от 0 до 1 000 000 ₽ целым числом.");
  return {
    title: rl(data.title, "Название соревнования", 110),
    sport: data.sport, city: rl(data.city, "Город", 80),
    venue: rl(data.venue, "Место проведения", 180),
    startDate: data.startDate, startTime, deadline: data.deadline, poster,
    crop: Math.min(100, Math.max(0, Number(data.crop ?? original?.crop ?? 50) || 0)),
    price: data.price, description: rl(data.description, "Описание", 1200)
  };
}
function Hc(event, now = Date.now()) {
  if (event.status !== "published" || event.deadline < Bl(now)) return false;
  return !event.startTime || now < Date.parse(event.startDate + "T" + event.startTime + ":00+03:00");
}
function zb(t,e){for(let n of t.applications)n.status==="checking"&&n.paymentReadyAt<=e&&(n.status="confirmed",delete n.paymentReadyAt)}
function Ob(t,e){return t.organizations.filter(n=>n.ownerId===e)}
function xb(t,e,n){if(n&&t.organizations.some(l=>l.id===n.organizationId&&l.ownerId===e))throw new _t("\u041D\u0430 \u0441\u0432\u043E\u0451 \u043C\u0435\u0440\u043E\u043F\u0440\u0438\u044F\u0442\u0438\u0435 \u043D\u0435\u043B\u044C\u0437\u044F \u043F\u043E\u0434\u0430\u0442\u044C \u0437\u0430\u044F\u0432\u043A\u0443.",403)}
function Rv(t,e,n){let l=t.users.find(s=>s.id===e);if(!l)throw new _t("\u0412\u043E\u0439\u0434\u0438\u0442\u0435 \u0432 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435.",401);let a=Ob(t,e),i=new Set(a.map(s=>s.id)),u=new Map(t.organizations.map(s=>[s.id,s.name])),c=({organizationId:s,...v})=>({...v,organizationName:u.get(s),isMine:i.has(s)}),r=t.events.filter(s=>i.has(s.organizationId)),o=new Set(r.map(s=>s.id)),m=t.applications.filter(s=>s.userId===e);
// Event details follow the current calendar. Payment values belong to the application.
const byEventId = new Map(t.events.map(event => [event.id, event]));
function f({userId, paymentReadyAt, ...application}) {
  const event = byEventId.get(application.eventId);
  if (!event) return application;
  return {...application, eventTitle: event.title, city: event.city, venue: event.venue,
    startDate: event.startDate, startTime: event.startTime};
}
return{demo:n,profile:l,organizations:a,insuranceFee:n?Ov:0,calendar:t.events.filter(s=>s.status==="published").map(c),managedEvents:r.map(c),applications:m.map(f),incoming:t.applications.filter(s=>o.has(s.eventId)).map(f)}}
function Mb(t,e,n,l,{demo:a=!1,now:i=Date.now()}={}){let u=t.users.find(c=>c.id===e);if(!u)throw new _t("\u0412\u043E\u0439\u0434\u0438\u0442\u0435 \u0432 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435.",401);if(!l||typeof l!="object"||Array.isArray(l))throw new _t("\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0444\u043E\u0440\u043C\u044B.");switch(n){
  case "comment": {
    if (!registered(u)) throw new _t("Заполните профиль.",403);
    const event = t.events.find(item => item.id === l.eventId && item.status === "published");
    if (!event) throw new _t("Мероприятие недоступно.",404);
    const comment = {id:ecDemoId(), author:u.fullName, createdAt:i, text:rl(l.text,"Комментарий",1000)};
    (event.comments ??= []).push(comment);
    return comment.id;
  }
  case"profile":return Object.assign(u,Nb(l,i)),null;case"organization":{let c={id:ecDemoId(),ownerId:e,name:rl(l.name,"\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0446\u0438\u0438",110),city:rl(l.city,"\u0413\u043E\u0440\u043E\u0434",80),description:rl(l.description,"\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435",400,!0)};return t.organizations.push(c),c.id}case"event":case"publish":{let c=Ob(t,e);if(!c.length)throw new _t("\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0441\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u043E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0446\u0438\u044E.",403);let r=t.events.find(f=>f.id===l.id&&c.some(s=>s.id===f.organizationId));if(l.id&&!r)throw new _t("\u0421\u043E\u0440\u0435\u0432\u043D\u043E\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",404);if(n==="publish"){if(!r)throw new _t("\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A \u043F\u0435\u0440\u0435\u0434 \u043F\u0443\u0431\u043B\u0438\u043A\u0430\u0446\u0438\u0435\u0439.");return r.status==="draft"&&(zv(r,i),r.status="published"),r.id}
        if (r) {
          if (l.organizationId != null && l.organizationId !== r.organizationId)
            throw new _t("Организацию мероприятия изменить нельзя.", 409);
          const changes = zv(l, i, r);
          Object.assign(r, changes);
          return r.id;
        }
        let o=l.organizationId??(c.length===1?c[0].id:null);if(!o)throw new _t("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0446\u0438\u044E \u0434\u043B\u044F \u0441\u043E\u0440\u0435\u0432\u043D\u043E\u0432\u0430\u043D\u0438\u044F.");if(!c.some(f=>f.id===o))throw new _t("\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043E\u0434\u043D\u0443 \u0438\u0437 \u0441\u0432\u043E\u0438\u0445 \u043E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0446\u0438\u0439.",403);let m={...zv(l,i),id:ecDemoId(),organizationId:o,status:"draft"};return t.events.push(m),m.id}case"register":{let c=t.events.find(b=>b.id===l.eventId);xb(t,e,c);let r=t.applications.find(b=>b.eventId===l.eventId&&b.userId===e);if(r)return r.id;if(!c||!Hc(c,i))throw new _t("\u041F\u0440\u0438\u0451\u043C \u0437\u0430\u044F\u0432\u043E\u043A \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D.",409);let o=Nb(l,i),f=a&&l.insurance===!0?Ov:0,s=c.price+f,v={id:ecDemoId(),userId:e,eventId:c.id,eventTitle:c.title,startDate:c.startDate,city:c.city,participant:o,fee:c.price,insuranceFee:f,total:s,status:s===0?"confirmed":"awaiting"};return Object.assign(u,o),t.applications.push(v),v.id}case"demo-insurance":case"demo-pay":{if(!a)throw new _t("\u0422\u0435\u0441\u0442\u043E\u0432\u0430\u044F \u043E\u043F\u043B\u0430\u0442\u0430 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430 \u0432 \u0434\u0435\u043C\u043E\u0440\u0435\u0436\u0438\u043C\u0435.",403);let c=t.applications.find(o=>o.id===l.id&&o.userId===e);if(!c)throw new _t("\u0417\u0430\u044F\u0432\u043A\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430.",404);if(c.status!=="awaiting")return c.id;let r=t.events.find(o=>o.id===c.eventId);if(xb(t,e,r),!r||!Hc(r,i))throw new _t("\u0421\u0440\u043E\u043A \u043E\u043F\u043B\u0430\u0442\u044B \u044D\u0442\u043E\u0439 \u0437\u0430\u044F\u0432\u043A\u0438 \u0438\u0441\u0442\u0451\u043A.",409);return n==="demo-insurance"?(c.insuranceFee=l.insurance===!0?Ov:0,c.total=c.fee+c.insuranceFee,c.total===0&&(c.status="confirmed")):(c.status="checking",c.paymentReadyAt=i+1400),c.id}default:throw new _t("\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E.",404)}}
function ecDemoId(){
 if(typeof crypto.randomUUID==="function")return crypto.randomUUID();
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
 return Array.from(bytes,(b,i)=>([4,6,8,10].includes(i)?"-":"")+b.toString(16).padStart(2,"0")).join("");
}
function registered(profile) {
  return Boolean(profile?.fullName && profile.phone && profile.email && profile.birthDate);
}

export { wb as createState, ei as demoActors, _t as AppError, Mb as applyAction, zb as settleDemoPayments, Rv as viewFor };
