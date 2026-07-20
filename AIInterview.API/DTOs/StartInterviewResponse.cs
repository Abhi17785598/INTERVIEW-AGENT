namespace AIInterview.API.DTOs;

public class StartInterviewResponse
{
    public string SessionId { get; set; } = string.Empty;
    public string WelcomeMessage { get; set; } = string.Empty;
    public string FirstQuestion { get; set; } = string.Empty;
}
