using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Credits;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class CreditSystemTests(ApiIntegrationFixture fixture)
{
    [Fact]
    public async Task ReserveAndRelease_RestoresWalletBalance()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);

        using var scope = fixture.Services.CreateScope();
        var creditService = scope.ServiceProvider.GetRequiredService<ICreditService>();

        await creditService.EnsureWalletExistsAsync(user.Id);
        var initialWallet = await creditService.GetMyWalletAsync(user.Id);

        var reservation = await creditService.ReserveForAiAsync(user.Id);
        var afterReserve = await creditService.GetMyWalletAsync(user.Id);

        await creditService.ReleaseReserveAsync(reservation);
        var afterRelease = await creditService.GetMyWalletAsync(user.Id);

        if (!reservation.IsBypassed)
        {
            afterReserve.AvailableBalance.Should().BeLessThan(initialWallet.AvailableBalance);
        }
        afterRelease.AvailableBalance.Should().Be(initialWallet.AvailableBalance);
    }

    [Fact]
    public async Task ConcurrentReservations_NeverMakeWalletNegative()
    {
        var (user, _) = await fixture.CreateUserWithTokenAsync(AppRoles.User);

        using (var setupScope = fixture.Services.CreateScope())
        {
            var setupCredits = setupScope.ServiceProvider.GetRequiredService<ICreditService>();
            await setupCredits.EnsureWalletExistsAsync(user.Id);
            var settings = await setupCredits.GetSettingsDtoAsync();
            var wallet = await setupCredits.GetMyWalletAsync(user.Id);

            // Đặt lại số dư vừa đủ cho đúng 1 lần reserve
            var targetBalance = settings.MinRequiredBalance;
            var delta = targetBalance - wallet.Balance;
            if (delta != 0m)
            {
                await setupCredits.AdjustUserCreditAsync(
                    user.Id,
                    new AdjustUserCreditRequestDto
                    {
                        UserId = user.Id,
                        Amount = delta,
                        Description = "Test concurrent reserve limit"
                    });
            }
        }

        var tasks = Enumerable.Range(0, 4).Select(async _ =>
        {
            using var scope = fixture.Services.CreateScope();
            var cs = scope.ServiceProvider.GetRequiredService<ICreditService>();
            try
            {
                await cs.ReserveForAiAsync(user.Id);
                return true;
            }
            catch (AppException)
            {
                return false;
            }
        });

        var results = await Task.WhenAll(tasks);

        using var verifyScope = fixture.Services.CreateScope();
        var finalWallet = await verifyScope.ServiceProvider
            .GetRequiredService<ICreditService>()
            .GetMyWalletAsync(user.Id);

        finalWallet.Balance.Should().BeGreaterThanOrEqualTo(0m);
        results.Count(x => x).Should().BeGreaterThanOrEqualTo(1);
    }
}
