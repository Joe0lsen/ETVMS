# ETVMS (Extra-terrestrial Vehicle Management System) Architecture Document

## 1. Executive Summary
The Extra-terrestrial Vehicle Management System (ETVMS) is an enterprise-grade Dealership Management System (DMS) tailored for starship brokers and fleet administrators. It bridges the gap between client-side interactive WebGL 3D configuration and high-integrity financial calculations. The system utilizes a decoupled architecture with a React/TypeScript frontend, a high-performance C# .NET 10 REST API, and a highly normalized transactional MySQL database.

---

## 2. Core Architectural Philosophy
*   **Separation of Concerns**: Complete decoupling of the 3D presentation logic, local client UI state, server business domain, and relational data layers.
*   **Data Normalization (Option B Strategy)**: Separation of abstract "Catalog Models" from physical "Inventory Units" to support complex in-stock validations and variable customization surcharges.
*   **Deterministic Financial Calculations**: Execution of critical interest, amortization, and currency math on the server using specialized fixed-point types (`decimal`) to avoid floating-point errors.
*   **Type Safety**: End-to-end typing via TypeScript 5.x on the client and C# 14 on the server, minimizing runtime integration boundaries.

---

## 3. High-Level Architecture Diagram

```
┌────────────────────────────────────────────────────────┐
│                   FRONTEND (React + TS)                │
│  ┌───────────────────────┐   ┌──────────────────────┐  │
│  │   3D Canvas (R3F)     │   │   Financial Panel    │  │
│  └───────────▲───────────┘   └───────────▲──────────┘  │
│              │                           │             │
│              └─────────────┬─────────────┘             │
│                    React Lifted State                  │
└────────────────────────────┼───────────────────────────┘
                             │ HTTP REST / JSON DTOs
                             ▼
┌────────────────────────────────────────────────────────┐
│               BACKEND GATEWAY (C# .NET 10)             │
│  ┌───────────────────────┐   ┌──────────────────────┐  │
│  │   Minimal API Routes  │   │ Financial Engine     │  │
│  └───────────┬───────────┘   └──────────────────────┘  │
│              │ LINQ Queries / Unit of Work             │
│              ▼                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │             Entity Framework Core 10             │  │
│  └───────────────────────┬──────────────────────────┘  │
└──────────────────────────┼─────────────────────────────┘
                           │ SQL Queries (ACID Transactions)
                           ▼
┌────────────────────────────────────────────────────────┐
│                 DATABASE (MySQL Server)                │
└────────────────────────────────────────────────────────┘
```

---

## 4. Technology Stack Specification

### 4.1 Frontend Layer
*   **Core Engine**: React 19 SPA (Single Page Application).
*   **Language Compiler**: TypeScript 5.x.
*   **Asset Bundler & Builder**: Vite.
*   **Styling Engine**: Tailwind CSS v4 + shadcn/ui.
*   **3D Graphics Pipeline**:
    *   `three.js`: Underlying WebGL structural context.
    *   `@react-three/fiber` (R3F): Declarative React wrapper for scene structures.
    *   `@react-three/drei`: Functional utilities for optimized glTF/glb camera asset rendering.

### 4.2 Backend Layer
*   **Framework & Runtime**: ASP.NET Core Minimal APIs / .NET 10 / C# 14.
*   **Data Mapper ORM**: Entity Framework Core 10 (EF Core).
*   **Format Serializer**: `System.Text.Json` (utilizing performance source generators).

### 4.3 Storage Layer
*   **Database Host**: MySQL 9.x Server.
*   **Storage Engine Configuration**: InnoDB (Mandatory for ACID transactional compliance and structural foreign keys).

---

## 5. Relational Database Schema Design

The structural layout segregates generic inventory models from physical assets to achieve deep state-matching constraints.

### 5.1 Entities and Tables Definition

```
┌────────────────────────────────┐
│   SpacecraftModels (Catalog)   │
├────────────────────────────────┤
│ Id (Guid, PK)                  │
│ ModelName (Varchar 100)        │
│ BasePrice (Decimal 18,2)       │
│ ModelAssetPath (Varchar 255)   │
└───────────────┬────────────────┘
                │ 1
                │
                │ Has Many
                ▼ 0..N
┌────────────────────────────────┐
│  InventoryUnits (In-Stock)     │
├────────────────────────────────┤
│ Id (Guid, PK)                  │
│ SpacecraftModelId (Guid, FK)   │
│ VIN (Varchar 17, Unique)       │
│ Condition (Varchar 20, Enum)   │
│ FactoryColorHex (Varchar 7)    │
└───────────────┬────────────────┘
                │ 1
                │
                │ Links To
                ▼ 0..N
┌────────────────────────────────┐
│        Deals (Ledger)          │
├────────────────────────────────┤
│ Id (Guid, PK)                  │
│ InventoryUnitId (Guid, FK)     │
│ CustomerName (Varchar 150)     │
│ TermMonths (Int)               │
│ DownPayment (Decimal 18,2)     │
│ InterestRate (Decimal 5,4)     │
│ TotalCalculatedCost (Dec 18,2) │
└────────────────────────────────┘
```

#### 1. `SpacecraftModels` (Abstract Catalog)
Stores generic structural archetypes offered by the dealership group.
*   `Id` (GUID, Primary Key): Unique row identifier.
*   `ModelName` (VARCHAR): Commercial descriptor (e.g., `"Interceptor-X"`).
*   `BasePrice` (DECIMAL 18,2): Standard baseline cost in primary currency units.
*   `ModelAssetPath` (VARCHAR): Localizer path pointing to structural 3D file layers.

