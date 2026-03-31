using MarketService.Controllers;
using MarketService.Data;
using MarketService.Interface;
using MarketService.Messaging;
using MarketService.Repositories;
using MarketApplicationService = MarketService.Service.MarketService;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

DotNetEnv.Env.TraversePath().Load();

var builder = Host.CreateApplicationBuilder(args);

var marketConnectionString = ResolveSqliteConnectionString(
    builder.Configuration.GetConnectionString("MarketDb") ?? "Data Source=storage/market.db",
    builder.Environment.ContentRootPath);

builder.Services.Configure<KafkaOptions>(
    builder.Configuration.GetSection(KafkaOptions.SectionName));

builder.Services.AddDbContext<MarketDbContext>(options =>
    options.UseSqlite(marketConnectionString));

builder.Services.AddScoped<IMarketRepository, MarketRepository>();
builder.Services.AddScoped<IMarketService, MarketApplicationService>();
builder.Services.AddScoped<IMarketController, MarketController>();
builder.Services.AddHostedService<KafkaConsumerService>();

var host = builder.Build();

using (var scope = host.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<MarketDbContext>();
    await dbContext.Database.EnsureCreatedAsync();
}

await host.RunAsync();

static string ResolveSqliteConnectionString(string connectionString, string contentRootPath)
{
    var sqliteConnectionBuilder = new SqliteConnectionStringBuilder(connectionString);

    if (string.IsNullOrWhiteSpace(sqliteConnectionBuilder.DataSource))
    {
        sqliteConnectionBuilder.DataSource = Path.Combine(contentRootPath, "storage", "market.db");
    }
    else if (!Path.IsPathRooted(sqliteConnectionBuilder.DataSource))
    {
        sqliteConnectionBuilder.DataSource = Path.Combine(contentRootPath, sqliteConnectionBuilder.DataSource);
    }

    var databaseDirectory = Path.GetDirectoryName(sqliteConnectionBuilder.DataSource);
    if (!string.IsNullOrWhiteSpace(databaseDirectory))
    {
        Directory.CreateDirectory(databaseDirectory);
    }

    return sqliteConnectionBuilder.ToString();
}
