namespace JobTracker.Infrastructure;

/// <summary>
/// Simple in-memory rate limiter for AI requests per day.
/// Resets at midnight UTC. Not persisted across app restarts.
/// </summary>
public class AiRateLimiter
{
    private int _count;
    private DateOnly _date;
    private readonly int _dailyLimit;
    private readonly object _lock = new();

    public AiRateLimiter(int dailyLimit = 50)
    {
        _dailyLimit = dailyLimit;
        _date = DateOnly.FromDateTime(DateTime.UtcNow);
    }

    public bool TryAcquire()
    {
        lock (_lock)
        {
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            if (today != _date)
            {
                _date = today;
                _count = 0;
            }
            if (_count >= _dailyLimit)
                return false;
            _count++;
            return true;
        }
    }

    public (int Used, int Limit) GetUsage()
    {
        lock (_lock)
        {
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            if (today != _date)
                return (0, _dailyLimit);
            return (_count, _dailyLimit);
        }
    }
}
