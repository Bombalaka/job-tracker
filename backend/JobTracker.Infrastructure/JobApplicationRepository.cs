using JobTracker.Application;
using JobTracker.Domain;
using Microsoft.EntityFrameworkCore;

namespace JobTracker.Infrastructure;

/// <summary>
/// EF Core implementation of IJobApplicationRepository.
/// Infrastructure implements interfaces defined in Application layer.
/// </summary>
public class JobApplicationRepository : IJobApplicationRepository
{
    private readonly JobTrackerDbContext _db;

    public JobApplicationRepository(JobTrackerDbContext db)
    {
        _db = db;
    }

    public async Task<JobApplication?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await _db.JobApplications.FindAsync([id], ct);
    }

    public async Task<IReadOnlyList<JobApplication>> GetAllAsync(ApplicationStatus? statusFilter = null, CancellationToken ct = default)
    {
        var query = _db.JobApplications.AsNoTracking();
        if (statusFilter.HasValue)
            query = query.Where(a => a.Status == statusFilter.Value);
        return await query.OrderByDescending(a => a.AppliedDate).ToListAsync(ct);
    }

    public async Task<JobApplication> AddAsync(JobApplication application, CancellationToken ct = default)
    {
        application.CreatedAt = application.UpdatedAt = DateTime.UtcNow;
        _db.JobApplications.Add(application);
        await _db.SaveChangesAsync(ct);
        return application;
    }

    public async Task<JobApplication?> UpdateAsync(JobApplication application, CancellationToken ct = default)
    {
        var existing = await _db.JobApplications.FindAsync([application.Id], ct);
        if (existing == null) return null;

        existing.CompanyName = application.CompanyName;
        existing.Position = application.Position;
        existing.Status = application.Status;
        existing.AppliedDate = application.AppliedDate;
        existing.ResumeContent = application.ResumeContent;
        existing.CoverLetterContent = application.CoverLetterContent;
        existing.Notes = application.Notes;
        existing.Feedback = application.Feedback;
        existing.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return existing;
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var existing = await _db.JobApplications.FindAsync([id], ct);
        if (existing == null) return false;
        _db.JobApplications.Remove(existing);
        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<JobApplication?> UpdateStatusAsync(Guid id, ApplicationStatus status, CancellationToken ct = default)
    {
        var existing = await _db.JobApplications.FindAsync([id], ct);
        if (existing == null) return null;
        existing.Status = status;
        existing.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return existing;
    }
}
