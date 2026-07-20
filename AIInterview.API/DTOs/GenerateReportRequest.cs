using System.ComponentModel.DataAnnotations;

namespace AIInterview.API.DTOs;

public class GenerateReportRequest
{
    [Required]
    public string SessionId { get; set; } = string.Empty;
}
