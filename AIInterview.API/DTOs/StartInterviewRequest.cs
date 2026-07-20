using System.ComponentModel.DataAnnotations;

namespace AIInterview.API.DTOs;

public class StartInterviewRequest
{
    [Required]
    public string CandidateName { get; set; } = string.Empty;

    [Required]
    public string Role { get; set; } = string.Empty;

    [Required]
    public string Experience { get; set; } = string.Empty;

    [Required]
    public string Difficulty { get; set; } = string.Empty;

    [Required]
    public string InterviewType { get; set; } = string.Empty;
}
