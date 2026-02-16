using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace JobTracker.Infrastructure;

/// <summary>
/// Allows EF Core tools (e.g. migrations) to create DbContext at design time
/// when the API is not running. Reads connection string from appsettings.
/// </summary>
public class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<JobTrackerDbContext>
{
    public JobTrackerDbContext CreateDbContext(string[] args)
    {
        var basePath = Path.Combine(Directory.GetCurrentDirectory(), "..", "JobTracker.API");
        var configuration = new ConfigurationBuilder()
            .SetBasePath(basePath)
            .AddJsonFile("appsettings.json", optional: false)
            .Build();

        var optionsBuilder = new DbContextOptionsBuilder<JobTrackerDbContext>();
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? "Host=localhost;Port=5432;Database=jobtracker;Username=jobtracker;Password=jobtracker";
        optionsBuilder.UseNpgsql(connectionString);

        return new JobTrackerDbContext(optionsBuilder.Options);
    }
}
