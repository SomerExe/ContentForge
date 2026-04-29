public sealed record ProjectDto(
    Guid Id,
    string Name,
    string CanvasJson,
    string? Thumbnail,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public sealed record ProjectListItemDto(
    Guid Id,
    string Name,
    string? Thumbnail,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public sealed record CreateProjectRequest(
    string Name,
    string CanvasJson,
    string? Thumbnail
);

public sealed record UpdateProjectRequest(
    string Name,
    string CanvasJson,
    string? Thumbnail
);