import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { AppError, applyAction, createState, demoActors, settleDemoPayments, venueUri, viewFor } from './domain.mjs';

const port = Number(process.env.PORT ?? 3000);
const host = '127.0.0.1';
const dbPath = resolve(process.env.ECHAMPS_DB ?? fileURLToPath(new URL('./data/demo.sqlite', import.meta.url)));
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const suggestKey=process.env.YANDEX_SUGGEST_KEY;
const geocoderKey=process.env.YANDEX_GEOCODER_KEY;
const mapOptions=[suggestKey&&'suggest',geocoderKey&&'point'].filter(Boolean).join(' ');
const servedHtml = html.replace('</head>', `<meta name="echamps-storage" content="sqlite">
<meta name="echamps-yandex" content="${mapOptions}">
</head>`);
mkdirSync(dirname(dbPath), { recursive: true, mode: 0o700 });
const db = new DatabaseSync(dbPath);
db.exec(`
  PRAGMA busy_timeout = 5000;
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS app_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
`);
const readState = db.prepare('SELECT data FROM app_state WHERE id = 1');
const initialize = db.prepare('INSERT OR IGNORE INTO app_state VALUES (1, ?)');
const writeState = db.prepare('UPDATE app_state SET data = ? WHERE id = 1');

if (process.argv[2] === '--import') {
  if (!process.argv[3]) throw new Error('Укажите путь к JSON-файлу, скачанному из миниаппа.');
  const backup = JSON.parse(readFileSync(process.argv[3], 'utf8'));
  const state = backup.data;
  if (backup.format !== 'echamps-max-demo-v1' ||
      !['users', 'organizations', 'events', 'applications'].every(key => Array.isArray(state?.[key])) ||
      !demoActors.every(actor => state.users.some(user => user?.id === actor.id))) {
    throw new Error('Файл не является резервной копией этой демоверсии.');
  }
  if (!initialize.run(JSON.stringify(state)).changes)
    throw new Error('База уже содержит данные. Для импорта укажите новый файл в ECHAMPS_DB.');
  console.log('Данные перенесены в ' + dbPath);
  db.close();
  process.exit(0);
}
initialize.run(JSON.stringify(createState(true)));

function transaction(update) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const { data } = readState.get();
    const state = JSON.parse(data);
    settleDemoPayments(state, Date.now());
    const result = update(state);
    const next = JSON.stringify(state);
    if (next !== data) writeState.run(next);
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const hash = token => createHash('sha256').update(token).digest('hex');
const findSession = db.prepare('SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?');
const storeSession = db.prepare('INSERT INTO sessions VALUES (?, ?, ?)');
const clearSessions = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');

function actorFor(req) {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization ?? '')?.[1];
  const session = token && findSession.get(hash(token), Date.now());
  if (!session) throw new AppError('Сессия истекла. Откройте приложение заново.', 401);
  return session.user_id;
}

async function bodyOf(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? ''))
    throw new AppError('Ожидаются данные в формате JSON.', 415);
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 512 * 1024) {
      req.resume();
      throw new AppError('Данные формы слишком большие.', 413);
    }
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    return data;
  } catch {
    throw new AppError('Проверьте данные формы.');
  }
}

function respond(res, status, content, mime = 'application/json; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': mime,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY'
  });
  res.end(mime.startsWith('application/json') ? JSON.stringify(content) : content);
}

// Only the fixed Yandex endpoints below can receive a configured key.
// Do not persist the Geocoder response or send the secret to the browser.
async function places(input) {
  let endpoint,params;
  if (input.uri && geocoderKey && venueUri(input.uri)) {
    endpoint='https://geocode-maps.yandex.ru/v1';
    params={apikey:geocoderKey,uri:input.uri,format:'json',lang:'ru_RU',results:1};
  } else if (suggestKey && typeof input.text==='string' && input.text.trim().length>=3 && input.text.length<=300) {
    endpoint='https://suggest-maps.yandex.ru/v1/suggest';
    params={apikey:suggestKey,text:input.text,print_address:1,lang:'ru',results:5,attrs:'uri'};
  } else {
    throw new AppError('Проверьте адрес и настройки карт.');
  }
  try {
    const response=await fetch(endpoint+'?'+new URLSearchParams(params),{
      signal:AbortSignal.timeout(4500),redirect:'error'
    });
    if(!response.ok)throw Error();
    const data=await response.json();
    if(params.text){
      return {results:(data.results||[]).slice(0,5).map(({address,uri})=>({
        address:{formatted_address:address?.formatted_address},uri:venueUri(uri)
      }))};
    }
    const position=data.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject?.Point?.pos;
    const [lon,lat]=position.trim().split(/\s+/).map(Number);
    if(!(Math.abs(lon)<=180 && Math.abs(lat)<=90))throw Error();
    return {lon,lat};
  } catch {
    throw new AppError('Яндекс Карты временно недоступны.',502);
  }
}

const server = createServer(async (req, res) => {
  try {
    const actualPort = server.address().port;
    const hosts = new Set([host + ':' + actualPort, 'localhost:' + actualPort]);
    const origin = req.headers.origin;
    if (!hosts.has(req.headers.host) || (origin && origin !== 'http://' + req.headers.host))
      throw new AppError('Откройте приложение по локальному адресу.', 403);
    const { pathname } = new URL(req.url, 'http://' + host);
    if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html'))
      return respond(res, 200, servedHtml, 'text/html; charset=utf-8');
    if (req.method === 'POST' && pathname === '/api/session') {
      const { actor } = await bodyOf(req);
      if (!demoActors.some(user => user.id === actor))
        throw new AppError('Выберите тестовый профиль.', 401);
      const token = randomBytes(32).toString('hex');
      clearSessions.run(Date.now());
      storeSession.run(hash(token), actor, Date.now() + 8 * 60 * 60 * 1000);
      return respond(res, 200, { token });
    }
    if (req.method === 'GET' && pathname === '/api/state') {
      const actor = actorFor(req);
      return respond(res, 200, transaction(state => viewFor(state, actor, true)));
    }
    if (req.method === 'POST' && pathname === '/api/places' && mapOptions) {
      actorFor(req);
      return respond(res, 200, await places(await bodyOf(req)));
    }
    if (req.method === 'POST' && pathname === '/api/action') {
      const actor = actorFor(req);
      const { action, input } = await bodyOf(req);
      const result = transaction(state => {
        const id = applyAction(state, actor, action, input, { demo: true });
        return { id, view: viewFor(state, actor, true) };
      });
      return respond(res, 200, result);
    }
    throw new AppError('Страница не найдена.', 404);
  } catch (error) {
    if (error instanceof AppError) return respond(res, error.status, { error: error.message });
    console.error(error);
    respond(res, 500, { error: 'Ошибка локальной базы. Попробуйте ещё раз.' });
  }
});
server.listen(port, host, () => {
  console.log('e-Champs: http://' + host + ':' + server.address().port);
  console.log('SQLite: ' + dbPath);
});
