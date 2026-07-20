namespace AIInterview.API.DTOs;

public class GenerateReportResponse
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
