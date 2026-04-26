# [Project Name]

Last updated: [YYYY-MM-DD]

## What it is

[One paragraph. State the problem this project solves, the audience, and what it is NOT for. No marketing copy.]

Example: "A local-only expense categorization tool for personal finance data exported from banks and payment platforms. Targets a single user running on a laptop. Not a multi-tenant service, not a ledger system."

## Invariants & constraints

Non-obvious hard rules a contributor must not violate. Link to `AGENTS.md` or equivalent if present.

- [e.g. "All monetary amounts are cents (integer). Float inputs are rejected at the boundary in `src/data_validator.py:42`."]
- [e.g. "Config files in `config/` are the source of truth; no paths or categories are hardcoded in `src/`."]
- [e.g. "SQL is parameterized exclusively via sqlite3's `?` placeholder — no string-formatted queries."]

## Non-goals

What this project explicitly does NOT do. Mark this clearly to prevent scope creep and wrong-tool usage.

- [e.g. "Multi-user support. Sessions are single-user, in-process."]
- [e.g. "Live bank integration. Input is CSV files the user exports manually."]

## Install & run

### Prerequisites

- [Tool + version, check command]
  - e.g. Python 3.11+ (`python --version`)
  - e.g. uv (`uv --version`)

### Steps

```bash
git clone [repo-url]
cd [project]
uv sync
cp .env.example .env  # then edit as needed
uv run python -m src.initialize
uv run python -m src.app
```

### Success signal

[One concrete, verifiable line.]

Example: `Server listens on http://localhost:5000; curl http://localhost:5000/health returns {"ok":true}`.

## Project structure

```
project-root/
├── src/                 # Application source
│   ├── [module].py     # [one-line purpose]
│   └── ...
├── tests/              # Mirrors src/ layout
├── docs/               # Architecture, API, ADRs
│   └── architecture/   # C4 Mermaid diagrams
├── config/             # [what lives here — source of truth for X]
└── pyproject.toml      # Dependencies and scripts
```

### Directories worth knowing about

**src/** — [what rule applies to adding a new file here]

**config/** — [what lives here; what makes it the source of truth]

**tests/** — [structure; how to run; how it mirrors src/]

## Common tasks

### [Task: e.g. add a new expense category]

1. Edit `config/categories.csv`, add a row.
2. Run `uv run python -m src.validate_config` to verify.
3. Restart the server; new category is picked up at startup.

Expected result: [what success looks like — concrete]

### [Task: e.g. regenerate historical reports]

1. ...
2. ...

## Configuration

### Environment variables

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `DATABASE_URL` | yes | — | SQLite file path |
| `LOG_LEVEL` | no | `info` | `error` / `warn` / `info` / `debug` |

### Config files

**`config/[file]`** — [what this controls and when to change it]

## Development

### Run tests

```bash
uv run pytest
uv run pytest tests/integration/  # integration only
uv run pytest --cov=src           # with coverage
```

### Lint / format

```bash
uv run ruff check .
uv run ruff format .
```

## Troubleshooting

### [Symptom]

**Cause**: [what's actually wrong]
**Fix**:
```bash
[commands to resolve]
```

### [Symptom]

**Cause**: [...]
**Fix**: [...]

## Further reading

- [`docs/architecture/c4-context.md`](./docs/architecture/c4-context.md) — System context
- [`docs/architecture/c4-containers.md`](./docs/architecture/c4-containers.md) — Containers
- [`docs/API.md`](./docs/API.md) — HTTP API reference
- [`AGENTS.md`](./AGENTS.md) — Contribution rules, coding conventions
