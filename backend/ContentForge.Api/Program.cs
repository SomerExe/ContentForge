using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("ContentForgeFrontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:3000",
                "http://localhost:3001",
                "https://contentforge.somer.dev",
                "https://www.contentforge.somer.dev"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key is missing.");

var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "ContentForge";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "ContentForgeClient";

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateIssuerSigningKey = true,
            ValidateLifetime = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.FromMinutes(2)
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddSingleton<ProjectRepository>();
builder.Services.AddSingleton<UserRepository>();
builder.Services.AddSingleton<PasswordService>();
builder.Services.AddSingleton<JwtTokenService>();

var app = builder.Build();

app.UseCors("ContentForgeFrontend");

app.UseAuthentication();
app.UseAuthorization();

using (var scope = app.Services.CreateScope())
{
    var userRepository = scope.ServiceProvider.GetRequiredService<UserRepository>();
    var projectRepository = scope.ServiceProvider.GetRequiredService<ProjectRepository>();

    await userRepository.InitializeAsync();
    await projectRepository.InitializeAsync();
}

app.MapGet("/", () =>
{
    return Results.Ok(new
    {
        app = "ContentForge API",
        status = "running",
        message = "Backend is working"
    });
});

app.MapGet("/api/health", () =>
{
    return Results.Ok(new
    {
        status = "healthy",
        service = "ContentForge.Api"
    });
});

app.MapAuthEndpoints();
app.MapProjectEndpoints();
app.MapAiEndpoints();

app.Run();