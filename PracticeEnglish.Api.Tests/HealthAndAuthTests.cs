using System.Net;
using FluentAssertions;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class HealthAndAuthTests(ApiIntegrationFixture fixture)
{
    [Fact]
    public async Task HealthLive_Returns200()
    {
        var client = fixture.CreateClient();
        var response = await client.GetAsync("/health/live");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task HealthReady_Returns200_WhenPostgresAndRedisConnected()
    {
        var client = fixture.CreateClient();
        var response = await client.GetAsync("/health/ready");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var body = await response.Content.ReadAsStringAsync();
        body.Should().Contain("Healthy");
    }

    [Fact]
    public async Task AdminCreditsSettings_WithoutToken_Returns401()
    {
        var client = fixture.CreateClient();
        var response = await client.GetAsync("/api/admin/credits/settings");
        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task AdminCreditsSettings_WithStandardUserToken_Returns403()
    {
        var (client, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.User);
        var response = await client.GetAsync("/api/admin/credits/settings");
        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task AdminCreditsSettings_WithAdminToken_Returns200()
    {
        var (client, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.Admin);
        var response = await client.GetAsync("/api/admin/credits/settings");
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
