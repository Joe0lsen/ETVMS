# Extra-terrestrial Vehicle Management System (ETVMS) Production Roadmap

This document outlines the agile, phased development strategy for the ETVMS platform. Each phase is designed to establish a working baseline before introducing additional architectural complexity.

---

## 🚀 Phase 1: The Functional Baseline & Financial Core

### 1. Database & Hydration Layer

- **Single-Table Schema**: Establish a single MySQL database table named `InventoryUnits`.
- **Data Migration**: Parse a mock CSV data file containing initial starship stock units and import them directly into the MySQL database instance.
- **Tracking Parameters**: Fields inside the table will encompass: `Id` (GUID), `VIN` (Unique), `ModelName`, `BasePrice`, `Condition` (Worn, Fair, Good, Excellent), and `ColorHex`.

### 2. Backend API Routing (C# .NET 10)

- **Full CRUD Endpoints**: Write ASP.NET Core Minimal API endpoints to handle structural inventory modification:
  - `GET /api/inventory`: Retrieve the total active catalog.
  - `GET /api/inventory/{id}` — Fetch details for a specific vehicle by its ID.
  - `POST /api/inventory`: Create/intake a newly arrived starship asset.
  - `PUT /api/inventory/{id}`: Modify an existing vessel's attributes.
  - `DELETE /api/inventory/{id}`: Remove a decommissioned stock record.
- **Calculation Engine**: Implement deterministic financial algorithms (`decimal` type) to process loan parameters sent from the UI.

### 3. Frontend Presentation (React / TypeScript)

- **Selection Grid**: Render an administrative data table listing available in-stock fleet units for selection.
- **Amortization Panel**: Provide input controls for terms, down payments, and interest variables to execute live compound interest and monthly amortization payment calculations.
- **Visual Strategy**: Utilize static, lightweight UI image placeholders for all vehicles during this phase.

---

## ⛓️ Phase 2: Relational Expansion & Transactional Ledger

### 1. Database Relational Growth

- **Two-Table Schema**: Introduce the contractual database layer by appending the `Deals` table.
- **Foreign Key Constraint**: Wire up a strict relational link from `Deals` to the existing `InventoryUnits` table via an independent `InventoryUnitId` mapping key.

### 2. Transaction Completion Logic

- **Deal Submission Pipeline**: Construct a `POST /api/deals` transactional endpoint in the C# backend.
- **Unit of Work Locking**: Ensure that when a contract ledger row is written, the corresponding `InventoryUnit` is flagged or locked to prevent multi-broker allocation conflicts.

### 3. Frontend Upgrades

- **Static Asset Rendering**: Replace the Phase 1 image placeholders with dedicated, high-fidelity static image graphics of each individual spacecraft design category.
- **Checkout Workflow**: Implement a deal signature interface allowing the salesperson to submit completed financial configuration matrices directly to the relational backend.

---

## 🛸 Phase 3: The Enterprise Matrix & 3D Interactive Showroom

### 1. Advanced Architecture Refactoring (Option B Strategy)

- **Three-Table Hierarchy**: Fully isolate data normalization by introducing a master `SpacecraftModels` catalog definition table.
- **Schema Normalization Migration**:
  - `SpacecraftModels` holds immutable structural blueprint fields (Model Name, Engine Specs, Base Price, 3D Asset Paths).
  - `InventoryUnits` drops static descriptions and retains only serialized data (VIN, Condition, Current Location, Status).
  - `Deals` maps contracts to models and specific structural options.

### 2. Interactive 3D WebGL Interface

- **React Three Fiber Integration**: Embed a dynamic WebGL Canvas inside the application layout.
- **Asset Pipeline**: Preload optimized `.gltf` / `.glb` space structures into client-side cache using standard hooks.
- **Dynamic Mesh Modification**: Drill directly into model materials to alter hex paint color states on the fly without causing global asset reloads.
- **Wave Paint Surcharges**: Implement backend matching checks. The C# processor waives color modification premium fees only if the selected palette perfectly matches a physical asset currently sitting on the lot.

### 3. Theming & Polish

- **Default Dark Mode**: Configure the global application design tokens (Tailwind CSS) to utilize an enterprise space dark mode aesthetic by default.
