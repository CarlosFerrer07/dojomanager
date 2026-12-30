-- Run before migrating. Review every returned row before proceeding.
WITH converted AS (
  SELECT
    id,
    starts_at,
    ends_at,
    created_at,
    updated_at,
    CAST(starts_at AS timestamptz(3)) AS rounded_starts_at,
    CAST(ends_at AS timestamptz(3)) AS rounded_ends_at
  FROM classes
), flagged AS (
  SELECT
    *,
    NOT isfinite(starts_at) AS starts_at_infinite,
    NOT isfinite(ends_at) AS ends_at_infinite,
    NOT isfinite(created_at) AS created_at_infinite,
    NOT isfinite(updated_at) AS updated_at_infinite,
    starts_at <> rounded_starts_at AS starts_at_changes,
    ends_at <> rounded_ends_at AS ends_at_changes,
    rounded_ends_at <= rounded_starts_at AS invalid_after_rounding
  FROM converted
)
SELECT *
FROM flagged
WHERE starts_at_infinite OR ends_at_infinite
   OR created_at_infinite OR updated_at_infinite
   OR starts_at_changes OR ends_at_changes OR invalid_after_rounding
ORDER BY id;
