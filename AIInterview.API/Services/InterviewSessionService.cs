using AIInterview.API.Interfaces;
using AIInterview.API.Models;
using Microsoft.Extensions.Logging;

namespace AIInterview.API.Services;

public class InterviewSessionService : IInterviewSessionService
{
    private readonly Dictionary<string, InterviewSession> _sessions = new();
    private readonly ILogger<InterviewSessionService> _logger;
    private readonly object _lock = new();

    public InterviewSessionService(ILogger<InterviewSessionService> logger)
    {
        _logger = logger;
    }

    public string CreateSession(string candidateName, string role, string experience, string difficulty, string interviewType)
    {
        var sessionId = Guid.NewGuid().ToString();
        
        lock (_lock)
        {
            var session = new InterviewSession
            {
                SessionId = sessionId,
                CandidateName = candidateName,
                Role = role,
                Experience = experience,
                Difficulty = difficulty,
                InterviewType = interviewType,
                CreatedAt = DateTime.UtcNow,
                CurrentQuestionIndex = 0,
                IsCompleted = false
            };

            _sessions[sessionId] = session;
            _logger.LogInformation("Created interview session {SessionId} for candidate: {CandidateName}", sessionId, candidateName);
        }

        return sessionId;
    }

    public InterviewSession? GetSession(string sessionId)
    {
        lock (_lock)
        {
            return _sessions.TryGetValue(sessionId, out var session) ? session : null;
        }
    }

    public void AddQuestion(string sessionId, string question, string difficulty)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
            {
                throw new ArgumentException($"Session {sessionId} not found");
            }

            var questionIndex = session.Questions.Count;
            session.Questions.Add(new Question
            {
                Index = questionIndex,
                Text = question,
                Difficulty = difficulty
            });

            _logger.LogDebug("Added question {QuestionIndex} to session {SessionId}", questionIndex, sessionId);
        }
    }

    public void AddAnswer(string sessionId, string answer)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
            {
                throw new ArgumentException($"Session {sessionId} not found");
            }

            session.Answers.Add(new Answer
            {
                QuestionIndex = session.CurrentQuestionIndex,
                Text = answer,
                AnsweredAt = DateTime.UtcNow
            });

            _logger.LogDebug("Added answer for question {QuestionIndex} to session {SessionId}", 
                session.CurrentQuestionIndex, sessionId);
        }
    }

    public void AddEvaluation(string sessionId, int score, string feedback, List<string> strengths, List<string> weaknesses)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
            {
                throw new ArgumentException($"Session {sessionId} not found");
            }

            session.Evaluations.Add(new Evaluation
            {
                QuestionIndex = session.CurrentQuestionIndex,
                Score = score,
                Feedback = feedback,
                Strengths = strengths,
                Weaknesses = weaknesses
            });

            _logger.LogDebug("Added evaluation for question {QuestionIndex} to session {SessionId}", 
                session.CurrentQuestionIndex, sessionId);
        }
    }

    public void AdvanceQuestion(string sessionId)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
            {
                throw new ArgumentException($"Session {sessionId} not found");
            }

            session.CurrentQuestionIndex++;
            _logger.LogDebug("Advanced to question {QuestionIndex} in session {SessionId}", 
                session.CurrentQuestionIndex, sessionId);
        }
    }

    public bool IsSessionComplete(string sessionId)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
            {
                return false;
            }

            return session.IsCompleted || session.CurrentQuestionIndex >= session.Questions.Count;
        }
    }

    public void CompleteSession(string sessionId)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
            {
                throw new ArgumentException($"Session {sessionId} not found");
            }

            session.IsCompleted = true;
            _logger.LogInformation("Completed interview session {SessionId} for candidate: {CandidateName}", 
                sessionId, session.CandidateName);
        }
    }

    public List<(string question, string answer)> GetQuestionAnswerPairs(string sessionId)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
            {
                throw new ArgumentException($"Session {sessionId} not found");
            }

            return session.Questions
                .Join(session.Answers,
                    q => q.Index,
                    a => a.QuestionIndex,
                    (q, a) => (q.Text, a.Text))
                .ToList();
        }
    }
}
