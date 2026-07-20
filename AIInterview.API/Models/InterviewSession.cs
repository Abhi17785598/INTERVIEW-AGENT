namespace AIInterview.API.Models;

public class InterviewSession
{
    public string SessionId { get; set; } = string.Empty;
    public string CandidateName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Experience { get; set; } = string.Empty;
    public string Difficulty { get; set; } = string.Empty;
    public string InterviewType { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public List<Question> Questions { get; set; } = new();
    public List<Answer> Answers { get; set; } = new();
    public List<Evaluation> Evaluations { get; set; } = new();
    public int CurrentQuestionIndex { get; set; } = 0;
    public bool IsCompleted { get; set; } = false;
}

public class Question
{
    public int Index { get; set; }
    public string Text { get; set; } = string.Empty;
    public string Difficulty { get; set; } = string.Empty;
}

public class Answer
{
    public int QuestionIndex { get; set; }
    public string Text { get; set; } = string.Empty;
    public DateTime AnsweredAt { get; set; }
}

public class Evaluation
{
    public int QuestionIndex { get; set; }
    public int Score { get; set; }
    public string Feedback { get; set; } = string.Empty;
    public List<string> Strengths { get; set; } = new();
    public List<string> Weaknesses { get; set; } = new();
}
