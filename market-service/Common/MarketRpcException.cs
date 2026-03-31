namespace MarketService.Common;

public sealed class MarketRpcException : Exception
{
    public MarketRpcException(int statusCode, string message, object? details = null)
        : base(message)
    {
        StatusCode = statusCode;
        Details = details;
    }

    public int StatusCode { get; }

    public object? Details { get; }

    public MarketErrorPayload ToPayload()
    {
        return new MarketErrorPayload(StatusCode, Message, Details);
    }

    public static MarketRpcException BadRequest(string message, object? details = null)
    {
        return new MarketRpcException(400, message, details);
    }

    public static MarketRpcException NotFound(string message, object? details = null)
    {
        return new MarketRpcException(404, message, details);
    }

    public static MarketRpcException Internal(string message, object? details = null)
    {
        return new MarketRpcException(500, message, details);
    }
}

public sealed record MarketErrorPayload(int StatusCode, string Message, object? Details);