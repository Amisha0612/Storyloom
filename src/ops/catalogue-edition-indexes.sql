-- Explicit maintenance only. Never run in ordinary release builds.
-- Before applying, check json_valid(data) for every catalogue row.
CREATE INDEX IF NOT EXISTS catalogue_works_goodreads_json_idx
ON catalogue_works(CAST(json_extract(data,'$.goodreadsId') AS TEXT));
CREATE INDEX IF NOT EXISTS catalogue_identifiers_value_kind_work_idx
ON catalogue_identifiers(value,kind,work_id);
