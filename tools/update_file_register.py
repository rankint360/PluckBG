"""Inventory tracked and non-ignored new project files without modifying them."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DESTINATION = ROOT / "FILE_REGISTER.json"


def main() -> None:
    result = subprocess.run(
        ["git", "-c", "safe.directory="+str(ROOT), "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=ROOT, check=True, stdout=subprocess.PIPE,
    )
    paths = sorted(set(filter(None, result.stdout.decode("utf-8").split("\0"))))
    entries = []
    for relative in paths:
        if relative == DESTINATION.name:
            continue
        path = ROOT / relative
        if not path.is_file():
            raise RuntimeError(f"Registered path is not a file: {relative}")
        data = path.read_bytes()
        try:
            data.decode("utf-8")
            encoding = "utf-8"
        except UnicodeDecodeError:
            encoding = "binary"
        entries.append({
            "path": relative,
            "size_bytes": len(data),
            "sha256": hashlib.sha256(data).hexdigest(),
            "git_blob_sha1": hashlib.sha1(
                b"blob " + str(len(data)).encode("ascii") + b"\0" + data
            ).hexdigest(),
            "encoding": encoding,
            "category": "website" if relative.startswith("dist/") else "project-support",
        })
    document = {
        "schema_version": 1,
        "algorithm": "SHA-256",
        "scope": "All tracked and non-ignored new project files, excluding FILE_REGISTER.json itself",
        "self_exclusion_reason": "Avoid a self-referential content hash",
        "byte_preservation": ".gitattributes disables line-ending conversion",
        "file_count": len(entries),
        "total_bytes": sum(entry["size_bytes"] for entry in entries),
        "files": entries,
    }
    DESTINATION.write_text(
        json.dumps(document, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"Registered {len(entries)} files ({document['total_bytes']} bytes)")


if __name__ == "__main__":
    main()
