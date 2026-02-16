namespace JobTracker.Domain;

/// <summary>
/// Core domain entity representing a single job application.
/// Contains no dependencies - pure business data.
/// </summary>
public class JobApplication
{
    public Guid Id { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;
    public ApplicationStatus Status { get; set; }
    public DateTime AppliedDate { get; set; }
    public string? ResumeContent { get; set; }
    public string? CoverLetterContent { get; set; }
    public string? Notes { get; set; }
    public string? Feedback { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
