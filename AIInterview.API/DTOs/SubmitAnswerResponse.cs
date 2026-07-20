namespace AIInterview.API.DTOs;

public class SubmitAnswerResponse
{
    public int Score { get; set; }
    public string Feedback { get; set; } = string.Empty;
    public List<string> Strengths { get; set; } = new();
    public List<string> Weaknesses { get; set; } = new();
    public string NextQuestion { get; set; } = string.Empty;
    public bool Completed { get; set; }
}
