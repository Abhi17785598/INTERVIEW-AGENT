using System.Text;
using System.Text.Json;
using AIInterview.API.Configuration;
using AIInterview.API.Interfaces;
using AIInterview.API.Prompts;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace AIInterview.API.Services;

public class GeminiService : IAIService
{
    private readonly HttpClient _httpClient;
    private readonly GeminiSettings _settings;
    private readonly ILogger<GeminiService> _logger;

    public GeminiService(
        HttpClient httpClient,
        IOptions<GeminiSettings> settings,
        ILogger<GeminiService> logger)
    {
        _httpClient = httpClient;
        _settings = settings.Value;
        _logger = logger;
        
        // _httpClient.BaseAddress = new Uri(_settings.BaseUrl);
    }

    public async Task<string> GenerateWelcomeMessageAsync(
        string candidateName,
        string role,
        string experience,
        string difficulty,
        string interviewType)
    {
        _logger.LogInformation("Generating welcome message for candidate: {CandidateName}", candidateName);

        var prompt = InterviewPrompts.GetWelcomeMessagePrompt(candidateName, role, experience, difficulty, interviewType);
        var response = await CallGeminiAsync(prompt);

        _logger.LogInformation("Welcome message generated successfully");
        return response;
    }

    public async Task<string> GenerateQuestionAsync(
        string candidateName,
        string role,
        string experience,
        string difficulty,
        int questionIndex,
        int totalQuestions,
        string? previousAnswer = null,
        string? previousFeedback = null)
    {
        _logger.LogInformation("Generating question {QuestionIndex} of {TotalQuestions} for candidate: {CandidateName}", 
            questionIndex, totalQuestions, candidateName);

        var prompt = InterviewPrompts.GetQuestionPrompt(
            candidateName, role, experience, difficulty, 
            questionIndex, totalQuestions, previousAnswer, previousFeedback);
        var response = await CallGeminiAsync(prompt);

        _logger.LogInformation("Question {QuestionIndex} generated successfully", questionIndex);
        return response;
    }

    public async Task<string> EvaluateAnswerAsync(
        string question,
        string answer,
        string candidateName,
        string role,
        string experience)
    {
        _logger.LogInformation("Evaluating answer for candidate: {CandidateName}", candidateName);

        var prompt = InterviewPrompts.GetEvaluationPrompt(question, answer, candidateName, role, experience);
        var response = await CallGeminiAsync(prompt);

        _logger.LogInformation("Answer evaluation completed");
        return response;
    }

    public async Task<string> GenerateReportAsync(
        string candidateName,
        string role,
        string experience,
        string difficulty,
        List<(string question, string answer)> qaPairs)
    {
        _logger.LogInformation("Generating interview report for candidate: {CandidateName}", candidateName);

        var prompt = InterviewPrompts.GetReportPrompt(candidateName, role, experience, difficulty, qaPairs);
        var response = await CallGeminiAsync(prompt);

        _logger.LogInformation("Interview report generated successfully");
        return response;
    }

    private async Task<string> CallGeminiAsync(string prompt)
    {
        try
        {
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
                                text = prompt
                            }
                        }
                    }
                }
            };

            var jsonContent = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

           var endpoint = $"https://generativelanguage.googleapis.com/v1beta/models/{_settings.Model}:generateContent?key={_settings.ApiKey}";

            // Detailed logging before request
            _logger.LogInformation("=== GEMINI API REQUEST ===");
            _logger.LogInformation("Full URL: {Endpoint}", endpoint);
            _logger.LogInformation("Model: {Model}", _settings.Model);
            _logger.LogInformation("BaseAddress: {BaseAddress}", _httpClient.BaseAddress);
            _logger.LogInformation("Request Body: {RequestBody}", jsonContent);
            _logger.LogInformation("Content-Type: {ContentType}", content.Headers.ContentType);
            _logger.LogInformation("API Key (first 10 chars): {ApiKeyPrefix}", _settings.ApiKey.Substring(0, Math.Min(10, _settings.ApiKey.Length)));

            var response = await _httpClient.PostAsync(endpoint, content);

            // Detailed logging after response
            var responseContent = await response.Content.ReadAsStringAsync();
            _logger.LogInformation("=== GEMINI API RESPONSE ===");
            _logger.LogInformation("Status Code: {StatusCode}", response.StatusCode);
            _logger.LogInformation("Response Body: {ResponseBody}", responseContent);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("Gemini API call failed. Status: {StatusCode}, Error: {Error}",
                    response.StatusCode, responseContent);
                throw new HttpRequestException($"Gemini API call failed: {response.StatusCode} - {responseContent}");
            }

            var jsonResponse = JsonSerializer.Deserialize<JsonElement>(responseContent);

            var text = jsonResponse
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            if (string.IsNullOrEmpty(text))
            {
                throw new InvalidOperationException("Gemini returned empty response");
            }

            _logger.LogInformation("=== GEMINI API SUCCESS ===");
            return text;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling Gemini API");
            throw;
        }
    }
}
