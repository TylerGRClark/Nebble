# Catalog v1 planning fixture

Use Python 3 with jsonschema installed. Run python3 check.py from this directory. The schema covers public metadata and role-specific variants. The checker exercises cross-references and simulated grants. Deliberately synthetic paths, small sizes and placeholder digests do not identify real files. Before release, verify actual bytes and private rights records separately. Platform offer mapping and verified ownership are never granted by the catalog. Do not distribute the test fixtures.

## Publication and reader compatibility

This is the first pre-release v1 format. Regenerate the old planning fixture before use. Each scene carries a setting and tags. Each public credit ID matches one or more asset source IDs. Include displayable attribution only. Private evidence stays outside the catalog.

Validate the original document strictly before publishing. Each panorama needs a 4096×2048 WebP fallback. Its optional KTX2 variants explicitly identify UASTC or ASTC encoding in lowercase. Run check.py for cross-record rules in addition to JSON Schema validation. A shared path must have identical file metadata.

The reference reader accepts new optional metadata at any depth. In the future TypeScript reader, consume only recognized fields. Never merge unknown properties into settings or access decisions. Reject unknown versions, roles, required encodings and access types, retaining the last good catalog. Breaking changes require a new schema version and a separate catalog URL while earlier readers remain supported.
