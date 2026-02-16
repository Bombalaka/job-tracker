using Microsoft.EntityFrameworkCore;
using JobTracker.Domain;

namespace JobTracker.Infrastructure;

/// <summary>
/// Entity Framework DbContext for the job tracker.
/// Maps our domain entities to PostgreSQL tables.
/// </summary>
public class JobTrackerDbContext : DbContext
{
    public JobTrackerDbContext(DbContextOptions<JobTrackerDbContext> options)
        : base(options)
    {
    }

    public DbSet<JobApplication> JobApplications => Set<JobApplication>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<JobApplication>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.CompanyName).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Position).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Notes).HasMaxLength(2000);
            entity.Property(e => e.Feedback).HasMaxLength(4000);
            entity.Property(e => e.ResumeContent).HasMaxLength(10000);
            entity.Property(e => e.CoverLetterContent).HasMaxLength(10000);
            entity.Property(e => e.Status).HasConversion<string>();
        });
    }
}
