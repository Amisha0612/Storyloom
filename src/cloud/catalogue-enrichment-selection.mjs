// Select missing metadata without treating whitespace or an empty preferred cover as valid.
export const selectIncomplete = `SELECT id,data FROM catalogue_works WHERE id>? AND (coalesce(nullif(trim(json_extract(data,'$.coverUrl')),''),nullif(trim(json_extract(data,'$.cover')),''),'')='' OR coalesce(trim(json_extract(data,'$.description')),'')='') ORDER BY id LIMIT 500`;
