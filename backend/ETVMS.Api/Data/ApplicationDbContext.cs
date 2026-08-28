using ETVMS.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ETVMS.Api.Data;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<InventoryUnit> InventoryUnits => Set<InventoryUnit>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<InventoryUnit>(entity =>
        {
            entity.HasIndex(u => u.VIN).IsUnique();
            entity.Property(u => u.VIN).HasMaxLength(50).IsRequired();
            entity.Property(u => u.Make).HasMaxLength(100).IsRequired();
            entity.Property(u => u.Model).HasMaxLength(100).IsRequired();
            entity.Property(u => u.Color).HasMaxLength(50).IsRequired();
            entity.Property(u => u.Condition).HasMaxLength(20).IsRequired();
            entity.Property(u => u.Cost).HasPrecision(18, 2);
        });
    }
}
