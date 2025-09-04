using System.Text.RegularExpressions;

namespace Gateway.Domain.ValueObjects;

public record Address
{
    private static readonly Regex EthereumAddressPattern = new(@"^0x[a-fA-F0-9]{40}$");
    
    public string Value { get; init; } = string.Empty;

    public Address(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Address is required", nameof(value));
        
        if (!EthereumAddressPattern.IsMatch(value))
            throw new ArgumentException("Invalid Ethereum address format", nameof(value));
        
        Value = value.ToLower();
    }

    public static implicit operator string(Address address) => address.Value;
    public static implicit operator Address(string value) => new(value);

    public override string ToString() => Value;
}