using Gateway.Domain.Entities;
using Gateway.Domain.ValueObjects;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Add Entity Framework
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection") ?? 
                     "Host=postgres;Database=stablepay;Username=spg;Password=spgpass"));

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Configure JSON serialization
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});

var app = builder.Build();

// Configure pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();

// Seed database
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await context.Database.EnsureCreatedAsync();
    
    if (!context.Merchants.Any())
    {
        var merchant = new Merchant
        {
            Id = Guid.NewGuid(),
            Name = "Demo Merchant",
            Email = "demo@example.com",
            ApiKey = "sk_test_demo123",
            IsActive = true,
            SettlementPolicy = "retain",
            WebhookUrl = "https://example.com/webhook",
            WebhookSecret = "whsec_demo123",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        
        context.Merchants.Add(merchant);
        await context.SaveChangesAsync();
    }
}

// Health check endpoint
app.MapGet("/health", () => 
    Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

// Create payment intent
app.MapPost("/v1/payment-intents", async (CreatePaymentIntentRequest request, AppDbContext context) =>
{
    var merchant = await context.Merchants.FirstOrDefaultAsync(m => m.Id == request.MerchantId);
    if (merchant == null)
        return Results.BadRequest("Invalid merchant ID");

    var intent = new PaymentIntent
    {
        Id = Guid.NewGuid(),
        MerchantId = request.MerchantId,
        OrderId = request.OrderId,
        Amount = new Money(request.Amount, request.Currency),
        Chain = Chain.Polygon("http://mock-rpc:8545", "0xMockUsdc"),
        DepositAddress = new Address($"0x{Guid.NewGuid().ToString("N")[..40]}"),
        Status = PaymentStatus.Pending,
        SettlementStatus = SettlementStatus.None,
        RequiredConfirmations = 12,
        ExpiresAt = request.ExpiresAt ?? DateTime.UtcNow.AddMinutes(30),
        CreatedAt = DateTime.UtcNow,
        UpdatedAt = DateTime.UtcNow,
        Metadata = request.Metadata ?? new Dictionary<string, object>()
    };

    context.PaymentIntents.Add(intent);
    await context.SaveChangesAsync();

    return Results.Created($"/v1/payment-intents/{intent.Id}", new
    {
        id = intent.Id,
        address = intent.DepositAddress.Value,
        amount = intent.Amount.Amount.ToString("F6"),
        currency = intent.Amount.Currency,
        chain = intent.Chain.Name,
        expiresAt = intent.ExpiresAt,
        createdAt = intent.CreatedAt
    });
});

// Get payment intent
app.MapGet("/v1/payment-intents/{id:guid}", async (Guid id, AppDbContext context) =>
{
    var intent = await context.PaymentIntents
        .Include(p => p.Merchant)
        .FirstOrDefaultAsync(p => p.Id == id);
    
    if (intent == null)
        return Results.NotFound();

    return Results.Ok(new
    {
        id = intent.Id,
        address = intent.DepositAddress.Value,
        amount = intent.Amount.Amount.ToString("F6"),
        currency = intent.Amount.Currency,
        chain = intent.Chain.Name,
        status = intent.Status.ToString().ToLower(),
        txHash = intent.TxHash,
        settlementStatus = intent.SettlementStatus.ToString().ToLower().Replace("pendingfiat", "pending_fiat").Replace("paidout", "paid_out"),
        confirmations = intent.Confirmations,
        requiredConfirmations = intent.RequiredConfirmations,
        expiresAt = intent.ExpiresAt,
        createdAt = intent.CreatedAt
    });
});

app.Run();

// DTOs
public record CreatePaymentIntentRequest(
    Guid MerchantId,
    string OrderId,
    decimal Amount,
    string Currency,
    string Chain,
    DateTime? ExpiresAt = null,
    Dictionary<string, object>? Metadata = null);

// DbContext
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Merchant> Merchants => Set<Merchant>();
    public DbSet<PaymentIntent> PaymentIntents => Set<PaymentIntent>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Merchant configuration
        modelBuilder.Entity<Merchant>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
            entity.Property(e => e.ApiKey).IsRequired().HasMaxLength(100);
            entity.HasIndex(e => e.ApiKey).IsUnique();
        });

        // PaymentIntent configuration
        modelBuilder.Entity<PaymentIntent>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.OrderId).IsRequired().HasMaxLength(100);
            
            entity.OwnsOne(e => e.Amount, money =>
            {
                money.Property(m => m.Amount).HasColumnName("Amount").HasPrecision(18, 6);
                money.Property(m => m.Currency).HasColumnName("Currency").HasMaxLength(10);
            });
            
            entity.OwnsOne(e => e.Chain, chain =>
            {
                chain.Property(c => c.Name).HasColumnName("Chain").HasMaxLength(50);
                chain.Property(c => c.ChainId).HasColumnName("ChainId");
                chain.Property(c => c.RpcUrl).HasColumnName("RpcUrl").HasMaxLength(500);
                chain.Property(c => c.UsdcAddress).HasColumnName("UsdcAddress").HasMaxLength(42);
            });
            
            entity.OwnsOne(e => e.DepositAddress, address =>
            {
                address.Property(a => a.Value).HasColumnName("DepositAddress").HasMaxLength(42);
            });

            entity.Property(e => e.Status).HasConversion<string>();
            entity.Property(e => e.SettlementStatus).HasConversion<string>();
            entity.Property(e => e.TxHash).HasMaxLength(66);
            entity.Property(e => e.Metadata).HasColumnType("jsonb");

            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.TxHash);
            entity.HasIndex(e => e.CreatedAt);

            entity.HasOne(e => e.Merchant)
                  .WithMany(m => m.PaymentIntents)
                  .HasForeignKey(e => e.MerchantId);
        });
    }
}
