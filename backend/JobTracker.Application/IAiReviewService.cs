namespace JobTracker.Application;

/// <summary>
/// AI-powered review service for resumes, cover letters, and application feedback.
/// Application layer defines the interface; Infrastructure implements with Gemini.
/// </summary>
public interface IAiReviewService
{
    Task<string> ReviewResumeAsync(string resumeContent, CancellationToken ct = default);
    Task<string> ReviewCoverLetterAsync(string coverLetterContent, CancellationToken ct = default);
    Task<string> GetApplicationFeedbackAsync(string companyName, string position, string? notes, string? resumeContent, string? coverLetterContent, CancellationToken ct = default);
}
