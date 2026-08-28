# 🛠️ Phase 1 Production Checklist: Full-Stack Baseline

This step-by-step checklist outlines the exact tasks required to complete Phase 1 of the ETVMS project using your custom 7-attribute inventory schema.

---

## 💾 Section 1: Data Hydration & Project Setup

### [ ] Task 1.1: Verify the Existing Inventory CSV

- Ensure your `inventory.csv` file is placed in your workspace root directory (backend).
- Confirm the file contains your 100 rows and matches these exact column headers:
  `VIN,Year,Make,Model,Color,Condition,Cost`

### [ ] Task 1.2: Initialize the Solution Environment

- **Backend**: Spin up a new C# .NET 10 project using the minimal web API architecture:
  `dotnet new webapi -n ETVMS.Api`
- **Frontend**: Initialize a new React project leveraging TypeScript and Vite in a parallel directory:
  `npm create vite@latest etvms-ui -- --template react-ts`
- Install core frontend dependencies inside the UI directory:
  `npm install tailwindcss lucide-react` (Configure Tailwind styles).

---

## 🗄️ Section 2: Data Persistence & Architecture (C#)

### [ ] Task 2.1: Model the Database Schema

- Create an `InventoryUnit.cs` entity class matching your single-table framework.
- Enforce exact primitive types using the C# `decimal` structure for financial columns to guarantee mathematical calculation safety:
  ```csharp
  public class InventoryUnit {
      public Guid Id { get; set; }
      public string VIN { get; set; } = string.Empty;
      public int Year { get; set; }
      public string Make { get; set; } = string.Empty;
      public string Model { get; set; } = string.Empty;
      public string Color { get; set; } = string.Empty;
      public string Condition { get; set; } = "Good"; // Worn, Fair, Good, Excellent
      public decimal Cost { get; set; }
  }
  ```

### [ ] Task 2.2: Establish Entity Framework Core & MySQL Connection

- Add EF Core NuGet dependencies to your `.csproj` file (`Pomelo.EntityFrameworkCore.MySql`).
- Create your `ApplicationDbContext.cs` class orchestrating the database tables mapping.
- Add a fluent configuration constraint in `OnModelCreating` to enforce that every starship `VIN` must be completely **Unique** in the database layout.
- Inject the MySQL database string inside your backend configurations file (`appsettings.json`).

### [ ] Task 2.3: Hydrate the Database from the CSV (Seed Data)

- Write a custom helper class or data initialization routine inside `Program.cs` that checks if your database is empty when the backend starts up.
- If empty, read the 100 rows from your `inventory.csv` file, parse the string data into strongly-typed `InventoryUnit` entities, and use EF Core to commit them to the database.

---

## 🔌 Section 3: REST API Build-Out (C# Minimal APIs)

### [ ] Task 3.1: Code the Phase 1 Endpoints

Write your endpoint map routes cleanly inside `Program.cs` or an isolated map routing class using fast, modern Minimal API configurations:

- **`POST /api/inventory`**: Accept an item configuration payload _without_ an ID, validate fields, save to MySQL, and return a `201 Created` status with the generated record.
- **`GET /api/inventory`**: Write a LINQ query to fetch all 100+ stock elements from the table, returning a list of items to the frontend.
- **`GET /api/inventory/{id}`**: Accept a GUID route parameter, locate the exact vehicle matching that ID, and return the item (or a `404 Not Found` if it doesn't exist).
- **`PUT /api/inventory/{id}`**: Accept a GUID and an edited payload, replace the old entry field values inside MySQL, and execute saving routines.
- **`DELETE /api/inventory/{id}`**: Remove the inventory unit row completely from the database.

### [ ] Task 3.2: Enable CORS Middleware

- Configure the cross-origin sharing policy in `Program.cs` allowing your local React server (e.g., port 5173) to dispatch HTTP calls to your C# backend port safely without triggering web security errors.

---

## 🎨 Section 4: Frontend Development & Calculation Logic (React)

### [ ] Task 4.1: Establish API Data Types & Services

- Create a clean file `src/types/api.ts` holding a clear TypeScript interface matching your backend's C# structural properties layout exactly.
- Write asynchronous fetch services to connect the UI to your `GET /api/inventory` and single `GET /api/inventory/{id}` endpoint blocks.

### [ ] Task 4.2: Build the Spacecraft Selection Interface

- Design a split-screen viewport layout.
- **Left Side Panel**: Create a clean card layout grid displaying your inventory items. Include a search or filter toggle allowing operators to browse by specific vehicle model names or conditions.
- **Right Side Panel**: Create an interactive financial control view area. When a user clicks a spacecraft card on the left panel, load that entire unit instance up as the active component state.

### [ ] Task 4.3: Incorporate Code Components for Visual Placeholders

- Because we have no 3D models or static images in Phase 1, create a decorative UI visual display box container.
- Render a layout filled with subtle CSS animations, vector grid icons, or a canvas sketch area containing text tags detailing the active ship stats (e.g., `[ 🛸 WIREFRAME DISPLAY AREA FOR VIN: ABC-123 ]`).

### [ ] Task 4.4: Code the Core Financial Engine Functions

Write isolated client-side utility algorithms inside a `utils/financeMath.ts` file using explicit mathematical definitions:

- **Amortization Calculator**: Build an input interface capturing user configurations for **Loan Term Months** (e.g., 24, 36, 60) and **Annual Interest Percentage Rate (APR)**. Calculate precise monthly installment totals using the standard amortization formula against the selected vehicle's `Cost`.
- **Compound Interest Calculator**: Compute the total cumulative interest paid across the complete life history timeline of the financing deal.
- **Total Cost of Ownership Projection**: Add base asset `Cost` values to interest totals to visually output a direct breakdown chart comparing **Upfront Cash Total** against **Total Financing Payments**.

---

## 🧪 Section 5: Verification & End-to-End System Test

### [ ] Task 5.1: Execute CRUD Testing Verification Flow

- Fire up your backend and use an API testing utility or your code forms to submit a new starship asset to `POST /api/inventory`.
- Verify that your item appears in the full `GET /api/inventory` collection response list.
- Use your development endpoint `GET /api/inventory/{id}` to verify you can pull that specific unit back independently.
- Run an update mutation script through `PUT` and confirm deletions wipe the entity completely out of your MySQL tracking log.

### [ ] Task 5.2: Verify Front-to-Back Logic Continuity

- Launch your Vite UI app server, select a custom vehicle row from your table list display, update loan parameter settings sliders, and confirm the monthly payments update instantly on the screen without math truncation bugs.
