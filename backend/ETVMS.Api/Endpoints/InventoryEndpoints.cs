using ETVMS.Api.Data;
using ETVMS.Api.Models;
using ETVMS.Api.Utilities;
using Microsoft.EntityFrameworkCore;

namespace ETVMS.Api.Endpoints;

public static class InventoryEndpoints
{
    public static void MapInventoryEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/inventory");

        group.MapGet("/", async (ApplicationDbContext db) =>
            await db.InventoryUnits.AsNoTracking().ToListAsync());

        group.MapGet("/{id:guid}", async (Guid id, ApplicationDbContext db) =>
            await db.InventoryUnits.FindAsync(id) is { } unit
                ? Results.Ok(unit)
                : Results.NotFound());

        group.MapPost("/", async (InventoryUnit input, ApplicationDbContext db) =>
        {
            if (!ConditionNormalizer.TryNormalize(input.Condition, out var condition))
                return Results.ValidationProblem(new Dictionary<string, string[]>
                    { ["Condition"] = ["Must be one of worn, fair, good, excellent."] });

            var unit = new InventoryUnit
            {
                Id = Guid.NewGuid(),
                VIN = input.VIN.Trim(),
                Year = input.Year,
                Make = input.Make.Trim(),
                Model = input.Model.Trim(),
                Color = input.Color.Trim(),
                Condition = condition,
                Cost = input.Cost
            };
            db.InventoryUnits.Add(unit);
            await db.SaveChangesAsync();
            return Results.Created($"/api/inventory/{unit.Id}", unit);
        });

        group.MapPut("/{id:guid}", async (Guid id, InventoryUnit input, ApplicationDbContext db) =>
        {
            var existing = await db.InventoryUnits.FindAsync(id);
            if (existing is null) return Results.NotFound();
            if (!ConditionNormalizer.TryNormalize(input.Condition, out var condition))
                return Results.ValidationProblem(new Dictionary<string, string[]>
                    { ["Condition"] = ["Must be one of worn, fair, good, excellent."] });

            existing.VIN = input.VIN.Trim();
            existing.Year = input.Year;
            existing.Make = input.Make.Trim();
            existing.Model = input.Model.Trim();
            existing.Color = input.Color.Trim();
            existing.Condition = condition;
            existing.Cost = input.Cost;
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        group.MapDelete("/{id:guid}", async (Guid id, ApplicationDbContext db) =>
        {
            var existing = await db.InventoryUnits.FindAsync(id);
            if (existing is null) return Results.NotFound();
            db.InventoryUnits.Remove(existing);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });
    }
}
