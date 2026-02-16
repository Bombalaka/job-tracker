using JobTracker.Application;

namespace JobTracker.Infrastructure;

/// <summary>
/// No-op implementation when Gemini API key is not configured.
/// Returns a helpful message instead of calling the API.
/// </summary>
public class NoOpAiReviewService : IAiReviewService
{
    public Task<string> ReviewResumeAsync(string resumeContent, CancellationToken ct = default) =>
        Task.FromResult("AI review is not configured. Set Gemini:ApiKey in appsettings.json or GOOGLE_API_KEY environment variable.");

    public Task<string> ReviewCoverLetterAsync(string coverLetterContent, CancellationToken ct = default) =>
        Task.FromResult("AI review is not configured. Set Gemini:ApiKey in appsettings.json or GOOGLE_API_KEY environment variable.");

    public Task<string> GetApplicationFeedbackAsync(string companyName, string position, string? notes, string? resumeContent, string? coverLetterContent, CancellationToken ct = default) =>
        Task.FromResult("AI review is not configured. Set Gemini:ApiKey in appsettings.json or GOOGLE_API_KEY environment variable.");
}
