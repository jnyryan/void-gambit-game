# Common commands for Void Gambit. Run `make` to list them.

# The games hub repo, which holds the deploy script (same as Suspect Packet).
HUB     ?= ../games-hub
GAME_ID := void-gambit
PORT    ?= 8000
# AWS login used by the deploy script; override with `make deploy AWS_PROFILE=...`.
AWS_PROFILE ?= oversay
export AWS_PROFILE
# Use the local virtualenv from `make setup` if there is one.
PYTHON  ?= $(if $(wildcard .venv/bin/python),.venv/bin/python,python3)

.DEFAULT_GOAL := help
.PHONY: help build open serve setup test perft smoke ai-games check deploy deploy-dry clean

help: ## List the commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

build: ## Build dist/index.html
	$(PYTHON) build.py

open: build ## Build and open the game in the browser
	open dist/index.html

serve: build ## Serve on your network (PORT=8000) for tablets and phones
	cd dist && python3 -m http.server $(PORT)

setup: ## Install Playwright and Chromium into .venv (for the browser test)
	python3 -m venv .venv
	.venv/bin/pip install playwright
	.venv/bin/playwright install chromium

perft: ## Check the chess rules (Node)
	node tests/perft.js

ai-games: ## Check the rules and play two AI-vs-AI games
	node tests/perft.js --games 2

smoke: build ## Browser smoke test (needs `make setup` once)
	$(PYTHON) tests/run.py

test: perft smoke ## Run both tests

check: test deploy-dry ## Run the tests, then show what a deploy would upload

deploy: ## Build and upload to activeminds.ie (AWS_PROFILE=oversay)
	$(HUB)/deploy.sh $(GAME_ID) .

deploy-dry: ## Print what deploy would do, changing nothing
	DRYRUN=1 $(HUB)/deploy.sh $(GAME_ID) .

clean: ## Remove build output and screenshots
	rm -rf dist tests/shots
