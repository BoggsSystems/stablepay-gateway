namespace Gateway.Domain.ValueObjects;

public record Chain
{
    public string Name { get; init; } = string.Empty;
    public int ChainId { get; init; }
    public string RpcUrl { get; init; } = string.Empty;
    public string UsdcAddress { get; init; } = string.Empty;

    public Chain(string name, int chainId, string rpcUrl, string usdcAddress)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Chain name is required", nameof(name));
        
        Name = name.ToLower();
        ChainId = chainId;
        RpcUrl = rpcUrl;
        UsdcAddress = usdcAddress;
    }

    public static Chain Polygon(string rpcUrl, string usdcAddress) => 
        new("polygon", 137, rpcUrl, usdcAddress);

    public override string ToString() => Name;
}