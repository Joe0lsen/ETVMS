# ETVMS Phase 1 — Full-Stack Baseline Implementation Plan

## Context

ETVMS is a fictional sci-fi-themed dealership management system (learning/portfolio project): React/TypeScript frontend, C# .NET backend, MySQL database. Three planning docs already exist at the repo root (`etvms_architecture.md`, `production_phases.md`, `phase1_production_checklist.md`) describing the target architecture and a 3-phase roadmap. This plan executes **Phase 1 only**: a single-table CRUD API plus a basic React UI with client-side financing math — the functional baseline before Phase 2/3 add relational complexity and 3D visuals.

The repo is currently almost empty: `Backend/` contains only `inventory.csv` (100 rows, header `VIN,Year,Make,Model,Color,Condition,Cost`), `Frontend/` is empty, and it's not yet a git repo. `phase1_production_checklist.md`'s schema (matching the CSV exactly) is authoritative — `production_phases.md`'s Phase 1 section uses different, stale field names (`ModelName`/`BasePrice`/`ColorHex`) and should be disregarded for this schema.

**Environment findings:** Only .NET SDKs 5–8 are installed; .NET 10 is required per the architecture doc and must be installed first (user confirmed). MySQL80 service is installed/running (`mysqld 8.0.33`) but the `mysql` CLI isn't on PATH and root credentials aren't currently known — this is a manual step. Node v22.13 / npm 11 are ready for Vite.

---

## Phase 0 — Repo hygiene

1. `git init` at `C:\dev\ETVMS`.
2. Add `.gitignore` covering `Backend/**/bin/`, `Backend/**/obj/`, `Backend/**/appsettings.Development.json`, `Frontend/node_modules/`, `Frontend/dist/`, `Frontend/.env.*.local`, `.vs/`, `.vscode/`, `*.user`.
3. Copy this plan to `C:\dev\ETVMS\phase1_implementation_plan.md` so it sits alongside the other planning docs at the project root.

## Phase 1 — Install .NET 10 SDK

