using JobTracker.Domain;

namespace JobTracker.Application;

/// <summary>
/// Repository interface - defines how we access job applications.
/// Application layer depends on this interface, not the concrete implementation.
/// This allows swapping PostgreSQL for SQLite or in-memory in tests.
/// </summary>
public interface IJobApplicationRepository
{
    Task<JobApplication?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<JobApplication>> GetAllAsync(ApplicationStatus? statusFilter = null, CancellationToken ct = default);
    Task<JobApplication> AddAsync(JobApplication application, CancellationToken ct = default);
    Task<JobApplication?> UpdateAsync(JobApplication application, CancellationToken ct = default);
    Task<bool> DeleteAsync(Guid id, CancellationToken ct = default);
    Task<JobApplication?> UpdateStatusAsync(Guid id, ApplicationStatus status, CancellationToken ct = default);
}
