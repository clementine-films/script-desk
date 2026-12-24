// SD6 · a live share link to a Shot Plot plan, brought up to date by whoever may edit the plan. The rules asked directly, no app in between.
// OLD=1: on the rules before it, only the checks marked + may fail.
import { ok, done } from './lib.mjs';
const N = 'projects/clementine-films/databases/(default)/documents', B = 'http://127.0.0.1:8080/v1/' + N; const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const tok = uid => uid === 'admin' ? 'owner' : uid ? `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, aud: 'clementine-films', iss: 'https://securetoken.google.com/clementine-films', iat: 1, exp: 9999999999, email: uid + '@t.dev', email_verified: true, firebase: { sign_in_provider: 'password', identities: {} } })}.` : null;
const toF = v => v === null ? { nullValue: null } : Array.isArray(v) ? { arrayValue: { values: v.map(toF) } } : typeof v === 'object' ? { mapValue: { fields: F(v) } } : typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : { integerValue: String(v) };
const F = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, toF(x)]));
const H = u => Object.assign({ 'Content-Type': 'application/json' }, tok(u) ? { Authorization: 'Bearer ' + tok(u) } : {});
// every write goes through commit, as the app's do; a refusal has to be PERMISSION_DENIED, not some other fault
const commit = async (u, ws) => { const r = await fetch(B + ':commit', { method: 'POST', headers: H(u), body: JSON.stringify({ writes: ws }) }); if (r.ok) return true; const t = await r.text(); if (!/PERMISSION_DENIED|Unauthorized/i.test(t)) throw new Error('not a refusal: ' + t.slice(0, 400)); return false; };
const W = (p, o, mask) => Object.assign({ update: { name: `${N}/${p}`, fields: F(o) } }, mask ? { updateMask: { fieldPaths: mask } } : {}); const D = p => ({ delete: `${N}/${p}` });
const up = (u, p, o) => commit(u, [W(p, o, Object.keys(o))]), set = (u, p, o) => commit(u, [W(p, o)]), del = (u, p) => commit(u, [D(p)]);
const read = async (u, p) => (await fetch(`${B}/${p}`, { headers: H(u) })).ok;
const list = async (u, f, v) => { const r = await fetch(`${B}:runQuery`, { method: 'POST', headers: H(u), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'shares' }], where: { fieldFilter: { field: { fieldPath: f }, op: 'EQUAL', value: toF(v) } } } }) }); return r.ok && !(await r.clone().json())[0]?.error; };
const T = Date.now(), id = x => x + T; const O = id('own'), E = id('ed'), C = id('com'), V = id('view'), X = id('out'), TO = id('tOwn'), TE = id('tEd'), TC = id('tCom'), GO = id('gOwn'), M = id('maker');
// three productions, six plans each, the plan always last: the most the rule can be asked to read and compare
const P = [1, 2, 3].map(n => id('prod' + n)), plan = id('plan'), tp = id('team'); const mem = (a, ed) => ({ r: 'x', b: true, a: { seq: a }, ed, s: {} });
const sp = (last, by) => [1, 2, 3, 4, 5].map(n => ({ id: 'other' + n, by: 'someone' })).concat([{ id: last, by }]);
const prod = (own, mm, s) => ({ creator: own, owners: [own], memberIds: [own, ...Object.keys(mm)], members: Object.assign({ [own]: { r: 'o' } }, mm), settings: { sp: s } });
const people = { [E]: mem('e', ['sched', 'seq']), [C]: mem('c', []), [V]: mem('v', []) };
await set('admin', 'productions/' + P[0], prod('n1', {}, sp(plan, O))); await set('admin', 'productions/' + P[1], prod('n2', {}, sp(plan, O))); await set('admin', 'productions/' + P[2], prod(GO, people, sp(plan, O)));
await set('admin', `users/${O}/shotplot-link/${plan}`, { grove: P });
const TP = [4, 5, 6].map(n => id('prod' + n)); await set('admin', 'productions/' + TP[0], prod('n1', {}, sp('t_' + tp, TO))); await set('admin', 'productions/' + TP[1], prod('n2', {}, sp('t_' + tp, TO))); await set('admin', 'productions/' + TP[2], prod(GO, people, sp('t_' + tp, TO)));
await set('admin', 'projects/' + tp, { title: 'T', owners: [TO], memberIds: [TO, TE, TC, M], members: { [TO]: { sd: 'o' }, [TE]: { sd: 'v', sp: 'e' }, [TC]: { sd: 'e', sp: 'c' }, [M]: { sd: 'e', sp: 'v' } }, grove: TP });
const link = (own, project, x) => Object.assign({ owner: own, tool: 'shotplot', project, title: 'A', for: '', by: '', off: false, expiresMs: 0, v: 2, n: 1, im: [], h: 'a', rev: 1, created: 1, updated: 1 }, x);
let k = 0; const mk = async (own, project, x) => { const s = id('s' + (k++) + '_'); await set('admin', 'shares/' + s, link(own, project, x)); await set('admin', `shares/${s}/parts/0`, { j: 'x' }); return s; };
const NEW = { title: 'B', n: 2, im: ['i1'], h: 'b', rev: 2, updated: 2, v: 2 };
// what Shot Plot sends: a new picture first, then the link and its pieces together, then the pieces no longer needed
const send = async (u, s) => await set(u, `shares/${s}/parts/i_a`, { j: 'p' }) && await commit(u, [W('shares/' + s, NEW, Object.keys(NEW)), W(`shares/${s}/parts/0`, { j: 'y' }), W(`shares/${s}/parts/1`, { j: 'y' })]) && await del(u, `shares/${s}/parts/1`) && await del(u, `shares/${s}/parts/i_a`);
const none = async (u, s) => { const r = [await up(u, 'shares/' + s, { rev: 9 }), await set(u, `shares/${s}/parts/0`, { j: 'z' }), await set(u, `shares/${s}/parts/9`, { j: 'z' }), await del(u, `shares/${s}/parts/0`)]; return r.every(x => !x); };
const kinds = [['a plan of one’s own', O, plan, [['a linked Editor', E], ['an Owner of the production', GO]], [['a linked Commenter', C], ['a linked Viewer', V], ['a stranger', X], ['nobody signed in', null]]],
  ['a team plan', TO, 'team_' + tp, [['an Editor on the team', TE], ['a linked Editor', E], ['an Owner of the production', GO]], [['a Commenter on the team, though an Editor of the script', TC], ['a linked Commenter', C], ['a linked Viewer', V], ['a stranger', X], ['nobody signed in', null]]]];
