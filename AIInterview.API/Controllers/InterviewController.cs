using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using AIInterview.API.DTOs;
using AIInterview.API.Interfaces;
using AIInterview.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using AIInterview.API.Configuration;
using AIInterview.API.Helpers;

namespace AIInterview.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InterviewController : ControllerBase
{
    private readonly IAIService _aiService;
    private readonly IInterviewSessionService _sessionService;
    private readonly ILogger<InterviewController> _logger;
    private readonly InterviewSettings _interviewSettings;

    public InterviewController(
        IAIService aiService,
        IInterviewSessionService sessionService,
        ILogger<InterviewController> logger,
        IOptions<InterviewSettings> interviewSettings)
    {
        _aiService = aiService;
        _sessionService = sessionService;
        _logger = logger;
        _interviewSettings = interviewSettings.Value;
    }

    /// <summary>
    /// Start a new interview session
    /// </summary>
    [HttpPost("start")]
    [ProducesResponseType(typeof(StartInterviewResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<StartInterviewResponse>> StartInterview([FromBody] StartInterviewRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _logger.LogInformation("Starting interview for candidate: {CandidateName}, Role: {Role}", 
                request.CandidateName, request.Role);

            // Create session
            var sessionId = _sessionService.CreateSession(
                request.CandidateName,
                request.Role,
                request.Experience,
                request.Difficulty,
                request.InterviewType);

            // Generate welcome message
            var welcomeMessage = await _aiService.GenerateWelcomeMessageAsync(
                request.CandidateName,
                request.Role,
                request.Experience,
                request.Difficulty,
                request.InterviewType);

            // Generate first question
            var firstQuestion = await _aiService.GenerateQuestionAsync(
                request.CandidateName,
                request.Role,
                request.Experience,
                request.Difficulty,
                questionIndex: 1,
                totalQuestions: _interviewSettings.TotalQuestions);

            // Store first question
            var difficulty = GetDifficultyForQuestion(1, _interviewSettings.TotalQuestions);
            _sessionService.AddQuestion(sessionId, firstQuestion, difficulty);

            var response = new StartInterviewResponse
            {
                SessionId = sessionId,
                WelcomeMessage = welcomeMessage,
                FirstQuestion = firstQuestion
            };

            _logger.LogInformation("Interview started successfully. SessionId: {SessionId}", sessionId);
            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error starting interview");
            return StatusCode(500, new { error = "An error occurred while starting the interview" });
        }
    }

    /// <summary>
    /// Submit an answer and get feedback with the next question
    /// </summary>
    [HttpPost("answer")]
    [ProducesResponseType(typeof(SubmitAnswerResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<SubmitAnswerResponse>> SubmitAnswer([FromBody] SubmitAnswerRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _logger.LogInformation("Submitting answer for session: {SessionId}", request.SessionId);

            var session = _sessionService.GetSession(request.SessionId);
            if (session == null)
            {
                return NotFound(new { error = "Session not found" });
            }

            if (_sessionService.IsSessionComplete(request.SessionId))
            {
                return BadRequest(new { error = "Interview is already completed" });
            }

            // Get current question
            var currentQuestion = session.Questions[session.CurrentQuestionIndex];

            // Store answer
            _sessionService.AddAnswer(request.SessionId, request.Answer);

            // Evaluate answer
            var evaluationJson = await _aiService.EvaluateAnswerAsync(
                currentQuestion.Text,
                request.Answer,
                session.CandidateName,
                session.Role,
                session.Experience);

            var evaluationData = JsonHelper.ParseAIResponse<EvaluationData>(evaluationJson);

            // Store evaluation
            _sessionService.AddEvaluation(
                request.SessionId,
                evaluationData.Score,
                evaluationData.Feedback,
                evaluationData.Strengths,
                evaluationData.Weaknesses);

            // Advance to next question
            _sessionService.AdvanceQuestion(request.SessionId);

            // Check if interview is complete
            var isComplete = _sessionService.IsSessionComplete(request.SessionId);
            string nextQuestion = string.Empty;

            if (!isComplete)
            {
                // Generate next question
                var nextQuestionIndex = session.CurrentQuestionIndex + 1;
                var difficulty = GetDifficultyForQuestion(nextQuestionIndex, _interviewSettings.TotalQuestions);

                nextQuestion = await _aiService.GenerateQuestionAsync(
                    session.CandidateName,
                    session.Role,
                    session.Experience,
                    session.Difficulty,
                    nextQuestionIndex,
                    _interviewSettings.TotalQuestions,
                    request.Answer,
                    evaluationData.Feedback);

                _sessionService.AddQuestion(request.SessionId, nextQuestion, difficulty);
            }
            else
            {
                _sessionService.CompleteSession(request.SessionId);
            }

            var response = new SubmitAnswerResponse
            {
                Score = evaluationData.Score,
                Feedback = evaluationData.Feedback,
                Strengths = evaluationData.Strengths,
                Weaknesses = evaluationData.Weaknesses,
                NextQuestion = nextQuestion,
                Completed = isComplete
            };

            _logger.LogInformation("Answer processed for session: {SessionId}, Completed: {Completed}", 
                request.SessionId, isComplete);

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing answer for session: {SessionId}", request.SessionId);
            return StatusCode(500, new { error = "An error occurred while processing the answer" });
        }
    }

    /// <summary>
    /// Generate final interview report
    /// </summary>
    [HttpPost("report")]
    [ProducesResponseType(typeof(GenerateReportResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<GenerateReportResponse>> GenerateReport([FromBody] GenerateReportRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            _logger.LogInformation("Generating report for session: {SessionId}", request.SessionId);

            var session = _sessionService.GetSession(request.SessionId);
            if (session == null)
            {
                return NotFound(new { error = "Session not found" });
            }

            if (!session.IsCompleted)
            {
                return BadRequest(new { error = "Interview is not completed yet" });
            }

            // Get all Q&A pairs
            var qaPairs = _sessionService.GetQuestionAnswerPairs(request.SessionId);

            // Generate report
            var reportJson = await _aiService.GenerateReportAsync(
                session.CandidateName,
                session.Role,
                session.Experience,
                session.Difficulty,
                qaPairs);

            var reportData = JsonHelper.ParseAIResponse<ReportData>(reportJson);

            var response = new GenerateReportResponse
            {
                OverallScore = reportData.OverallScore,
                Technical = reportData.Technical,
                Communication = reportData.Communication,
                Confidence = reportData.Confidence,
                ProblemSolving = reportData.ProblemSolving,
                Strengths = reportData.Strengths,
                Weaknesses = reportData.Weaknesses,
                Summary = reportData.Summary,
                LearningTopics = reportData.LearningTopics,
                HiringRecommendation = reportData.HiringRecommendation
            };

            _logger.LogInformation("Report generated successfully for session: {SessionId}", request.SessionId);
            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating report for session: {SessionId}", request.SessionId);
            return StatusCode(500, new { error = "An error occurred while generating the report" });
        }
    }

    private string GetDifficultyForQuestion(int questionIndex, int totalQuestions)
    {
        return questionIndex switch
        {
            1 => "Easy",
            2 => "Easy-Medium",
            3 => "Medium",
            4 => "Medium-Hard",
            5 => "Advanced",
            _ => "Medium"
        };
    }

    // Internal DTOs for JSON parsing
    private class EvaluationData
    {
        public int Score { get; set; }
        public int Technical { get; set; }
        public int Communication { get; set; }
        public int Confidence { get; set; }
        public int ProblemSolving { get; set; }
        public string Feedback { get; set; } = string.Empty;
        public List<string> Strengths { get; set; } = new();
        public List<string> Weaknesses { get; set; } = new();
    }

    private class ReportData
    {
        public int OverallScore { get; set; }
        public int Technical { get; set; }
        public int Communication { get; set; }
        public int Confidence { get; set; }
        public int ProblemSolving { get; set; }
        public List<string> Strengths { get; set; } = new();
        public List<string> Weaknesses { get; set; } = new();
        public string Summary { get; set; } = string.Empty;
        public List<string> LearningTopics { get; set; } = new();
        public string HiringRecommendation { get; set; } = string.Empty;
    }
}
