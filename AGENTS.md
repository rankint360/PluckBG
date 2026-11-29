# PluckBG working instructions

The user requested a permanent Record Register and `STATUS.md` with all steps and updates recorded.

1. Read `STATUS.md` and the latest `RECORD_REGISTER.md` entries before work.
2. Append a numbered, dated event for every meaningful change, failure, correction, verification result, and repository/deployment update. Group routine repeated polls; do not invent timestamps or reconstruct a result as verified when evidence is missing.
3. Update `STATUS.md` to describe the actual latest state, including open limitations and the next required action.
4. Regenerate `FILE_REGISTER.json` after project files change. Inventory all Git-tracked project files except the inventory itself; record SHA-256 and byte size. Do not include `.git` internals or credentials.
5. Preserve the existing Sites project identity in `.openai/hosting.json` and existing Git history. Respect the user's selected destination repository and access preferences. Do not force-push or overwrite unrelated remote work as a routine sync method.
6. Keep the distinction between captured presentation, independent functionality, unavailable private services, and actual test evidence. Do not claim 100% parity or full AI validation without evidence.
7. Do not store tokens, authentication headers, passwords, credential stores, browser caches, or raw private transcripts in source or records.
8. For documentation-only changes, check documentation, links, manifest consistency, and repository state. Do not invent implementation-mirroring tests or rerun heavy AI inference without a relevant reason.
9. Run `python tools/version_adapter.py` after browser adapter or capture changes, then refresh the source archive and file inventory. This maintains content-derived cache versions and disables reference analytics metadata. Verify real exported image pixels; enabled export buttons alone are not proof of a valid result.
