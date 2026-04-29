public sealed record RegisterRequest(
    string Name,
    string Email,
    string Password
);

public sealed record LoginRequest(
    string Email,
    string Password
);

public sealed record AuthResponse(
    string Token,
    UserDto User
);

public sealed record CreateUserRequest(
    string Name,
    string Email,
    string PasswordHash
);

public sealed record UserDto(
    Guid Id,
    string Name,
    string Email,
    DateTime CreatedAt
);

public sealed record UserWithPasswordDto(
    Guid Id,
    string Name,
    string Email,
    string PasswordHash,
    DateTime CreatedAt
);