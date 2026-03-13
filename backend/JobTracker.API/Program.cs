using System.Text.Json.Serialization;
using JobTracker.Application;
using JobTracker.Domain;
using JobTracker.Infrastructure;
using Microsoft.EntityFrameworkCore;

// Load .env (keeps API key out of appsettings)
var envPaths = new[]
{
    Path.Combine(Directory.GetCurrentDirectory(), ".env"),
    Path.Combine(Directory.GetCurrentDirectory(), "JobTracker.API", ".env"),
    Path.Combine(Directory.GetCurrentDirectory(), "backend", "JobTracker.API", ".env"),
};
foreach (var envPath in envPaths)
{
    if (File.Exists(envPath))
    {
        foreach (var line in File.ReadAllLines(envPath))
        {
            var trimmed = line.Trim();
            if (trimmed.Length == 0 || trimmed.StartsWith('#')) continue;
            var eq = trimmed.IndexOf('=');
            if (eq > 0)
            {
                var key = trimmed[..eq].Trim();
                var value = trimmed[(eq + 1)..].Trim().Trim('"').Trim('\'');
                Environment.SetEnvironmentVariable(key, value);
            }
        }
        break;
    }
}

var builder = WebApplication.CreateBuilder(args);

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

// DbContext + PostgreSQL
builder.Services.AddDbContext<JobTrackerDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// Repository
builder.Services.AddScoped<IJobApplicationRepository, JobApplicationRepository>();

// File text extraction (PDF, DOCX)
builder.Services.AddSingleton<IFileTextExtractor, FileTextExtractor>();

// AI rate limiter (configurable daily limit)
var aiLimit = builder.Configuration.GetValue("Gemini:DailyLimit", 50);
builder.Services.AddSingleton(new AiRateLimiter(aiLimit));

// AI Review (Gemini) - key from .env (GOOGLE_API_KEY) or appsettings
builder.Services.AddSingleton<IAiReviewService>(sp =>
{
    var config = sp.GetRequiredService<IConfiguration>();
    var key = Environment.GetEnvironmentVariable("GOOGLE_API_KEY");
    if (string.IsNullOrWhiteSpace(key))
        key = config["Gemini:ApiKey"];
    return string.IsNullOrWhiteSpace(key)
        ? new NoOpAiReviewService()
        : new GeminiAiReviewService(config);
});

builder.Services.AddOpenApi();
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

app.UseCors();
app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

// CRUD: List (with optional status filter)
app.MapGet("/api/applications", async (
    ApplicationStatus? status,
    IJobApplicationRepository repo,
    CancellationToken ct) =>
{
    var list = await repo.GetAllAsync(status, ct);
    return Results.Ok(list);
})
.WithName("GetApplications");

// CRUD: Get by id
app.MapGet("/api/applications/{id:guid}", async (
    Guid id,
    IJobApplicationRepository repo,
    CancellationToken ct) =>
{
    var application = await repo.GetByIdAsync(id, ct);
    return application is null ? Results.NotFound() : Results.Ok(application);
})
.WithName("GetApplication");

// CRUD: Create
app.MapPost("/api/applications", async (
    CreateApplicationRequest req,
    IJobApplicationRepository repo,
    CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(req.CompanyName))
        return Results.BadRequest("CompanyName is required");
    if (string.IsNullOrWhiteSpace(req.Position))
        return Results.BadRequest("Position is required");
    var entity = new JobApplication
    {
        Id = Guid.NewGuid(),
        CompanyName = req.CompanyName,
        Position = req.Position,
        Status = req.Status,
        AppliedDate = ToUtc(req.AppliedDate),
        ResumeContent = req.ResumeContent,
        CoverLetterContent = req.CoverLetterContent,
        Notes = req.Notes
    };
    var created = await repo.AddAsync(entity, ct);
    return Results.Created($"/api/applications/{created.Id}", created);
})
.WithName("CreateApplication");

