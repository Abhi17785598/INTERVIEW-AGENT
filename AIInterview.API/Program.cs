using AIInterview.API.Configuration;
using AIInterview.API.Controllers;
using AIInterview.API.Helpers;
using AIInterview.API.Interfaces;
using AIInterview.API.Services;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "AI Interview API",
        Version = "v1",
        Description = "AI-powered interview engine for technical interviews"
    });
});

// Configure Gemini settings
builder.Services.Configure<GeminiSettings>(
    builder.Configuration.GetSection("Gemini"));

// Configure Interview settings
builder.Services.Configure<InterviewSettings>(
    builder.Configuration.GetSection("InterviewSettings"));

// Register HttpClient for Gemini
builder.Services.AddHttpClient<IAIService, GeminiService>();

// Register HttpClient for DebugController
builder.Services.AddHttpClient<DebugController>();

// Register Interview Session Service as Singleton
builder.Services.AddSingleton<IInterviewSessionService, InterviewSessionService>();

// Add global exception handler
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "AI Interview API v1");
        c.RoutePrefix = string.Empty; // Serve Swagger at root
    });
}

app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();

app.Run();
