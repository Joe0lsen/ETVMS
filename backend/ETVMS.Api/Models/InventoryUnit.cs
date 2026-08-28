namespace ETVMS.Api.Models;

public class InventoryUnit
{
    public Guid Id { get; set; }
    public string VIN { get; set; } = string.Empty;
    public int Year { get; set; }
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public string Condition { get; set; } = "good"; // worn, fair, good, excellent
    public decimal Cost { get; set; }
}