// CRUD: Update
app.MapPut("/api/applications/{id:guid}", async (
    Guid id,
    UpdateApplicationRequest req,
    IJobApplicationRepository repo,
    CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(req.CompanyName))
        return Results.BadRequest("CompanyName is required");
    if (string.IsNullOrWhiteSpace(req.Position))
        return Results.BadRequest("Position is required");
    var existing = await repo.GetByIdAsync(id, ct);
    if (existing is null) return Results.NotFound();

    existing.CompanyName = req.CompanyName;
    existing.Position = req.Position;
    existing.Status = req.Status;
    existing.AppliedDate = ToUtc(req.AppliedDate);
    existing.ResumeContent = req.ResumeContent;
    existing.CoverLetterContent = req.CoverLetterContent;
    existing.Notes = req.Notes;
    existing.Feedback = req.Feedback;

    var updated = await repo.UpdateAsync(existing, ct);
    return Results.Ok(updated);
})
.WithName("UpdateApplication");

// CRUD: Update status only
app.MapPatch("/api/applications/{id:guid}/status", async (
    Guid id,
    UpdateStatusRequest req,
    IJobApplicationRepository repo,
    CancellationToken ct) =>
{
    var updated = await repo.UpdateStatusAsync(id, req.Status, ct);
    return updated is null ? Results.NotFound() : Results.Ok(updated);
})
.WithName("UpdateApplicationStatus");

// AI: Usage (optional - check remaining requests)
app.MapGet("/api/ai/usage", (AiRateLimiter limiter) =>
{
    var (used, limit) = limiter.GetUsage();
    return Results.Ok(new { used, limit, remaining = limit - used });
})
.WithName("GetAiUsage");

// AI: Review resume
app.MapPost("/api/ai/review-resume", async (
    ReviewResumeRequest req,
    IAiReviewService ai,
    AiRateLimiter limiter,
    CancellationToken ct) =>
{
    if (!limiter.TryAcquire())
        return Results.Json(new { error = "Daily AI limit reached. Try again tomorrow." }, statusCode: 429);
    if (string.IsNullOrWhiteSpace(req.Content))
        return Results.BadRequest("Content is required");
    var feedback = await ai.ReviewResumeAsync(req.Content, ct);
    return Results.Ok(new { feedback });
})
.WithName("ReviewResume");

// AI: Extract text from file (for forms that store content)
app.MapPost("/api/ai/extract-file-text", async (
    IFormFile file,
    IFileTextExtractor extractor,
    CancellationToken ct) =>
{
    if (file == null || file.Length == 0)
        return Results.BadRequest("File is required");
    const long maxBytes = 5 * 1024 * 1024; // 5MB
    if (file.Length > maxBytes)
        return Results.BadRequest("File must be 5MB or less");
    try
    {
        await using var stream = file.OpenReadStream();
        var content = await extractor.ExtractTextAsync(stream, file.FileName, ct);
        return Results.Ok(new { text = content ?? "" });
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(ex.Message);
    }
})
.WithName("ExtractFileText")
.DisableAntiforgery();

// AI: Review resume (file upload)
app.MapPost("/api/ai/review-resume-file", async (
    IFormFile file,
    IFileTextExtractor extractor,
    IAiReviewService ai,
    AiRateLimiter limiter,
    CancellationToken ct) =>
{
    if (!limiter.TryAcquire())
        return Results.Json(new { error = "Daily AI limit reached. Try again tomorrow." }, statusCode: 429);
    if (file == null || file.Length == 0)
        return Results.BadRequest("File is required");
    const long maxBytes = 5 * 1024 * 1024; // 5MB
    if (file.Length > maxBytes)
        return Results.BadRequest("File must be 5MB or less");
    try
    {
        await using var stream = file.OpenReadStream();
        var content = await extractor.ExtractTextAsync(stream, file.FileName, ct);
        if (string.IsNullOrWhiteSpace(content))
            return Results.BadRequest("Could not extract text from file. Ensure it contains readable text.");
        var feedback = await ai.ReviewResumeAsync(content, ct);
        return Results.Ok(new { feedback });
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(ex.Message);
    }
})
.WithName("ReviewResumeFile")
.DisableAntiforgery();

