# =============================================================================
# Human-Leverage — Makefile
# =============================================================================

.PHONY: help dev-backend dev-web dev migrate-db test-rls register-webhook \
        install-backend install-web clean

# Print available targets
help:
	@echo ""
	@echo "Human-Leverage — available commands:"
	@echo ""
	@echo "  make dev-backend      Start FastAPI dev server (port 8000)"
	@echo "  make dev-web          Start Next.js dev server (port 3000)"
	@echo "  make dev              Start both in parallel"
	@echo ""
	@echo "  make migrate-db       Push migrations to local Supabase"
	@echo "  make test-rls         Run pgTAP RLS tests via supabase CLI"
	@echo ""
	@echo "  make register-webhook Register Telegram webhook (requires WEBHOOK_BASE_URL)"
	@echo ""
	@echo "  make install-backend  Install Python dependencies with uv"
	@echo "  make install-web      Install JS dependencies with npm"
	@echo "  make install          Install all dependencies"
	@echo ""

# ─── Dev servers ─────────────────────────────────────────────────────────────

dev-backend:
	cd backend && uv run uvicorn app.main:app --reload --port 8000

dev-web:
	cd web && npm run dev

dev:
	@echo "Starting backend and web servers in parallel..."
	@$(MAKE) dev-backend & $(MAKE) dev-web

# ─── Database ─────────────────────────────────────────────────────────────────

migrate-db:
	cd backend && supabase db push

# Run pgTAP RLS tests (P0 — must pass before any production deploy)
test-rls:
	cd backend && supabase test db

# ─── Telegram webhook ────────────────────────────────────────────────────────

# Registers the Telegram webhook at WEBHOOK_BASE_URL/webhook/telegram
# Requires TELEGRAM_BOT_TOKEN and WEBHOOK_BASE_URL in environment (or .env)
register-webhook:
	@if [ -z "$$TELEGRAM_BOT_TOKEN" ]; then \
		echo "Error: TELEGRAM_BOT_TOKEN is not set. Run: export TELEGRAM_BOT_TOKEN=..."; \
		exit 1; \
	fi
	@if [ -z "$$WEBHOOK_BASE_URL" ]; then \
		echo "Error: WEBHOOK_BASE_URL is not set. Run: export WEBHOOK_BASE_URL=https://..."; \
		exit 1; \
	fi
	curl -s -X POST \
		"https://api.telegram.org/bot$$TELEGRAM_BOT_TOKEN/setWebhook" \
		-H "Content-Type: application/json" \
		-d '{"url":"'"$$WEBHOOK_BASE_URL"'/webhook/telegram","secret_token":"'"$$TELEGRAM_WEBHOOK_SECRET"'","allowed_updates":["message","callback_query"]}' \
		| python3 -m json.tool

# ─── Install ──────────────────────────────────────────────────────────────────

install-backend:
	cd backend && uv sync

install-web:
	cd web && npm install

install: install-backend install-web

# ─── Clean ────────────────────────────────────────────────────────────────────

clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -name "*.pyc" -delete 2>/dev/null || true
	rm -rf web/.next web/node_modules
