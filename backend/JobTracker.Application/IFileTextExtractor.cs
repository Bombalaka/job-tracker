namespace JobTracker.Application;

/// <summary>
/// Extracts plain text from uploaded files (PDF, DOCX).
/// Application layer defines the interface; Infrastructure implements.
/// </summary>
public interface IFileTextExtractor
{
    /// <summary>
    /// Extracts text from a file stream. Supports PDF and DOCX.
    /// </summary>
    /// <param name="stream">File content stream</param>
    /// <param name="fileName">Original file name (used to detect format by extension)</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Extracted plain text</returns>
    /// <exception cref="ArgumentException">Unsupported file format</exception>
    Task<string> ExtractTextAsync(Stream stream, string fileName, CancellationToken ct = default);
}
