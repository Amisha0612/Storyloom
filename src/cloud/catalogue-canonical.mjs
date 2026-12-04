// Resolve only pairs from the reviewed plan that still share an ISBN and agree on work identity.
const pairs = `SELECT d.id AS duplicate_id, c.id AS canonical_id, d.data AS duplicate_data, c.data AS canonical_data
 FROM catalogue_merge_plan p
 JOIN catalogue_work_aliases a ON a.alias_id=p.duplicate_id AND a.canonical_id=p.canonical_id
 JOIN catalogue_works d ON d.id=p.duplicate_id JOIN catalogue_works c ON c.id=p.canonical_id
 WHERE d.id<>c.id AND length(trim(c.title_key))>0 AND d.title_key=c.title_key
 AND length(trim(c.author_text))>0 AND lower(trim(d.author_text))=lower(trim(c.author_text))
 AND EXISTS (SELECT 1 FROM catalogue_identifiers x JOIN catalogue_identifiers y
 ON y.kind=x.kind AND y.value=x.value AND y.work_id=c.id
 WHERE x.work_id=d.id AND x.kind='isbn' AND length(x.value) IN (10,13))`;

const present = value => typeof value === 'string' && value.trim().length > 0;
export function combineMetadata(canonical, duplicate) {
  const merged = {...canonical};
  if (!present(merged.description) && present(duplicate.description)) {
    for (const key of ['description','descriptionEvidence','descriptionSource','descriptionKind','descriptionLicense','descriptionAttribution']) {
      if (duplicate[key] != null) merged[key] = duplicate[key];
    }
  }
  if (![merged.coverUrl,merged.cover].some(present)) {
    const cover = [duplicate.coverUrl,duplicate.cover].find(value => present(value) && /^https:\/\//i.test(value));
    if (cover) {
      merged.coverUrl = cover;
      if (duplicate.coverEvidence) merged.coverEvidence = duplicate.coverEvidence;
    }
  }
  return merged;
}

export async function canonicalResults(result, db) {
  const ids = [...new Set((result?.rows || []).map(row => row.workId).filter(present))];
  if (!ids.length) return result;
  let records;
  try {
    records = (await db.execute({sql:pairs+' AND d.id IN ('+ids.map(()=>'?').join(',')+')',args:ids})).rows;
  } catch (error) {
    if (/no such table: (catalogue_merge_plan|catalogue_work_aliases)/i.test(error.message)) return result;
    throw error;
  }
  if (!records.length) return result;
  const aliases = new Map();
  for (const row of records) {
    const data = JSON.parse(row.canonical_data);
    if (data.workId === row.canonical_id) aliases.set(row.duplicate_id, data);
  }
  const seen = new Set(), rows = [];
  for (const item of result.rows) {
    const row = aliases.get(item.workId) || item;
    if (row.workId && seen.has(row.workId)) continue;
    if (row.workId) seen.add(row.workId);
    rows.push(row);
  }
  return {...result,rows};
}

export async function repairCanonicalMetadata(db) {
  const tx = await db.transaction('write');
  let writes = 0;
  try {
    const {rows} = await tx.execute(pairs+' ORDER BY c.id,d.id');
    for (const row of rows) {
      const current = (await tx.execute({sql:'SELECT data FROM catalogue_works WHERE id=?',args:[row.canonical_id]})).rows[0].data;
      const canonical = JSON.parse(current), duplicate = JSON.parse(row.duplicate_data);
      if (canonical.workId !== row.canonical_id || duplicate.workId !== row.duplicate_id) continue;
      const next = JSON.stringify(combineMetadata(canonical,duplicate));
      if (next === JSON.stringify(canonical)) continue;
      const out = await tx.execute({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[next,Date.now(),row.canonical_id,current]});
      if (out.rowsAffected !== 1) throw Error('Canonical metadata changed during repair');
      if ((await tx.execute({sql:'SELECT data FROM catalogue_works WHERE id=?',args:[row.canonical_id]})).rows[0].data !== next) throw Error('Canonical metadata readback failed');
      writes++;
    }
    await tx.commit();
    return {pairs:rows.length,writes};
  } catch (error) {
    await tx.rollback();
    throw error;
  } finally {tx.close();}
}
