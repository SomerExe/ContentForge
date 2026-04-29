using System.Security.Claims;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this WebApplication app)
    {
        app.MapPost("/api/auth/register", async (
            RegisterRequest request,
            UserRepository userRepository,
            PasswordService passwordService,
            JwtTokenService jwtTokenService) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.BadRequest(new
                {
                    message = "Name is required"
                });
            }

            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return Results.BadRequest(new
                {
                    message = "Email is required"
                });
            }

            if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
            {
                return Results.BadRequest(new
                {
                    message = "Password must be at least 6 characters"
                });
            }

            var normalizedEmail = request.Email.Trim().ToLowerInvariant();
            var existingUser = await userRepository.GetByEmailAsync(normalizedEmail);

            if (existingUser is not null)
            {
                return Results.Conflict(new
                {
                    message = "This email is already registered"
                });
            }

            var passwordHash = passwordService.HashPassword(request.Password);

            var user = await userRepository.CreateAsync(new CreateUserRequest(
                request.Name.Trim(),
                normalizedEmail,
                passwordHash
            ));

            var token = jwtTokenService.GenerateToken(user);

            return Results.Ok(new AuthResponse(
                token,
                user
            ));
        });

        app.MapPost("/api/auth/login", async (
            LoginRequest request,
            UserRepository userRepository,
            PasswordService passwordService,
            JwtTokenService jwtTokenService) =>
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            {
                return Results.BadRequest(new
                {
                    message = "Email and password are required"
                });
            }

            var normalizedEmail = request.Email.Trim().ToLowerInvariant();
            var userWithPassword = await userRepository.GetUserWithPasswordByEmailAsync(normalizedEmail);

            if (userWithPassword is null)
            {
                return Results.Unauthorized();
            }

            var passwordIsValid = passwordService.VerifyPassword(
                request.Password,
                userWithPassword.PasswordHash
            );

            if (!passwordIsValid)
            {
                return Results.Unauthorized();
            }

            var user = new UserDto(
                userWithPassword.Id,
                userWithPassword.Name,
                userWithPassword.Email,
                userWithPassword.CreatedAt
            );

            var token = jwtTokenService.GenerateToken(user);

            return Results.Ok(new AuthResponse(
                token,
                user
            ));
        });

        app.MapGet("/api/me", (ClaimsPrincipal user) =>
        {
            var userId = GetCurrentUserId(user);
            var email = user.FindFirstValue(ClaimTypes.Email);
            var name = user.FindFirstValue(ClaimTypes.Name);

            return Results.Ok(new
            {
                id = userId,
                name,
                email
            });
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