#### 2. `InventoryUnits` (Physical Showroom Assets)
Tracks real items physically on location. Holds metadata tied to distinct units.
*   `Id` (GUID, Primary Key): Unique asset identifier.
*   `SpacecraftModelId` (GUID, Foreign Key): Links back to parent template.
*   `VIN` (VARCHAR, Unique Index): Unique identification stamp.
*   `Condition` (VARCHAR/ENUM): Physical metric evaluation (`Worn`, `Fair`, `Good`, `Excellent`).
*   `FactoryColorHex` (VARCHAR): Factory-applied chemical hex code (e.g., `"#F5F7FA"`).

#### 3. `Deals` (Transactional Sales Contracts)
Stores financial legal documents generated upon contract lock.
*   `Id` (GUID, Primary Key): Corporate contract index reference.
*   `InventoryUnitId` (GUID, Foreign Key): Binds transaction to a specific VIN asset.
*   `CustomerName` (VARCHAR): Legal entity identifier.
*   `TermMonths` (INT): Total financing period length.
*   `DownPayment` (DECIMAL 18,2): Capital committed upfront.
*   `InterestRate` (DECIMAL 5,4): Fractional compound interest factor.
*   `TotalCalculatedCost` (DECIMAL 18,2): Auditable final transaction ledger amount.

---

## 6. Component Interaction & State Strategy

The application explicitly avoids third-party structural stores (like Redux or Zustand) to validate native execution patterns using React's architecture.

### 6.1 State Lifecycles (The React Way)
*   **State Location**: Lifted completely up to the parent shell layout (`VehicleDashboard.tsx`).
*   **Unidirectional Flow**:
    *   `VehicleDashboard.tsx` maintains active primitives: `selectedCondition`, `selectedColorHex`, `inventoryStatus`, and `paintSurcharge`.
    *   Primitives stream directly down as immutable **props** into the 3D sub-component context (`SpaceCanvas.tsx` ➔ `Spacecraft.tsx`).
    *   State-altering hooks stream down as structural callbacks (`onColorChange`, `onConditionChange`) into the administrative controller dashboard panel (`FinancialPanel.tsx`).

### 6.2 Three-State Inventory Matrix Lifecycle
Whenever a user modifies selections within `FinancialPanel.tsx`, the client fires an immediate check to the backend to resolve availability statuses:

1.  **`IN_STOCK` (Perfect Match)**:
    *   *Condition*: Database finds an unsold `InventoryUnit` where `Condition == UserCondition` AND `FactoryColorHex == UserColorHex`.
    *   *Action*: Paint surcharge is locked at `$0.00`. UI prints standard confirmation badges.
2.  **`IN_STOCK_CUSTOM_ORDER` (Modded Variant Match)**:
    *   *Condition*: Database matches an available unit where `Condition == UserCondition`, but `FactoryColorHex != UserColorHex`.
    *   *Action*: The asset exists but requires modification. The backend appends a custom modification premium (e.g., `+$3,200`). UI alters status to specify modification parameters.
3.  **`NOT_IN_STOCK` (System Void)**:
    *   *Condition*: Database contains zero physical inventory units matching the user's targeted structural condition parameter.
    *   *Action*: UI displays a warning notification container, financial breakdown lists fold down, and operation execution submission keys lock completely.

---

## 7. API and Business Engine Engineering

### 7.1 Financial Core Calculators
All math processing is routed through explicit C# mathematical abstractions using dedicated numeric engines.

#### 1. Loan Amortization Equation
The backend calculates ongoing multi-planetary loans using the standard amortization formula:

$$PMT = P 	imes rac{r(1 + r)^n}{(1 + r)^n - 1}$$

Where:
*   $PMT$ = Computed Monthly Installment Amount.
*   $P$ = Principle balance value ($	ext{Base Vehicle Price} + 	ext{Paint Surcharge} - 	ext{Down Payment}$).
*   $r$ = Fragmented monthly interest factor ($	ext{Annual Percentage Rate} \div 12$).
*   $n$ = Contract duration expressed in months.

#### 2. Currency Transformation Engine
To execute standard conversion operations between USD and universal Republic Credits (RC), the system maps variables through a pure abstraction pipeline (`CurrencyConversionService`):
*   **Exchange Reference Const**: $1 	ext{ USD} = 1.42 	ext{ Republic Credits}$.
*   **Data Strategy**: All core database records reside inside static storage in USD bases. The frontend retains full numeric data formats in base form, mapping conversions across output display format filters dynamically at execution.

---

## 8. Non-Functional System Benchmarks

*   **Render Performance Threshold**: 3D mesh node structural manipulation occurs on the active web canvas layer by altering properties in place. This avoids asset re-fetching or framework re-renders, keeping viewport update metrics consistently pinned at a smooth 60 FPS.
*   **Database Concurrency Architecture**: The database handles heavy transaction traffic using InnoDB row-level locking profiles. This ensures financial variables can be adjusted on active contracts while inventory rows are updated simultaneously, completely eliminating lock contention risks.
*   **Memory Footprint Management**: To optimize client performance, Three.js file processing paths use preloading schemes. When configuration changes happen, the system cleans up unused canvas elements automatically, preventing memory leaks during long configuration sessions.