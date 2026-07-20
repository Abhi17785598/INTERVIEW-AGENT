using AIInterview.API.DTOs;
using AIInterview.API.Models;

namespace AIInterview.API.Interfaces;

public interface IInterviewSessionService
{
    string CreateSession(string candidateName, string role, string experience, string difficulty, string interviewType);
    InterviewSession? GetSession(string sessionId);
    void AddQuestion(string sessionId, string question, string difficulty);
    void AddAnswer(string sessionId, string answer);
    void AddEvaluation(string sessionId, int score, string feedback, List<string> strengths, List<string> weaknesses);
    void AdvanceQuestion(string sessionId);
    bool IsSessionComplete(string sessionId);
    void CompleteSession(string sessionId);
    List<(string question, string answer)> GetQuestionAnswerPairs(string sessionId);
}
