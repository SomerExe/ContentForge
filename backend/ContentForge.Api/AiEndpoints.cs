using System.Security.Claims;

public static class AiEndpoints
{
    public static void MapAiEndpoints(this WebApplication app)
    {
        app.MapPost("/api/ai/generate-caption", (
            AiCaptionRequest request,
            ClaimsPrincipal user) =>
        {
            var userName = user.FindFirstValue(ClaimTypes.Name) ?? "Creator";

            if (string.IsNullOrWhiteSpace(request.Prompt))
            {
                return Results.BadRequest(new
                {
                    message = "Prompt is required"
                });
            }

            var prompt = request.Prompt.Trim();

            var response = new AiCaptionResponse(
                Title: CreateTitle(prompt),
                Subtitle: "Create more in less time.",
                Cta: "Start Today",
                Hashtags: new[]
                {
                    "#content",
                    "#design",
                    "#productivity",
                    "#ai",
                    $"#{NormalizeHashtag(userName)}"
                }
            );

            return Results.Ok(response);
        }).RequireAuthorization();

        app.MapPost("/api/ai/generate-template", (
            AiTemplateRequest request,
            ClaimsPrincipal user) =>
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
            {
                return Results.BadRequest(new
                {
                    message = "Prompt is required"
                });
            }

            var prompt = request.Prompt.Trim();
            var lowerPrompt = prompt.ToLowerInvariant();

            var theme = lowerPrompt.Contains("kahve") || lowerPrompt.Contains("coffee")
                ? "coffee"
                : lowerPrompt.Contains("spor") || lowerPrompt.Contains("fitness") || lowerPrompt.Contains("gym")
                    ? "fitness"
                    : lowerPrompt.Contains("indirim") || lowerPrompt.Contains("sale")
                        ? "sale"
                        : "modern";

            var response = theme switch
            {
                "coffee" => new AiTemplateResponse(
                    Background: "#f8fafc",
                    AccentColor: "#92400e",
                    Title: "Coffee Time",
                    Subtitle: "Fresh beans, bold flavor.",
                    Cta: "Order Now"
                ),

                "fitness" => new AiTemplateResponse(
                    Background: "#020617",
                    AccentColor: "#22c55e",
                    Title: "Train Hard",
                    Subtitle: "Start your transformation today.",
                    Cta: "Join Today"
                ),

                "sale" => new AiTemplateResponse(
                    Background: "#ef4444",
                    AccentColor: "#facc15",
                    Title: "Mega Sale",
                    Subtitle: "Up to 50% off this week only.",
                    Cta: "Shop Now"
                ),

                _ => new AiTemplateResponse(
                    Background: "#111827",
                    AccentColor: "#7c3aed",
                    Title: CreateTitle(prompt),
                    Subtitle: "Create more in less time.",
                    Cta: "Start Today"
                )
            };

            return Results.Ok(response);
        }).RequireAuthorization();
    }

    private static string CreateTitle(string prompt)
    {
        var words = prompt
            .Split(' ', StringSplitOptions.RemoveEmptyEntries)
            .Take(4)
            .ToArray();

        if (words.Length == 0)
        {
            return "ContentForge";
        }

        var title = string.Join(" ", words);

        return char.ToUpperInvariant(title[0]) + title[1..];
    }

    private static string NormalizeHashtag(string value)
    {
        var cleaned = new string(
            value
                .Where(char.IsLetterOrDigit)
                .ToArray()
        );

        return string.IsNullOrWhiteSpace(cleaned)
            ? "creator"
            : cleaned.ToLowerInvariant();
    }
}