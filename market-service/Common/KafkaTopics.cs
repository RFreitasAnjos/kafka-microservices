namespace MarketService.Common;

public static class KafkaTopics
{
    public const string FindAll = "market.find-all";
    public const string FindOne = "market.find-one";
    public const string Create = "market.create";
    public const string Update = "market.update";
    public const string Remove = "market.remove";

    public static readonly string[] All = [FindAll, FindOne, Create, Update, Remove];
}