using DocumentFormat.OpenXml.Packaging;
using JobTracker.Application;
using UglyToad.PdfPig;

namespace JobTracker.Infrastructure;

/// <summary>
/// Extracts plain text from PDF and DOCX files.
/// </summary>
public class FileTextExtractor : IFileTextExtractor
{
    private static readonly HashSet<string> PdfExtensions = [".pdf"];
    private static readonly HashSet<string> DocxExtensions = [".docx", ".docm"];

    public async Task<string> ExtractTextAsync(Stream stream, string fileName, CancellationToken ct = default)
    {
        var ext = Path.GetExtension(fileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(ext))
            throw new ArgumentException("File must have an extension to determine format.", nameof(fileName));

        // Copy to MemoryStream so we can seek (required by PdfPig/OpenXml)
        using var ms = new MemoryStream();
        await stream.CopyToAsync(ms, ct);
        ms.Position = 0;

        if (PdfExtensions.Contains(ext))
            return ExtractFromPdf(ms);

        if (DocxExtensions.Contains(ext))
            return ExtractFromDocx(ms);

        throw new ArgumentException($"Unsupported file format: {ext}. Use PDF or DOCX.", nameof(fileName));
    }

    private static string ExtractFromPdf(Stream stream)
    {
        using var document = PdfDocument.Open(stream);
        var pages = document.GetPages();
        var parts = pages.Select(p => p.Text);
        return string.Join("\n\n", parts);
    }

    private static string ExtractFromDocx(Stream stream)
    {
        using var doc = WordprocessingDocument.Open(stream, false);
        var body = doc.MainDocumentPart?.Document?.Body;
        return body?.InnerText ?? "";
    }
}