for (const [w, own, pj, yes, no] of kinds) {
  for (const [who, u] of yes) ok(`+ ${w}: ${who} brings a live link up to date, pictures and pieces too`, await send(u, await mk(own, pj)));
  ok(`+ ${w}: one that expires later, and one made before links were live`, await send(E, await mk(own, pj, { expiresMs: T + 9e6 })) && await send(E, await mk(own, pj, { v: 1 })));
  ok(`${w}: its Owner still does it all`, await (async () => { const s = await mk(own, pj); return await send(own, s) && await up(own, 'shares/' + s, { off: true }) && await up(own, 'shares/' + s, { off: false, expiresMs: T + 9e6, for: 'Me' }) && await list(own, ...(pj === plan ? ['owner', own] : ['project', pj])) && await del(own, `shares/${s}/parts/0`) && await del(own, 'shares/' + s); })());
  ok(`${w}: its Owner makes a frozen copy, and changes one that is off`, await (async () => { const s = id('fz' + k++); return await set(own, 'shares/' + s, link(own, pj, { fz: T })) && await set(own, `shares/${s}/parts/0`, { j: 'x' }) && await up(own, 'shares/' + s, { off: true }) && await up(own, 'shares/' + s, { rev: 3 }); })());
  for (const [who, u] of no) ok(`${w}: ${who} can’t`, await none(u, await mk(own, pj)));
  for (const [what, x] of [['frozen', { fz: T }], ['off', { off: true }], ['expired', { expiresMs: T - 1000 }], ['another tool’s', { tool: 'scriptdesk', pj: '' }]]) { const s = await mk(own, pj, x); let r = true; for (const [, u] of yes) r = r && await none(u, s); ok(`${w}: a link that is ${what} is refused`, r); }
  const s = await mk(own, pj); for (const [f, v] of [['owner', E], ['project', 'x'], ['tool', 'x'], ['off', true], ['expiresMs', 5], ['fz', 5], ['for', 'x'], ['by', 'x'], ['created', 5], ['pj', 'x'], ['more', 1]]) { let r = true; for (const [, u] of yes) r = r && !await up(u, 'shares/' + s, { rev: 5, [f]: v }); ok(`${w}: nobody else changes its ${f}`, r); }
  ok(`${w}: nor deletes, lists or makes one`, !await del(E, 'shares/' + s) && !await list(E, 'owner', own) && !await list(E, 'project', pj) && !await set(E, 'shares/' + id('new' + k++), link(own, pj)) && (pj === plan || !await set(E, 'shares/' + id('new' + k++), link(E, pj))));
}
// a link made by someone else with that plan's id, who even lists the production themselves
{ const s = await mk(X, plan); ok('someone else’s link with this plan’s id is refused', await none(E, s) && await none(O, s)); await set('admin', `users/${X}/shotplot-link/${plan}`, { grove: [P[2]] }); ok('also when they list the production as theirs', await none(E, s)); ok('they still change their own', await up(X, 'shares/' + s, { off: true })); }
{ const s = await mk(O, plan); await up('admin', `users/${O}/shotplot-link/${plan}`, { grove: P.slice(0, 2) }); ok('the plan’s owner unlinks: refused', await none(E, s)); await up('admin', `users/${O}/shotplot-link/${plan}`, { grove: P }); await up('admin', 'productions/' + P[2], { settings: { sp: sp('gone', O) } }); ok('the production unlinks: refused', await none(E, s)); await up('admin', 'productions/' + P[2], { settings: { sp: sp(plan, O) } }); }
{ const s = await mk(M, 'team_' + tp); ok('the member who made a team link, no Owner or Editor, can still only turn it off or delete it', !await up(M, 'shares/' + s, { rev: 9 }) && !await set(M, `shares/${s}/parts/0`, { j: 'z' }) && await up(M, 'shares/' + s, { off: true }) && !await up(M, 'shares/' + s, { off: false }) && await del(M, `shares/${s}/parts/0`) && await del(M, 'shares/' + s)); }
// a very long plan: the link and 13 pieces in one go, for the last of three productions and the last of six plans
for (const [w, own, pj] of [['a plan of one’s own', O, plan], ['a team plan', TO, 'team_' + tp]]) { const s = await mk(own, pj); ok(`+ ${w}: a link of 13 pieces goes in one write`, await commit(E, [W('shares/' + s, NEW, Object.keys(NEW)), ...[...Array(13).keys()].map(i => W(`shares/${s}/parts/${i}`, { j: 'x' }))])); }
{ const s = await mk(O, plan); ok('anyone with a live link still opens it', await read(null, 'shares/' + s) && await read(null, `shares/${s}/parts/0`)); }
done();
