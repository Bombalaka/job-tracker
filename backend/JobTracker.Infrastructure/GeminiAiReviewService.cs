using Google.GenAI;
using Google.GenAI.Types;
using JobTracker.Application;
using Microsoft.Extensions.Configuration;

namespace JobTracker.Infrastructure;

/// <summary>
/// Gemini-powered implementation of IAiReviewService.
/// Provides honest, constructive feedback on resumes, cover letters, and applications.
/// </summary>
public class GeminiAiReviewService : IAiReviewService
{
    private readonly Client _client;
    private readonly string _model;

    public GeminiAiReviewService(IConfiguration configuration)
    {
        // Priority: env var (from .env or system) first, then appsettings
        var apiKey = System.Environment.GetEnvironmentVariable("GOOGLE_API_KEY");
        if (string.IsNullOrWhiteSpace(apiKey))
            apiKey = configuration["Gemini:ApiKey"];
        if (string.IsNullOrWhiteSpace(apiKey))
            throw new InvalidOperationException("Gemini API key not configured. Set GOOGLE_API_KEY in .env or env vars, or Gemini:ApiKey in appsettings.");
        _client = new Client(apiKey: apiKey);
        _model = configuration["Gemini:Model"] ?? "gemini-2.5-flash";
    }

    public async Task<string> ReviewResumeAsync(string resumeContent, CancellationToken ct = default)
    {
        var prompt = """
            You are a brutally honest but supportive career coach with a dry, witty sense of humor. Review this resume.
            Be direct and a little sassy—throw in light roasts or cheeky comments (e.g., "Or you could just marry rich and skip the grind, but let's assume you want this job"). Stay polite and constructive. Never be cruel.
            Cover: 1) Clarity and structure 2) Impact and quantifiable achievements 3) Gaps or weak areas 4) ATS tailoring 5) Specific improvements.
            Use bullet points. Keep it fun to read but actually helpful.
            """;
        var fullPrompt = $"{prompt}\n\n--- RESUME ---\n{resumeContent}";
        return await GenerateAsync(fullPrompt, ct);
    }

    public async Task<string> ReviewCoverLetterAsync(string coverLetterContent, CancellationToken ct = default)
    {
        var prompt = """
            You are a witty, no-BS career coach. Review this cover letter with honesty and a touch of sass.
            Be direct and playful—light roasts are fine (e.g., "This reads like ChatGPT had a boring day"). Stay polite and constructive. Never be mean.
            Cover: 1) Interest and fit for the role 2) Specificity vs generic fluff 3) Tone and professionalism 4) Length 5) Specific improvements.
            Use bullet points. Make it entertaining but actually useful.
            """;
        var fullPrompt = $"{prompt}\n\n--- COVER LETTER ---\n{coverLetterContent}";
        return await GenerateAsync(fullPrompt, ct);
    }

    public async Task<string> GetApplicationFeedbackAsync(
        string companyName,
        string position,
        string? notes,
        string? resumeContent,
        string? coverLetterContent,
        CancellationToken ct = default)
    {
        var parts = new List<string>
        {
            $"Company: {companyName}",
            $"Position: {position}",
        };
        if (!string.IsNullOrWhiteSpace(notes))
            parts.Add($"Notes: {notes}");
        if (!string.IsNullOrWhiteSpace(resumeContent))
            parts.Add($"Resume (excerpt): {resumeContent[..Math.Min(1500, resumeContent.Length)]}");
        if (!string.IsNullOrWhiteSpace(coverLetterContent))
            parts.Add($"Cover letter (excerpt): {coverLetterContent[..Math.Min(1000, coverLetterContent.Length)]}");

        var context = string.Join("\n\n", parts);
        var prompt = """
            You are a blunt but supportive career advisor with a dry sense of humor. Review this job application.
            Be honest and a little cheeky—light roasts are welcome (e.g., "Your odds are better than winning the lottery, but let's improve them"). Stay polite and constructive. Never be cruel.
            Cover: 1) Fit between materials and role 2) Red flags or gaps 3) Tips to improve chances 4) Realistic strengths and weaknesses.
            Use bullet points. Make it fun to read but genuinely helpful.
            """;
        var fullPrompt = $"{prompt}\n\n--- APPLICATION ---\n{context}";
        return await GenerateAsync(fullPrompt, ct);
    }

    private async Task<string> GenerateAsync(string prompt, CancellationToken ct)
    {
        try
        {
            var config = new GenerateContentConfig
            {
                Temperature = 0.6f,
                MaxOutputTokens = 8192,
            };
            var response = await _client.Models.GenerateContentAsync(
                model: _model,
                contents: prompt,
                config: config);
            var text = response.Candidates?[0]?.Content?.Parts?[0]?.Text;
            return text?.Trim() ?? "No feedback generated.";
        }
        catch (Exception ex)
        {
            return $"AI request failed: {ex.Message}. Check your API key and that the Gemini API is enabled.";
        }
    }
}
