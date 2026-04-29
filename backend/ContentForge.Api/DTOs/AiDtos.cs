public sealed record AiCaptionRequest(
    string Prompt
);

public sealed record AiCaptionResponse(
    string Title,
    string Subtitle,
    string Cta,
    string[] Hashtags
);

public sealed record AiTemplateRequest(
    string Prompt
);

public sealed record AiTemplateResponse(
    string Background,
    string AccentColor,
    string Title,
    string Subtitle,
    string Cta
);