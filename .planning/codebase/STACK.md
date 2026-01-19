# Technology Stack

**Analysis Date:** 2025-01-19

## Languages

**Primary:**
- Python 3.11+ - Backend/core logic (entry point: `main.py`)

**Secondary:**
- JavaScript/TypeScript - Dev dependency management (shadcn)

## Runtime

**Environment:**
- Python 3.11 (specified in `.python-version`)
- Python 3.10.0 detected on system (note: version mismatch with requirement)

**Package Manager:**
- Python: pyproject.toml (PEP 517/518 compliant)
- Node.js: npm (dev dependencies only)
- Lockfile: package-lock.json present

## Frameworks

**Core:**
- None detected - Minimal Python project with basic script structure

**Testing:**
- Not detected

**Build/Dev:**
- shadcn ^3.7.0 - UI component development tool (dev dependency)

## Key Dependencies

**Critical:**
- None - Empty dependency list in `pyproject.toml`

**Infrastructure:**
- None - No database clients, API SDKs, or infrastructure packages detected

## Configuration

**Environment:**
- Python version: Specified in `.python-version` (3.11)
- pyproject.toml: Modern Python project configuration
- .mcp.json: Model Context Protocol server configuration for shadcn integration

**Build:**
- No build configuration detected
- No requirements.txt (using pyproject.toml instead)

## Platform Requirements

**Development:**
- Python 3.11 or higher
- Node.js/npm (for shadcn dev tool)
- Git repository initialized

**Production:**
- Not specified - appears to be early-stage project

---

*Stack analysis: 2025-01-19*
