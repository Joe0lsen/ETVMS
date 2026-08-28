# ETVMS — Extra-terrestrial Vehicle Management System

A dealership management system for starship brokers: a C# .NET Minimal API backend backed by MySQL, and a React/TypeScript frontend for browsing fleet inventory and running financing calculations.

This repo is currently at **Phase 1** (functional baseline) of a 3-phase roadmap — see `production_phases.md` and `phase1_implementation_plan.md` for the full plan and design decisions.

## Prerequisites

- **.NET 10 SDK** — https://dotnet.microsoft.com/download
- **Node.js** (v20+) and npm — https://nodejs.org/
- **MySQL Server 8.x**, running locally (or reachable) — a Windows service, Docker container, etc. all work.

## 1. Clone and check the SDK

```bash
git clone https://github.com/Joe0lsen/ETVMS.git
cd ETVMS
dotnet --version   # should print 10.x (pinned via global.json)
```

## 2. Set up the database

Connect to your MySQL server as an admin user and create a dedicated database and app user:

```sql
CREATE DATABASE etvms_db CHARACTER SET utf8mb4;
CREATE USER 'etvms_app'@'localhost' IDENTIFIED BY 'YourChosenPassword';
GRANT ALL PRIVILEGES ON etvms_db.* TO 'etvms_app'@'localhost';
FLUSH PRIVILEGES;
```

## 3. Configure the backend connection string

`Backend/ETVMS.Api/appsettings.Development.json` is **gitignored** (it holds real credentials) and must be created locally. Create it with:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=etvms_db;User=etvms_app;Password=YourChosenPassword;"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

## 4. Run the backend

```bash
cd Backend/ETVMS.Api
dotnet restore
dotnet run
```

On first run, EF Core applies migrations and seeds the database from `SeedData/inventory.csv` (100 starter units) automatically. Note the port it starts on from the console output (or `Properties/launchSettings.json`) — the frontend needs it in the next step.

Verify it's working:

```bash
curl http://localhost:<port>/api/inventory
```

You should get back a JSON array of 100 inventory units.

## 5. Configure and run the frontend

In a separate terminal:

```bash
cd Frontend
npm install
```

Check `Frontend/.env.development` and make sure `VITE_API_BASE_URL` matches the backend port from step 4 (defaults to `http://localhost:5226/api`):

```
VITE_API_BASE_URL=http://localhost:<port>/api
```

Then start the dev server:

```bash
npm run dev
```

Open the URL it prints (default `http://localhost:5173`) in a browser. You should see the fleet console: a searchable/filterable inventory list on the left, and a financing panel on the right that populates when you click a unit.

## Project structure

```
Backend/ETVMS.Api/    C# Minimal API — EF Core + Pomelo MySQL provider
Frontend/             React + TypeScript + Vite + Tailwind v4
inventory.csv         Source-of-record seed data (100 rows)
```

## Known deviations from the architecture doc

- EF Core is pinned to **9.0.0**, not 10.x, because Pomelo's MySQL provider (the community-maintained EF Core provider for MySQL) has no release targeting EF Core 10 yet. The project itself still targets and runs on **.NET 10**. See `phase1_implementation_plan.md` for details.
