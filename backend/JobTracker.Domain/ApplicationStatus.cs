namespace JobTracker.Domain;

/// <summary>
/// Represents the current stage of a job application in the hiring pipeline.
/// </summary>
public enum ApplicationStatus
{
    Applied,
    Screening,
    Interviewing,
    Offered,
    Rejected,
    Withdrawn
}
