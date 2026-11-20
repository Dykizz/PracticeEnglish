FROM --platform=$BUILDPLATFORM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG TARGETARCH
WORKDIR /src

COPY PracticeEnglish.Api.csproj .
RUN dotnet restore -a "$TARGETARCH"

COPY . .
RUN dotnet publish -c Release -a "$TARGETARCH" --no-restore -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080 \
    DOTNET_EnableDiagnostics=0 \
    KokoroSettings__ModelPath=/models/kokoro.onnx

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
    CMD curl -fsS http://localhost:8080/health/live || exit 1

USER app
ENTRYPOINT ["dotnet", "PracticeEnglish.Api.dll"]
