using Microsoft.AspNetCore.Authorization;

namespace PracticeEnglish.Api.Authorization;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
public sealed class HasPermissionAttribute(string permission) : AuthorizeAttribute(PolicyPrefix + permission)
{
    public const string PolicyPrefix = "PERM:";
    public string Permission { get; } = permission;
}
