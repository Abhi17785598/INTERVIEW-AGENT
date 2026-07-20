using System.Linq;
using System.Text;
using System.Text.Json;
using AIInterview.API.Configuration;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AIInterview.API.Controllers;

[ApiController]
[Route("api/debug")]
public class DebugController : ControllerBase
{
    private readonly HttpClient _httpClient;
    private readonly GeminiSettings _settings;
    private readonly ILogger<DebugController> _logger;

    public DebugController(
        HttpClient httpClient,
        IOptions<GeminiSettings> settings,
        ILogger<DebugController> logger)
    {
        _httpClient = httpClient;
        _settings = settings.Value;
        _logger = logger;
    }

    /// <summary>
    /// Debug endpoint to test Gemini API with automatic model selection
    /// </summary>
    [HttpGet("gemini")]
    public async Task<IActionResult> TestGemini()
    {
        try
        {
            _logger.LogInformation("=== DEBUG: Testing Gemini API with Auto Model Selection ===");

            // Step 1: Get available models
            _logger.LogInformation("DEBUG - Fetching available models from Gemini API");
            var modelsEndpoint = $"https://generativelanguage.googleapis.com/v1beta/models?key={_settings.ApiKey}";
            var modelsResponse = await _httpClient.GetAsync(modelsEndpoint);
            var modelsContent = await modelsResponse.Content.ReadAsStringAsync();

            if (!modelsResponse.IsSuccessStatusCode)
            {
                _logger.LogError("DEBUG - Failed to fetch models. Status: {StatusCode}, Error: {Error}",
                    modelsResponse.StatusCode, modelsContent);
                return StatusCode((int)modelsResponse.StatusCode, new
                {
                    error = "Failed to fetch available models",
                    statusCode = (int)modelsResponse.StatusCode,
                    response = modelsContent
                });
            }

            _logger.LogInformation("DEBUG - Models fetched successfully");

            // Step 2: Parse and select the best model
            var selectedModel = SelectBestModel(modelsContent, _logger);

            if (string.IsNullOrEmpty(selectedModel))
            {
                _logger.LogError("DEBUG - No suitable model found");
                return StatusCode(500, new
                {
                    error = "No suitable model found",
                    availableModels = modelsContent
                });
            }

            _logger.LogInformation("DEBUG - Selected model: {Model}", selectedModel);

            // Step 3: Call generateContent with selected model
            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new
                            {
                                text = "Hello"
                            }
                        }
                    }
                }
            };

            var jsonContent = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

            var endpoint = $"https://generativelanguage.googleapis.com/v1beta/models/{selectedModel}:generateContent?key={_settings.ApiKey}";
            var safeEndpoint = $"https://generativelanguage.googleapis.com/v1beta/models/{selectedModel}:generateContent?key=***";

            _logger.LogInformation("DEBUG - Request URL: {Endpoint}", safeEndpoint);
            _logger.LogInformation("DEBUG - Request Body: {RequestBody}", jsonContent);

            var response = await _httpClient.PostAsync(endpoint, content);
            var responseContent = await response.Content.ReadAsStringAsync();

            _logger.LogInformation("DEBUG - Status Code: {StatusCode}", response.StatusCode);
            _logger.LogInformation("DEBUG - Response Body: {ResponseBody}", responseContent);

            var result = new
            {
                statusCode = (int)response.StatusCode,
                status = response.StatusCode.ToString(),
                selectedModel = selectedModel,
                endpoint = safeEndpoint,
                requestBody = jsonContent,
                responseBody = responseContent,
                timestamp = DateTime.UtcNow
            };

            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "DEBUG - Error calling Gemini API");
            return StatusCode(500, new
            {
                error = ex.Message,
                stackTrace = ex.StackTrace
            });
        }
    }

    private string SelectBestModel(string modelsJson, ILogger<DebugController> logger)
    {
        try
        {
            var jsonDoc = JsonDocument.Parse(modelsJson);
            var models = jsonDoc.RootElement.GetProperty("models");

            logger.LogInformation("DEBUG - Found {Count} models", models.GetArrayLength());

            var suitableModels = new List<(string name, int priority)>();

            foreach (var model in models.EnumerateArray())
            {
                var name = model.GetProperty("name").GetString();
                var displayName = model.GetProperty("displayName").GetString();
                var description = model.TryGetProperty("description", out var desc) ? desc.GetString() : "";

                // Skip TTS models
                if (name?.Contains("tts", StringComparison.OrdinalIgnoreCase) == true)
                {
                    logger.LogDebug("DEBUG - Skipping TTS model: {Name}", name);
                    continue;
                }

                // Skip image models
                if (name?.Contains("image", StringComparison.OrdinalIgnoreCase) == true ||
                    name?.Contains("vision", StringComparison.OrdinalIgnoreCase) == true)
                {
                    logger.LogDebug("DEBUG - Skipping image/vision model: {Name}", name);
                    continue;
                }

                // Check if model supports generateContent
                var supportedMethods = model.TryGetProperty("supportedGenerationMethods", out var methods)
                    ? methods.EnumerateArray().Select(m => m.GetString()).ToList()
                    : new List<string>();

                if (!supportedMethods.Contains("generateContent"))
                {
                    logger.LogDebug("DEBUG - Skipping model without generateContent support: {Name}", name);
                    continue;
                }

                // Calculate priority based on model characteristics
                int priority = 0;

                // Prefer stable models over preview
                if (name?.Contains("preview", StringComparison.OrdinalIgnoreCase) == false)
                {
                    priority += 10;
                }

                // Prefer flash models (faster)
                if (name?.Contains("flash", StringComparison.OrdinalIgnoreCase) == true)
                {
                    priority += 5;
                }

                // Prefer newer versions (higher version number)
                if (name?.Contains("2.5", StringComparison.OrdinalIgnoreCase) == true)
                {
                    priority += 8;
                }
                else if (name?.Contains("2.0", StringComparison.OrdinalIgnoreCase) == true)
                {
                    priority += 6;
                }
                else if (name?.Contains("1.5", StringComparison.OrdinalIgnoreCase) == true)
                {
                    priority += 4;
                }

                // Prefer pro models over basic
                if (name?.Contains("pro", StringComparison.OrdinalIgnoreCase) == true)
                {
                    priority += 3;
                }

                // Extract model name from the full path (e.g., "models/gemini-2.5-flash" -> "gemini-2.5-flash")
                var modelName = name?.Split('/').Last();

                suitableModels.Add((modelName ?? "", priority));
                logger.LogDebug("DEBUG - Suitable model: {Name} (Priority: {Priority})", modelName, priority);
            }

            if (suitableModels.Count == 0)
            {
                logger.LogError("DEBUG - No suitable models found");
                return null;
            }

            // Sort by priority (descending) and select the best one
            var bestModel = suitableModels.OrderByDescending(m => m.priority).First().name;
            logger.LogInformation("DEBUG - Best model selected: {Model}", bestModel);

            return bestModel;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "DEBUG - Error parsing models JSON");
            return null;
        }
    }
}
