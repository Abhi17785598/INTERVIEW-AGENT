using System.ComponentModel.DataAnnotations;

namespace AIInterview.API.DTOs;

public class SubmitAnswerRequest
{
    [Required]
    public string SessionId { get; set; } = string.Empty;

    [Required]
    public string Answer { get; set; } = string.Empty;
}
