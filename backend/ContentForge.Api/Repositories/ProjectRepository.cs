using Npgsql;

public sealed class ProjectRepository
{
    private readonly string _connectionString;

    public ProjectRepository(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("DefaultConnection is missing.");
    }

    public async Task InitializeAsync()
    {
        await WaitForDatabaseAsync();

        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            CREATE TABLE IF NOT EXISTS projects (
                id UUID PRIMARY KEY,
                user_id UUID NULL REFERENCES users(id) ON DELETE CASCADE,
                name TEXT NOT NULL,
                canvas_json JSONB NOT NULL,
                thumbnail TEXT NULL,
                created_at TIMESTAMPTZ NOT NULL,
                updated_at TIMESTAMPTZ NOT NULL
            );

            ALTER TABLE projects
            ADD COLUMN IF NOT EXISTS user_id UUID NULL REFERENCES users(id) ON DELETE CASCADE;

            CREATE INDEX IF NOT EXISTS ix_projects_user_id
            ON projects (user_id);
        """;

        await command.ExecuteNonQueryAsync();
    }

    public async Task<IReadOnlyList<ProjectListItemDto>> GetAllAsync(Guid userId)
    {
        var projects = new List<ProjectListItemDto>();

        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT id, name, thumbnail, created_at, updated_at
            FROM projects
            WHERE user_id = @userId
            ORDER BY updated_at DESC;
        """;

        command.Parameters.AddWithValue("userId", userId);

        await using var reader = await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            projects.Add(new ProjectListItemDto(
                reader.GetGuid(0),
                reader.GetString(1),
                reader.IsDBNull(2) ? null : reader.GetString(2),
                reader.GetDateTime(3),
                reader.GetDateTime(4)
            ));
        }

        return projects;
    }

    public async Task<ProjectDto?> GetByIdAsync(Guid id, Guid userId)
    {
        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT id, name, canvas_json::text, thumbnail, created_at, updated_at
            FROM projects
            WHERE id = @id AND user_id = @userId;
        """;

        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("userId", userId);

        await using var reader = await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        return new ProjectDto(
            reader.GetGuid(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.IsDBNull(3) ? null : reader.GetString(3),
            reader.GetDateTime(4),
            reader.GetDateTime(5)
        );
    }

    public async Task<ProjectDto> CreateAsync(Guid userId, CreateProjectRequest request)
    {
        var now = DateTime.UtcNow;
        var id = Guid.NewGuid();

        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            INSERT INTO projects (id, user_id, name, canvas_json, thumbnail, created_at, updated_at)
            VALUES (@id, @userId, @name, CAST(@canvasJson AS jsonb), @thumbnail, @createdAt, @updatedAt)
            RETURNING id, name, canvas_json::text, thumbnail, created_at, updated_at;
        """;

        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("name", request.Name);
        command.Parameters.AddWithValue("canvasJson", request.CanvasJson);
        command.Parameters.AddWithValue("thumbnail", (object?)request.Thumbnail ?? DBNull.Value);
        command.Parameters.AddWithValue("createdAt", now);
        command.Parameters.AddWithValue("updatedAt", now);

        await using var reader = await command.ExecuteReaderAsync();
        await reader.ReadAsync();

        return new ProjectDto(
            reader.GetGuid(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.IsDBNull(3) ? null : reader.GetString(3),
            reader.GetDateTime(4),
            reader.GetDateTime(5)
        );
    }

    public async Task<ProjectDto?> UpdateAsync(Guid id, Guid userId, UpdateProjectRequest request)
    {
        var now = DateTime.UtcNow;

        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            UPDATE projects
            SET
                name = @name,
                canvas_json = CAST(@canvasJson AS jsonb),
                thumbnail = @thumbnail,
                updated_at = @updatedAt
            WHERE id = @id AND user_id = @userId
            RETURNING id, name, canvas_json::text, thumbnail, created_at, updated_at;
        """;

        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("userId", userId);
        command.Parameters.AddWithValue("name", request.Name);
        command.Parameters.AddWithValue("canvasJson", request.CanvasJson);
        command.Parameters.AddWithValue("thumbnail", (object?)request.Thumbnail ?? DBNull.Value);
        command.Parameters.AddWithValue("updatedAt", now);

        await using var reader = await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        return new ProjectDto(
            reader.GetGuid(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.IsDBNull(3) ? null : reader.GetString(3),
            reader.GetDateTime(4),
            reader.GetDateTime(5)
        );
    }

    public async Task<bool> DeleteAsync(Guid id, Guid userId)
    {
        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            DELETE FROM projects
            WHERE id = @id AND user_id = @userId;
        """;

        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("userId", userId);

        var affectedRows = await command.ExecuteNonQueryAsync();

        return affectedRows > 0;
    }

    private async Task WaitForDatabaseAsync()
    {
        const int maxAttempts = 20;

        for (var attempt = 1; attempt <= maxAttempts; attempt++)
        {
            try
            {
                await using var connection = new NpgsqlConnection(_connectionString);
                await connection.OpenAsync();

                return;
            }
            catch
            {
                if (attempt == maxAttempts)
                {
                    throw;
                }

                await Task.Delay(1000);
            }
        }
    }
}