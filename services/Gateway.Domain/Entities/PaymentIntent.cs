using Gateway.Domain.ValueObjects;

namespace Gateway.Domain.Entities;

public class PaymentIntent
{
    public Guid Id { get; set; }
    public Guid MerchantId { get; set; }
    public string OrderId { get; set; } = string.Empty;
    public Money Amount { get; set; } = default!;
    public Chain Chain { get; set; } = default!;
    public Address DepositAddress { get; set; } = default!;
    public PaymentStatus Status { get; set; }
    public SettlementStatus SettlementStatus { get; set; }
    public string? TxHash { get; set; }
    public int Confirmations { get; set; }
    public int RequiredConfirmations { get; set; } = 12;
    public DateTime? ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public Dictionary<string, object> Metadata { get; set; } = new();

    public Merchant Merchant { get; set; } = default!;
    public ICollection<LedgerEntry> LedgerEntries { get; set; } = new List<LedgerEntry>();
}

public enum PaymentStatus
{
    Pending,
    Succeeded,
    Settled,
    Refunded
}

public enum SettlementStatus
{
    None,
    PendingFiat,
    PaidOut
}