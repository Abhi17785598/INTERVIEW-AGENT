namespace AIInterview.API.Interfaces;

public interface IAIService
{
    Task<string> GenerateWelcomeMessageAsync(string candidateName, string role, string experience, string difficulty, string interviewType);
    Task<string> GenerateQuestionAsync(string candidateName, string role, string experience, string difficulty, int questionIndex, int totalQuestions, string? previousAnswer = null, string? previousFeedback = null);
    Task<string> EvaluateAnswerAsync(string question, string answer, string candidateName, string role, string experience);
    Task<string> GenerateReportAsync(string candidateName, string role, string experience, string difficulty, List<(string question, string answer)> qaPairs);
}
