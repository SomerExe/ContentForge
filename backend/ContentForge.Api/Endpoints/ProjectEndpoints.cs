using System.Security.Claims;

public static class ProjectEndpoints
{
    public static void MapProjectEndpoints(this WebApplication app)
    {
        app.MapGet("/api/projects", async (
            ClaimsPrincipal user,
            ProjectRepository repository) =>
        {
            var userId = GetCurrentUserId(user);
            var projects = await repository.GetAllAsync(userId);

            return Results.Ok(projects);
        }).RequireAuthorization();

        app.MapGet("/api/projects/{id:guid}", async (
            Guid id,
            ClaimsPrincipal user,
            ProjectRepository repository) =>
        {
            var userId = GetCurrentUserId(user);
            var project = await repository.GetByIdAsync(id, userId);

            if (project is null)
            {
                return Results.NotFound(new
                {
                    message = "Project not found"
                });
            }

            return Results.Ok(project);
        }).RequireAuthorization();

        app.MapPost("/api/projects", async (
            CreateProjectRequest request,
            ClaimsPrincipal user,
            ProjectRepository repository) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.BadRequest(new
                {
                    message = "Project name is required"
                });
            }

            if (string.IsNullOrWhiteSpace(request.CanvasJson))
            {
                return Results.BadRequest(new
                {
                    message = "CanvasJson is required"
                });
            }

            var userId = GetCurrentUserId(user);
            var createdProject = await repository.CreateAsync(userId, request);

            return Results.Created($"/api/projects/{createdProject.Id}", createdProject);
        }).RequireAuthorization();

        app.MapPut("/api/projects/{id:guid}", async (
            Guid id,
            UpdateProjectRequest request,
            ClaimsPrincipal user,
            ProjectRepository repository) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.BadRequest(new
                {
                    message = "Project name is required"
                });
            }

            if (string.IsNullOrWhiteSpace(request.CanvasJson))
            {
                return Results.BadRequest(new
                {
                    message = "CanvasJson is required"
                });
            }

            var userId = GetCurrentUserId(user);
            var updatedProject = await repository.UpdateAsync(id, userId, request);

            if (updatedProject is null)
            {
                return Results.NotFound(new
                {
                    message = "Project not found"
                });
            }

            return Results.Ok(updatedProject);
        }).RequireAuthorization();

        app.MapDelete("/api/projects/{id:guid}", async (
            Guid id,
            ClaimsPrincipal user,
            ProjectRepository repository) =>
        {
            var userId = GetCurrentUserId(user);
            var deleted = await repository.DeleteAsync(id, userId);

            if (!deleted)
            {
                return Results.NotFound(new
                {
                    message = "Project not found"
                });
            }

            return Results.NoContent();
        }).RequireAuthorization();
    }

    private static Guid GetCurrentUserId(ClaimsPrincipal user)
    {
        var userIdValue = user.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            throw new UnauthorizedAccessException("User id claim is missing.");
        }

        return Guid.Parse(userIdValue);
    }
}