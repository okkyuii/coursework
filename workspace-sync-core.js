/* SOW Hub workspace validation and revision guards. No SDK/user data here. */
export const SCHEMA_VERSION = 1;
export const MAX_BYTES = 500_000;
const ACCENTS = new Set(['blue','cyan','rose','emerald','amber','violet','indigo','teal','orange','slate']);
const STATUSES = new Set(['active','pending']);
const MAX_COURSES = 120, MAX_ITEMS = 1600;
const EMPTY = Object.freeze({courses: [], items: []});
const plain = (o) => o !== null && typeof o === 'object' && !Array.isArray(o)
  && (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
function string(v, label, max, {required = false, fallback} = {}) {
  if (v === undefined && fallback !== undefined) v = fallback;
  if (typeof v !== 'string' || v.length > max || (required && !v.trim())) {
    throw new Error('Invalid ' + label);
  }
  return v;
}
function date(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error('Invalid assessment date');
  const ms = Date.parse(v + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== v) throw new Error('Invalid assessment date');
  return v;
}
export function emptyWorkspace() { return {courses: [], items: []}; }
export function validateWorkspace(input) {
  if (!plain(input) || !Array.isArray(input.courses) || !Array.isArray(input.items)
    || input.courses.length > MAX_COURSES || input.items.length > MAX_ITEMS) {
    throw new Error('Invalid or oversized workspace');
  }
  const codes = new Set(), canonical = new Set(), ids = new Set();
  const courses = input.courses.map(c => {
    if (!plain(c)) throw new Error('Invalid course');
    const code = string(c.code, 'course code', 80, {required:true});
    if (canonical.has(code.trim().toLowerCase())) throw new Error('Duplicate course code');
    codes.add(code); canonical.add(code.trim().toLowerCase());
    const accent = string(c.accent, 'course accent', 20, {fallback:'indigo'});
    const status = string(c.status, 'course status', 20, {fallback:'active'});
    if (!ACCENTS.has(accent) || !STATUSES.has(status)) throw new Error('Invalid course settings');
    return {code, name:string(c.name,'course name',200,{required:true}), lecturer:string(c.lecturer,'lecturer',160,{fallback:''}), accent, status};
  });
  const items = input.items.map(i => {
    if (!plain(i)) throw new Error('Invalid assessment');
    const id = string(i.id,'assessment ID',120,{required:true});
    if (ids.has(id)) throw new Error('Duplicate assessment ID');
    ids.add(id);
    const course = string(i.course,'assessment course',80,{required:true});
    if (!codes.has(course)) throw new Error('Unknown course');
    if (typeof i.completed !== 'boolean') throw new Error('Invalid checkbox state');
    const itemDate = date(i.date);
    return {id, course, title:string(i.title,'assessment title',300,{required:true}),
      week:string(i.week,'semester week',100,{required:true}), date:itemDate,
      displayDate:string(i.displayDate,'display date',180,{fallback:itemDate}),
      category:string(i.category,'assessment category',100,{required:true}),
      weightage:string(i.weightage,'weightage',100,{fallback:''}),
      notes:string(i.notes,'assessment notes',4000,{fallback:''}), completed:i.completed};
  });
  const out = {courses,items};
  if (input.semester != null) {
    if (!plain(input.semester)) throw new Error('Invalid semester');
    const name=string(input.semester.name,'semester name',100,{required:true});
    const start=date(input.semester.start), end=date(input.semester.end);
    const duration=(Date.parse(end)-Date.parse(start))/86400000;
    if (duration < 0 || duration > 366) throw new Error('Invalid semester range');
    out.semester={name,start,end};
  }
  if (new TextEncoder().encode(JSON.stringify(out)).length > MAX_BYTES) throw new Error('Workspace too large; export separate backups');
  return out;
}
export function serializeWorkspace(data) { return JSON.stringify(validateWorkspace(data)); }
export function decodeWorkspace(record) {
  if (!record) return {revision:0, data:emptyWorkspace(), payload:serializeWorkspace(EMPTY)};
  if (!plain(record) || record.schemaVersion !== SCHEMA_VERSION
      || !Number.isSafeInteger(record.revision) || record.revision < 1
      || typeof record.payload !== 'string' || new TextEncoder().encode(record.payload).length > MAX_BYTES) {
    throw new Error('Invalid cloud workspace record');
  }
  const data = validateWorkspace(JSON.parse(record.payload));
  return {revision:record.revision, data, payload:serializeWorkspace(data)};
}
export class VersionConflict extends Error {
  constructor(remoteRevision) { super('Workspace changed on another device'); this.name='VersionConflict'; this.remoteRevision=remoteRevision; }
}
export function assertRevision(record, expected) {
  const actual = record ? decodeWorkspace(record).revision : 0;
  if (actual !== expected) throw new VersionConflict(actual);
  return actual + 1;
}
export function decideRemote(remote, baseline, pending) {
  if (!baseline) return 'apply';
  if (remote.revision < baseline.revision) return 'ignore';
  if (remote.revision === baseline.revision && remote.payload === baseline.payload) return 'ignore';
  if (pending && remote.payload !== pending) return 'conflict';
  return 'apply';
}