1. `winget install Microsoft.DotNet.SDK.10`.
2. Reopen shell, confirm `dotnet --list-sdks` shows a `10.0.x` entry.
3. Add `C:\dev\ETVMS\global.json` pinning `"sdk": { "version": "10.0.x", "rollForward": "latestFeature" }` (exact version from step 2) so the 4 coexisting older SDKs don't get picked up instead.
4. Confirm `dotnet --version` now reports 10.x, and re-run `dotnet new webapi -h` to confirm current flags (template defaults/flags have changed across SDK versions — e.g. .NET 8's `webapi` template now defaults to controllers, requiring an explicit `-minimal` flag).

## Phase 2 — MySQL setup

1. Connect via `& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p` (or MySQL Workbench if the root password is unknown/needs recovery — manual/interactive, not scriptable).
2. Create a dedicated app user (do not use root in the connection string):
   ```sql
   CREATE DATABASE etvms_db CHARACTER SET utf8mb4;
   CREATE USER 'etvms_app'@'localhost' IDENTIFIED BY 'ChooseAStrongLocalPassword';
   GRANT ALL PRIVILEGES ON etvms_db.* TO 'etvms_app'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Credential handling: `appsettings.json` (committed) holds an empty `ConnectionStrings:DefaultConnection` placeholder; `appsettings.Development.json` (gitignored, created in Phase 0) holds the real connection string.

## Phase 3 — Backend scaffold (`Backend/ETVMS.Api`)

```powershell
dotnet new webapi -n ETVMS.Api -minimal -f net10.0 --no-https
```
(`--no-https` avoids dev-cert trust friction with the Vite dev server for Phase 1.) Delete the generated `WeatherForecast.cs` sample.

```powershell
dotnet add package Pomelo.EntityFrameworkCore.MySql   # add --prerelease if net10.0 support isn't GA yet — check NuGet at implementation time
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet tool install --global dotnet-ef   # skip if already installed
```

**Files to create:**

- **`Models/InventoryUnit.cs`** — `Id (Guid)`, `VIN (string)`, `Year (int)`, `Make/Model/Color (string)`, `Condition (string, default "good")`, `Cost (decimal)`.
- **`Utilities/ConditionNormalizer.cs`** — validates against `{worn, fair, good, excellent}` case-insensitively and lower-cases the result. Used identically at seed time and on every POST/PUT so condition values are consistently lowercase everywhere (matching the CSV as-is; the checklist's capitalized examples are just illustrative casing, not a requirement).
- **`Data/ApplicationDbContext.cs`** — `DbSet<InventoryUnit>`; in `OnModelCreating`, unique index on `VIN`, max-lengths on string columns, and `Cost` mapped with `HasPrecision(18, 2)` (Pomelo otherwise defaults to an oversized `decimal(65,30)`).
- **`SeedData/inventory.csv`** — copy of the root CSV, added to the `.csproj` with `CopyToOutputDirectory = PreserveNewest` so it's reliably found via `AppContext.BaseDirectory` at runtime regardless of working directory. Leave the original `Backend/inventory.csv` in place as source-of-record.
- **`Data/InventorySeeder.cs`** — `SeedFromCsvIfEmpty(db)`: no-ops if `InventoryUnits.Any()`; otherwise reads the CSV (naive `Split(',')` is safe — verified no embedded commas in any of the 100 rows' Make/Model/Color values), parses `VIN` as a string (never numeric, despite looking like one), `Year` as int, `Cost` as decimal, and runs each row's `Condition` through `ConditionNormalizer`.
- **`Endpoints/InventoryEndpoints.cs`** — `MapInventoryEndpoints(this WebApplication app)` extension mapping a `/api/inventory` group:
  - `GET /` → all units (`AsNoTracking`)
  - `GET /{id:guid}` → single unit or 404
  - `POST /` → validates condition via `ConditionNormalizer` (400 `ValidationProblem` if invalid), creates with a new `Guid`, returns 201
  - `PUT /{id:guid}` → 404 if missing, same condition validation, updates all fields, returns 204
  - `DELETE /{id:guid}` → 404 if missing, else removes, returns 204
- **`Program.cs`** — wires `AddDbContext` with `UseMySql(connectionString, new MySqlServerVersion(new Version(8, 0, 33)))` (explicit version, not `AutoDetect`, to avoid a chicken-and-egg connection attempt before the DB/user exist — `8.0.33` matches the installed `mysqld`); `AddCors` policy `"AllowViteDevServer"` allowing `http://localhost:5173`; on startup, `db.Database.Migrate()` then `InventorySeeder.SeedFromCsvIfEmpty(db)`; `app.UseCors(...)` and `app.MapInventoryEndpoints()` before `app.Run()`.

**Migrations** (not `EnsureCreated()` — Phase 2/3 add tables/columns later, so start with real migrations):
```powershell
dotnet ef migrations add InitialCreate -o Data/Migrations
```
Applied automatically via `db.Database.Migrate()` in `Program.cs`.

## Phase 4 — Backend verification

1. Note the real port from `Properties/launchSettings.json` (`applicationUrl`) — it's randomized per scaffold.
2. `dotnet run`; confirm `GET /api/inventory` returns 100 seeded rows.
3. Exercise full CRUD (POST → GET by id → PUT → DELETE → confirm 404) via PowerShell `Invoke-RestMethod` or `curl.exe`.
4. **Note:** default `System.Text.Json` camelCasing turns `VIN` into `"vin"` in JSON payloads — both the manual test bodies and the frontend types (Phase 6) must use lowercase `vin`.

## Phase 5 — Frontend scaffold (`Frontend/`)

Scaffold directly into the existing empty `Frontend/` directory (not a nested subfolder):
```powershell
npm create vite@latest . -- --template react-ts
npm install
npm install tailwindcss @tailwindcss/vite lucide-react
```
Tailwind v4 uses a Vite plugin: add `tailwindcss()` to `vite.config.ts`'s `plugins`, and replace `src/index.css` with `@import "tailwindcss";`.

Add `.env.development` with `VITE_API_BASE_URL=http://localhost:<real-backend-port>/api`.

## Phase 6 — Types, API services, finance math

- **`src/types/api.ts`** — `Condition` union type + `InventoryUnit` interface mirroring the backend's camelCased JSON shape.
- **`src/services/inventoryApi.ts`** — `getInventory()` and `getInventoryById(id)` fetch wrappers against `VITE_API_BASE_URL` (per checklist Task 4.1, only these two GETs are needed on the frontend for Phase 1; POST/PUT/DELETE stay covered by the Phase 4 manual verification).
- **`src/utils/financeMath.ts`**:
  - `calculateMonthlyPayment(principal, annualRatePercent, termMonths)` — standard amortization formula, with a `monthlyRate === 0` guard (straight-line division) to avoid divide-by-zero.
  - `calculateAmortization(...)` → `{ monthlyPayment, totalPaid, totalInterest }`.
  - `calculateTotalCostOfOwnership(cost, downPayment, amortization)` → `{ upfrontCashTotal, totalFinancingPayments, totalInterestPaid }`.
  - `roundCurrency(value)` for display rounding.
  - Design note: "compound interest paid" is derived from the amortization schedule (`totalPaid - principal`), not a standalone compound-growth formula — that's the mathematically correct total interest cost for a reducing-balance loan.

## Phase 7 — UI (split-screen layout)

- **`src/App.tsx`** — lifts all state (`units`, `selectedUnit`, `searchTerm`, `conditionFilter`, loan params); fetches inventory on mount; renders two-column layout.
- **`src/components/InventoryList.tsx`** — search box + condition filter + card grid, client-side filtered; click sets `selectedUnit`.
- **`src/components/InventoryCard.tsx`** — compact unit summary card.
- **`src/components/FinancialPanel.tsx`** — empty state when nothing selected; otherwise `WireframeDisplay` + amortization input form + cost-breakdown using `financeMath.ts`.
- **`src/components/WireframeDisplay.tsx`** — decorative placeholder box (dashed border, `lucide-react` icon, VIN text tag) per checklist Task 4.3 — no real 3D/images until later phases.

## Phase 8 — End-to-end manual verification

1. Run backend (`dotnet run`) and frontend (`npm run dev`) together.
2. Confirm all 100 units render at `localhost:5173`; search/filter narrows the grid.
3. Select a unit, confirm the right panel populates with its wireframe + finance form.
4. Adjust term/APR/down payment, confirm live recalculation with no `NaN`/truncation artifacts (check the zero-rate edge case and short/long terms).

---

## Risks flagged for implementation time

- Pomelo's EF Core package may not have a stable `net10.0`-targeting release yet — check NuGet, use `--prerelease` if needed.
- `dotnet new webapi` template flags can shift between SDK versions — re-verify with `-h` once .NET 10 is actually installed.
- MySQL root credentials are unknown; recovering them is a manual/interactive step this plan can't script.
- Scaffolded ports are randomized — CORS origin, `.env.development`, and manual test URLs all need the real values substituted in.
- CSV parsing uses naive `Split(',')`, safe only because the current 100-row dataset has no embedded commas — flag `CsvHelper` as a fallback if the CSV is ever hand-edited to include one.

## Critical files

- `Backend/ETVMS.Api/Program.cs`
- `Backend/ETVMS.Api/Data/ApplicationDbContext.cs`
- `Backend/ETVMS.Api/Data/InventorySeeder.cs`
- `Backend/ETVMS.Api/Endpoints/InventoryEndpoints.cs`
- `Backend/ETVMS.Api/Utilities/ConditionNormalizer.cs`
- `Frontend/src/utils/financeMath.ts`
- `Frontend/src/services/inventoryApi.ts`
- `Backend/ETVMS.Api/appsettings.Development.json` (gitignored, holds real MySQL credentials)
