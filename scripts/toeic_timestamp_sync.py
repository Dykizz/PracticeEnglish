"""
Export/Import TOEIC Listening TranscriptSentences timestamps via Docker Postgres.

Usage:
    python scripts/toeic_timestamp_sync.py export [output_json]
    python scripts/toeic_timestamp_sync.py import <aligned_json>
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

CONTAINER_NAME = "practice_english_postgres"
DB_USER = "dev_user"
DB_NAME = "practice_english_db"
DEFAULT_EXPORT_PATH = Path("scripts/toeic_groups_to_align.json")


def run_psql(sql: str) -> str:
    """Execute SQL inside the local Postgres Docker container and return stdout."""
    result = subprocess.run(
        [
            "docker",
            "exec",
            "-i",
            CONTAINER_NAME,
            "psql",
            "-U",
            DB_USER,
            "-d",
            DB_NAME,
            "-t",
            "-A",
        ],
        input=sql,
        text=True,
        encoding="utf-8",
        capture_output=True,
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(f"psql failed:\n{result.stderr}")
    return result.stdout.strip()


def export_groups(output_path: Path) -> None:
    """Export all Listening groups (Part 1-4) that have AudioUrl and TranscriptSentences."""
    sql = """
    SELECT COALESCE(json_agg(row_data), '[]'::json)
    FROM (
        SELECT
            g."Id"::text AS "groupId",
            g."ExamId"::text AS "examId",
            e."Title" AS "examTitle",
            g."PartNumber" AS "partNumber",
            g."GroupCode" AS "groupCode",
            g."OrderIndex" AS "orderIndex",
            g."AudioUrl" AS "audioUrl",
            g."TranscriptSentences" AS "transcriptSentences"
        FROM "ToeicQuestionGroups" g
        INNER JOIN "ToeicExams" e ON e."Id" = g."ExamId"
        WHERE g."PartNumber" IN (1, 2, 3, 4)
          AND g."AudioUrl" IS NOT NULL
          AND jsonb_array_length(g."TranscriptSentences") > 0
        ORDER BY e."CreatedAt", g."PartNumber", g."OrderIndex"
    ) AS row_data;
    """
    raw = run_psql(sql)
    groups = json.loads(raw or "[]")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(groups, ensure_ascii=False, indent=2), encoding="utf-8")

    total_sentences = sum(len(g.get("transcriptSentences", [])) for g in groups)
    print(f"Exported {len(groups)} groups ({total_sentences} sentences) -> {output_path}")


def import_groups(aligned_path: Path) -> None:
    """Merge AudioStartSeconds and AudioEndSeconds from aligned JSON into Postgres."""
    if not aligned_path.exists():
        raise FileNotFoundError(f"Aligned file not found: {aligned_path}")

    groups = json.loads(aligned_path.read_text(encoding="utf-8"))
    if not isinstance(groups, list) or not groups:
        print("No groups found in aligned file.")
        return

    updated_groups = 0
    updated_sentences = 0

    sql_statements = ["BEGIN;"]
    for group in groups:
        group_id = group["groupId"]
        sentences = group.get("transcriptSentences", [])
        if not sentences:
            continue

        # Escape single quotes for SQL string literal
        payload_json = json.dumps(sentences, ensure_ascii=False).replace("'", "''")
        sql_statements.append(
            f"""
            UPDATE "ToeicQuestionGroups"
            SET "TranscriptSentences" = '{payload_json}'::jsonb
            WHERE "Id" = '{group_id}'::uuid;
            """
        )
        updated_groups += 1
        updated_sentences += sum(
            1
            for s in sentences
            if s.get("AudioStartSeconds") is not None and s.get("AudioEndSeconds") is not None
        )

    sql_statements.append("COMMIT;")
    run_psql("\n".join(sql_statements))
    print(f"Updated {updated_groups} groups ({updated_sentences} sentences with timestamps) in DB.")


def main() -> None:
    if len(sys.argv) < 2 or sys.argv[1] not in {"export", "import"}:
        print(__doc__.strip())
        sys.exit(1)

    command = sys.argv[1]
    if command == "export":
        out = Path(sys.argv[2]) if len(sys.argv) >= 3 else DEFAULT_EXPORT_PATH
        export_groups(out)
    else:
        if len(sys.argv) < 3:
            print("Usage: python scripts/toeic_timestamp_sync.py import <aligned_json>")
            sys.exit(1)
        import_groups(Path(sys.argv[2]))


if __name__ == "__main__":
    main()
