namespace Gateway.Domain.ValueObjects;

public record Money
{
    public decimal Amount { get; init; }
    public string Currency { get; init; } = string.Empty;

    public Money(decimal amount, string currency)
    {
        if (amount < 0)
            throw new ArgumentException("Amount cannot be negative", nameof(amount));
        
        if (string.IsNullOrWhiteSpace(currency))
            throw new ArgumentException("Currency is required", nameof(currency));

        Amount = amount;
        Currency = currency.ToUpper();
    }

    public static Money Usdc(decimal amount) => new(amount, "USDC");
    public static Money Usdt(decimal amount) => new(amount, "USDT");

    public override string ToString() => $"{Amount} {Currency}";
}