using System.Text.Json;
using AIInterview.API.DTOs;

namespace AIInterview.API.Helpers;

public static class JsonHelper
{
    public static T ParseAIResponse<T>(string json) where T : class, new()
    {
        try
        {
            // Clean up the JSON response - remove markdown code blocks if present
            var cleanedJson = json.Trim();
            if (cleanedJson.StartsWith("```json"))
            {
                cleanedJson = cleanedJson.Substring(7);
            }
            if (cleanedJson.StartsWith("```"))
            {
                cleanedJson = cleanedJson.Substring(3);
            }
            if (cleanedJson.EndsWith("```"))
            {
                cleanedJson = cleanedJson.Substring(0, cleanedJson.Length - 3);
            }
            cleanedJson = cleanedJson.Trim();

            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };

            return JsonSerializer.Deserialize<T>(cleanedJson, options)
                   ?? throw new InvalidOperationException("Failed to deserialize AI response");
        }
        catch (JsonException ex)
        {
            throw new InvalidOperationException($"Invalid JSON response from AI: {ex.Message}", ex);
        }
    }
}
