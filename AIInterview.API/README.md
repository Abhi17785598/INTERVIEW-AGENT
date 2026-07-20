# AI Interview API

A production-quality ASP.NET Core Web API backend for an AI-powered interview platform.

## Features

- **Start Interview**: Initialize a new interview session with candidate details
- **Generate Questions**: AI-powered interview questions with progressive difficulty
- **Evaluate Answers**: Real-time feedback with scoring and analysis
- **Generate Reports**: Comprehensive interview reports with hiring recommendations
- **In-Memory Storage**: No database required - perfect for demos
- **Swagger UI**: Interactive API documentation
- **Clean Architecture**: Modular, maintainable code structure

## Tech Stack

- ASP.NET Core 10.0 Web API
- Google Gemini API (gemini-2.5-flash)
- Dependency Injection
- HttpClient
- Swagger/OpenAPI
- ILogger

## Project Structure

```
AIInterview.API/
├── Controllers/          # API endpoints
├── Services/            # Business logic
├── Interfaces/          # Service contracts
├── Models/              # Domain models
├── DTOs/                # Data transfer objects
├── Configuration/       # App settings
├── Prompts/             # AI prompt templates
├── Helpers/             # Utility classes
└── Program.cs           # Application entry point
```

## Configuration

1. Open `appsettings.json`
2. Replace `YOUR_GEMINI_API_KEY_HERE` with your actual Google Gemini API key
3. Optionally adjust the model (default: `gemini-2.5-flash`)

```json
{
  "Gemini": {
    "ApiKey": "YOUR_GEMINI_API_KEY_HERE",
    "Model": "gemini-2.5-flash",
    "BaseUrl": "https://generativelanguage.googleapis.com/v1beta"
  }
}
```

## Running the API

```bash
cd AIInterview.API
dotnet run
```

The API will be available at:
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:5001`
- Swagger UI: `https://localhost:5001` (root)

## API Endpoints

### POST /api/interview/start

Start a new interview session.

**Request:**
```json
{
  "candidateName": "Abhishek",
  "role": "React Developer",
  "experience": "2 Years",
  "difficulty": "Intermediate",
  "interviewType": "Technical"
}
```

**Response:**
```json
{
  "sessionId": "guid",
  "welcomeMessage": "Welcome Abhishek...",
  "firstQuestion": "What is React?"
}
```

### POST /api/interview/answer

Submit an answer and get feedback.

**Request:**
```json
{
  "sessionId": "guid",
  "answer": "React is a JavaScript library..."
}
```

**Response:**
```json
{
  "score": 9,
  "feedback": "Excellent answer...",
  "strengths": ["Clear explanation", "Good examples"],
  "weaknesses": ["Could mention hooks"],
  "nextQuestion": "What are React hooks?",
  "completed": false
}
```

### POST /api/interview/report

Generate the final interview report.

**Request:**
```json
{
  "sessionId": "guid"
}
```

**Response:**
```json
{
  "overallScore": 88,
  "technical": 90,
  "communication": 85,
  "confidence": 88,
  "problemSolving": 87,
  "strengths": ["Strong fundamentals", "Clear communication"],
  "weaknesses": ["Limited advanced concepts"],
  "summary": "Candidate demonstrated strong...",
  "learningTopics": ["React Hooks", "Performance Optimization"],
  "hiringRecommendation": "Strong Hire"
}
```

## Interview Flow

1. **Start Interview** → Get sessionId + welcome message + first question
2. **Submit Answer** (repeat 5 times) → Get feedback + next question
3. **Generate Report** → Get comprehensive evaluation

## Question Difficulty Progression

- Question 1: Easy (foundational concepts)
- Question 2: Easy-Medium (practical application)
- Question 3: Medium (problem-solving)
- Question 4: Medium-Hard (complex scenarios)
- Question 5: Advanced (architecture, optimization)

## Error Handling

- 400 Bad Request: Invalid input
- 404 Not Found: Session not found
- 500 Internal Server Error: Gemini API failure or unexpected error

All errors return JSON with `error`, `message`, and `statusCode` fields.

## Logging

The API uses ILogger to log:
- Interview start/completion
- Gemini API calls
- Errors and exceptions

## Notes

- Sessions are stored in memory and will be lost on application restart
- No authentication is implemented (demo purposes only)
- No database is used (in-memory storage only)
- Google Gemini API key is required for the AI functionality
- Ensure your Gemini API key has sufficient quota

## Development

```bash
# Build
dotnet build

# Run
dotnet run

# Test with Swagger UI
# Navigate to https://localhost:5001
```