// AI: Review cover letter (file upload)
app.MapPost("/api/ai/review-cover-letter-file", async (
    IFormFile file,
    IFileTextExtractor extractor,
    IAiReviewService ai,
    AiRateLimiter limiter,
    CancellationToken ct) =>
{
    if (!limiter.TryAcquire())
        return Results.Json(new { error = "Daily AI limit reached. Try again tomorrow." }, statusCode: 429);
    if (file == null || file.Length == 0)
        return Results.BadRequest("File is required");
    const long maxBytes = 5 * 1024 * 1024; // 5MB
    if (file.Length > maxBytes)
        return Results.BadRequest("File must be 5MB or less");
    try
    {
        await using var stream = file.OpenReadStream();
        var content = await extractor.ExtractTextAsync(stream, file.FileName, ct);
        if (string.IsNullOrWhiteSpace(content))
            return Results.BadRequest("Could not extract text from file. Ensure it contains readable text.");
        var feedback = await ai.ReviewCoverLetterAsync(content, ct);
        return Results.Ok(new { feedback });
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(ex.Message);
    }
})
.WithName("ReviewCoverLetterFile")
.DisableAntiforgery();

// AI: Review cover letter
app.MapPost("/api/ai/review-cover-letter", async (
    ReviewCoverLetterRequest req,
    IAiReviewService ai,
    AiRateLimiter limiter,
    CancellationToken ct) =>
{
    if (!limiter.TryAcquire())
        return Results.Json(new { error = "Daily AI limit reached. Try again tomorrow." }, statusCode: 429);
    if (string.IsNullOrWhiteSpace(req.Content))
        return Results.BadRequest("Content is required");
    var feedback = await ai.ReviewCoverLetterAsync(req.Content, ct);
    return Results.Ok(new { feedback });
})
.WithName("ReviewCoverLetter");

// AI: Application feedback
app.MapPost("/api/ai/application-feedback", async (
    ApplicationFeedbackRequest req,
    IAiReviewService ai,
    AiRateLimiter limiter,
    CancellationToken ct) =>
{
    if (!limiter.TryAcquire())
        return Results.Json(new { error = "Daily AI limit reached. Try again tomorrow." }, statusCode: 429);
    var feedback = await ai.GetApplicationFeedbackAsync(
        req.CompanyName,
        req.Position,
        req.Notes,
        req.ResumeContent,
        req.CoverLetterContent,
        ct);
    return Results.Ok(new { feedback });
})
.WithName("ApplicationFeedback");

// CRUD: Delete
app.MapDelete("/api/applications/{id:guid}", async (
    Guid id,
    IJobApplicationRepository repo,
    CancellationToken ct) =>
{
    var deleted = await repo.DeleteAsync(id, ct);
    return deleted ? Results.NoContent() : Results.NotFound();
})
.WithName("DeleteApplication");

// Apply migrations on startup (for dev; in prod use separate migration step)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<JobTrackerDbContext>();
    await db.Database.MigrateAsync();
}

app.Run();

// PostgreSQL requires UTC for timestamp with time zone
static DateTime ToUtc(DateTime d) =>
    d.Kind == DateTimeKind.Utc ? d : DateTime.SpecifyKind(d, DateTimeKind.Utc);

// DTOs
record CreateApplicationRequest(
    string CompanyName,
    string Position,
    ApplicationStatus Status,
    DateTime AppliedDate,
    string? ResumeContent,
    string? CoverLetterContent,
    string? Notes);

record UpdateApplicationRequest(
    string CompanyName,
    string Position,
    ApplicationStatus Status,
    DateTime AppliedDate,
    string? ResumeContent,
    string? CoverLetterContent,
    string? Notes,
    string? Feedback);

record UpdateStatusRequest(ApplicationStatus Status);

record ReviewResumeRequest(string Content);
record ReviewCoverLetterRequest(string Content);
record ApplicationFeedbackRequest(
    string CompanyName,
    string Position,
    string? Notes,
    string? ResumeContent,
    string? CoverLetterContent);
