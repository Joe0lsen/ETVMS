using ETVMS.Api.Models;
using ETVMS.Api.Utilities;

namespace ETVMS.Api.Data;

public static class InventorySeeder
{
    public static void SeedFromCsvIfEmpty(ApplicationDbContext db)
    {
        if (db.InventoryUnits.Any()) return;

        var csvPath = Path.Combine(AppContext.BaseDirectory, "SeedData", "inventory.csv");
        var lines = File.ReadAllLines(csvPath);

        var units = new List<InventoryUnit>();
        foreach (var line in lines.Skip(1)) // skip header
        {
            if (string.IsNullOrWhiteSpace(line)) continue;
            var cols = line.Split(',');
            // VIN,Year,Make,Model,Color,Condition,Cost
            if (!ConditionNormalizer.TryNormalize(cols[5], out var condition))
                condition = "good"; // defensive fallback; shouldn't trigger with current CSV

            units.Add(new InventoryUnit
            {
                Id = Guid.NewGuid(),
                VIN = cols[0].Trim(), // stays a string even though it looks numeric
                Year = int.Parse(cols[1]),
                Make = cols[2].Trim(),
                Model = cols[3].Trim(),
                Color = cols[4].Trim(),
                Condition = condition,
                Cost = decimal.Parse(cols[6])
            });
        }

        db.InventoryUnits.AddRange(units);
        db.SaveChanges();
    }
}
