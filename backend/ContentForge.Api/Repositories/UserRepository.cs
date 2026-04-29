using Npgsql;

public sealed class UserRepository
{
    private readonly string _connectionString;

    public UserRepository(IConfiguration configuration)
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
            CREATE TABLE IF NOT EXISTS users (
                id UUID PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMPTZ NOT NULL
            );

            CREATE UNIQUE INDEX IF NOT EXISTS ix_users_email
            ON users (email);
        """;

        await command.ExecuteNonQueryAsync();
    }

    public async Task<UserDto?> GetByEmailAsync(string email)
    {
        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT id, name, email, created_at
            FROM users
            WHERE email = @email;
        """;

        command.Parameters.AddWithValue("email", email);

        await using var reader = await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        return new UserDto(
            reader.GetGuid(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetDateTime(3)
        );
    }

    public async Task<UserWithPasswordDto?> GetUserWithPasswordByEmailAsync(string email)
    {
        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT id, name, email, password_hash, created_at
            FROM users
            WHERE email = @email;
        """;

        command.Parameters.AddWithValue("email", email);

        await using var reader = await command.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            return null;
        }

        return new UserWithPasswordDto(
            reader.GetGuid(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetString(3),
            reader.GetDateTime(4)
        );
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request)
    {
        var now = DateTime.UtcNow;
        var id = Guid.NewGuid();

        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync();

        await using var command = connection.CreateCommand();

        command.CommandText = """
            INSERT INTO users (id, name, email, password_hash, created_at)
            VALUES (@id, @name, @email, @passwordHash, @createdAt)
            RETURNING id, name, email, created_at;
        """;

        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("name", request.Name);
        command.Parameters.AddWithValue("email", request.Email);
        command.Parameters.AddWithValue("passwordHash", request.PasswordHash);
        command.Parameters.AddWithValue("createdAt", now);

        await using var reader = await command.ExecuteReaderAsync();
        await reader.ReadAsync();

        return new UserDto(
            reader.GetGuid(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetDateTime(3)
        );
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