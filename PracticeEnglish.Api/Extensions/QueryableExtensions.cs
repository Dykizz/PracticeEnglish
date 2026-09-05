using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.DTOs.Common;

namespace PracticeEnglish.Api.Extensions;

public static class QueryableExtensions
{
    public static async Task<PagedResult<T>> ToPagedResultAsync<T>(
        this IQueryable<T> query,
        PaginationParams paginationParams)
    {
        var pageNumber = paginationParams.PageNumber < 1 ? 1 : paginationParams.PageNumber;
        var pageSize = paginationParams.PageSize;

        var totalItems = await query.CountAsync();
        var items = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResult<T>(items, pageNumber, pageSize, totalItems);
    }

    public static async Task<PagedResult<TDestination>> ToPagedResultAsync<TSource, TDestination>(
        this IQueryable<TSource> query,
        PaginationParams paginationParams,
        Func<TSource, TDestination> map)
    {
        var pageNumber = paginationParams.PageNumber < 1 ? 1 : paginationParams.PageNumber;
        var pageSize = paginationParams.PageSize;

        var totalItems = await query.CountAsync();
        var sourceItems = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var items = sourceItems.Select(map).ToList();

        return new PagedResult<TDestination>(items, pageNumber, pageSize, totalItems);
    }
}
