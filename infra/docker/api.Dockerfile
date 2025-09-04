FROM mcr.microsoft.com/dotnet/aspnet:9.0-preview AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:9.0-preview AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src

# Copy project files
COPY ["services/Gateway.Api/Gateway.Api.csproj", "services/Gateway.Api/"]
COPY ["services/Gateway.Domain/Gateway.Domain.csproj", "services/Gateway.Domain/"]
COPY ["services/Gateway.Infrastructure/Gateway.Infrastructure.csproj", "services/Gateway.Infrastructure/"]
COPY ["Directory.Build.props", "."]

# Restore dependencies
RUN dotnet restore "services/Gateway.Api/Gateway.Api.csproj"

# Copy source code
COPY services/ services/

# Build
WORKDIR "/src/services/Gateway.Api"
RUN dotnet build "Gateway.Api.csproj" -c $BUILD_CONFIGURATION -o /app/build

FROM build AS publish
RUN dotnet publish "Gateway.Api.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .

# Install curl for health checks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

ENTRYPOINT ["dotnet", "Gateway.Api.dll"]