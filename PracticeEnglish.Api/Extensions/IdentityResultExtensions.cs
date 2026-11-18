using Microsoft.AspNetCore.Identity;
using PracticeEnglish.Api.Exceptions;

namespace PracticeEnglish.Api.Extensions;

public static class IdentityResultExtensions
{
    public static void ThrowIfFailed(this IdentityResult result)
    {
        if (!result.Succeeded)
        {
            throw new AppException(string.Join(", ", result.Errors.Select(e => e.Description)));
        }
    }
}
