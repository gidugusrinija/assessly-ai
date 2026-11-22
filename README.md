# Assessly AI – AI-Powered Interview Platform

Assessly AI is an AI-powered interview platform designed to simulate realistic technical and behavioral interviews. It leverages Large Language Models (LLMs), adaptive questioning, voice interaction, and intelligent answer evaluation to help candidates prepare for real-world interviews.

The platform conducts dynamic interviews based on the candidate's job role, experience level, interview preferences, and job requirements. It evaluates answers, generates follow-up questions, and provides comprehensive performance reports with actionable feedback.

---

## 🚀 Project Overview

Traditional interview preparation platforms typically rely on static questions and predefined answers. Assessly AI aims to provide a more realistic interview experience through an AI interviewer that adapts dynamically to the candidate's responses.

The platform supports:

- AI-generated interview questions
- Dynamic and adaptive interview flow
- Voice-based interviews
- Text-based interviews
- Automated answer evaluation
- Skill-level assessment
- Interview performance analytics
- Detailed interview reports
- PDF report generation
- Interview history and progress tracking

The platform is being developed to support resume-driven and job-description-driven interview preparation.

---

## ✨ Features

### 1. Interview Configuration

Candidates can configure their mock interview based on their preparation requirements.

Configuration options include:

- Job role
- Experience level
- Interview type
- Difficulty level
- Interview duration
- Job description

The configuration is used by the AI interview engine to generate a personalized interview plan.

---

### 2. AI Interview Planning

The interview planning agent generates an interview strategy based on the selected interview configuration.

The planning process considers:

- Job role
- Candidate experience
- Interview type
- Difficulty level
- Interview duration
- Job description and required skills

The generated plan determines the topics and skills to be evaluated during the interview.

---

### 3. Dynamic AI Interviewer

Assessly AI uses an LLM-powered interviewer to conduct interactive interviews.

Instead of asking a fixed list of questions, the interviewer dynamically generates questions based on:

- The candidate's previous answers
- Interview context
- Target skills
- Job requirements
- Candidate experience
- Difficulty level
- Remaining interview time
- Previously covered topics

The interviewer can generate follow-up questions to explore the candidate's understanding in greater depth.

The interview maintains conversational context throughout the session to ensure a natural flow.

---

### 4. Adaptive Interview Flow

The interview dynamically adapts based on candidate responses.

The system can:

- Ask follow-up questions
- Explore weak or incomplete answers
- Increase or decrease question complexity
- Introduce new topics
- Avoid repetitive questions
- Maintain balanced skill coverage
- Generate exactly one question at a time

This creates a more realistic interview experience compared to static question-and-answer systems.

---

### 5. Voice-Based Interview 🎙️

The platform supports voice-based interviews using browser speech technologies.

#### Implemented functionality

- Microphone access through browser APIs
- Speech-to-text using browser Speech Recognition
- Continuous speech recognition
- Interim transcription
- Final transcript collection
- Automatic answer submission
- Silence detection
- Automatic recording termination after silence
- AI-generated question playback
- Speech synchronization with question display
- Recording status indicators
- Audio waveform visualization
- Microphone permission handling
- Recording cleanup

#### Voice interview workflow

1. The AI generates an interview question.
2. The question is displayed on the screen.
3. The AI speaks the question.
4. Speech playback completes.
5. The microphone starts recording.
6. The candidate responds verbally.
7. Speech is converted into text.
8. Silence is detected.
9. The transcript is submitted for evaluation.
10. The AI generates the next question.

The current implementation uses browser-native Speech Recognition and Speech Synthesis APIs.

---

### 6. Text-Based Interview

Candidates can also participate in interviews using text responses.

Implemented functionality:

- Text input for answers
- Answer submission
- Loading states
- AI evaluation
- Dynamic question progression
- Interview completion handling

Voice and text interviews share the same backend interview engine and evaluation pipeline.

---

### 7. AI Answer Evaluation

Each candidate answer is evaluated across multiple dimensions.

| Evaluation Dimension | Description |
|---|---|
| Correctness | Technical or conceptual accuracy |
| Relevance | Relevance to the question |
| Depth | Depth of understanding and explanation |
| Communication | Clarity and structure of the answer |

Each dimension is evaluated on a scale of 1 to 5.

The evaluation also generates:

- Feedback
- Strengths
- Weaknesses
- Areas requiring improvement

---

### 8. Final Interview Report

At the end of the interview, the AI generates a comprehensive report.

#### Report components

- Overall interview score
- Hiring recommendation
- Interview summary
- Skill assessments
- Strengths
- Weaknesses
- Communication feedback
- Improvement suggestions

#### Hiring recommendations

- Strong Hire
- Hire
- Lean Hire
- Lean No Hire
- No Hire

The report summarizes the candidate's performance across the interview and provides actionable insights for further preparation.

---

### 9. Dashboard

The dashboard provides an overview of the candidate's interview preparation progress.

Implemented features:

- Total completed interviews
- Average interview score
- Latest interview score
- Recent interviews
- Performance improvement indicator
- Practice time
- Quick-start interview functionality
- Navigation to performance analytics
- Navigation to interview history

Dashboard data is dynamically retrieved from the backend.

---

### 10. Interview History

Candidates can review their previous interview sessions.

Implemented functionality:

- List of completed interviews
- Interview scores
- Hiring recommendations
- Interview summaries
- Detailed interview reports
- Skill assessments
- Strengths and weaknesses
- Communication feedback
- Improvement suggestions
- Answer-by-answer evaluations
- Interview transcript

---

### 11. PDF Report Generation

Candidates can export their interview reports as PDF documents.

The generated report includes:

- Interview details
- Overall score
- Hiring recommendation
- Interview summary
- Skill assessments
- Strengths
- Weaknesses
- Communication feedback
- Improvement suggestions
- Interview transcript
- Answer evaluations

Reports can be downloaded for personal review and interview preparation.

---

### 12. Performance Analytics

The performance dashboard provides insights into the candidate's progress over multiple interviews.

Implemented features:

- Average score
- Best score
- Latest score
- Score progression
- Strongest skills
- Weakest skills
- Hiring recommendation distribution
- Performance insights
- Improvement trends

The analytics help candidates identify areas of strength and prioritize skills requiring further preparation.

---

## 🧠 AI Architecture

Assessly AI uses an agent-based architecture to manage the interview process.

### Interview Workflow

```text
Interview Configuration
        │
        ▼
Interview Planning Agent
        │
        ▼
Opening Question Generation
        │
        ▼
Candidate Answer
        │
        ▼
Answer Evaluation Agent
        │
        ├── Correctness
        ├── Relevance
        ├── Depth
        └── Communication
        │
        ▼
Interview Decision Agent
        │
        ├── Follow-up Question
        ├── New Topic
        ├── Difficulty Adjustment
        └── Skill Coverage
        │
        ▼
Next Question Generation
        │
        ▼
Repeat Interview Loop
        │
        ▼
Final Report Generation
        │
        ▼
Interview Persistence
```

### AI Agents

#### Interview Planning Agent

Responsible for:

- Generating an interview plan
- Identifying skills to evaluate
- Determining topic coverage
- Considering interview duration
- Adjusting the plan according to interview configuration

#### Question Generation Agent

Responsible for:

- Generating opening questions
- Generating subsequent questions
- Generating follow-up questions
- Maintaining conversational context
- Avoiding repetition
- Ensuring questions are relevant to the target role

#### Answer Evaluation Agent

Responsible for:

- Evaluating candidate answers
- Assigning scores
- Identifying strengths
- Identifying weaknesses
- Providing feedback

#### Interview Decision Agent

Responsible for:

- Determining the next interview direction
- Identifying areas requiring additional assessment
- Maintaining skill coverage
- Adjusting interview difficulty
- Deciding whether to ask follow-up questions or move to another topic

#### Final Report Agent

Responsible for:

- Aggregating interview evaluations
- Generating an overall score
- Assessing candidate skills
- Generating a hiring recommendation
- Producing a comprehensive report

---

## 🛠️ Technology Stack

### Frontend

- React
- TypeScript
- Vite
- CSS
- Browser Speech Recognition API
- Browser Speech Synthesis API

### Backend

- Python
- FastAPI
- LangGraph
- LangChain
- Pydantic

### Database

- PostgreSQL

### AI / LLM

- Large Language Models
- LLM-based question generation
- LLM-based answer evaluation
- Adaptive interview orchestration
- Structured output generation

### Development Tools

- Git
- GitHub
- VS Code
- REST APIs
- Swagger / OpenAPI

---

## 📁 Project Structure

```text
Assessly-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │
│   │   ├── pages/
│   │   │
│   │   ├── services/
│   │   │   └── api.ts
│   │   │
│   │   ├── App.tsx
│   │   │
│   │   └── ...
│   │
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   └── interview_agent.py
│   │   │
│   │   ├── ...
│   │
│   ├── requirements.txt
│   └── ...
│
└── README.md
```

*The structure above represents the logical organization of the application. Individual modules may evolve as development progresses.*

---

## ⚙️ Application Workflow

### Step 1: Configure Interview

The candidate selects the interview configuration:

- Job role
- Experience level
- Interview type
- Difficulty
- Duration
- Job description

### Step 2: Generate Interview Plan

The AI creates an interview plan containing relevant skills, topics, and question coverage.

### Step 3: Start Interview

The AI generates and presents the opening question.

### Step 4: Candidate Response

The candidate responds through voice or text.

### Step 5: Answer Evaluation

The answer is evaluated across correctness, relevance, depth, and communication.

### Step 6: Adaptive Question Generation

The AI analyzes the answer and determines the next question based on the candidate's performance and interview coverage.

### Step 7: Continue Interview

The process repeats until the interview duration or question plan is completed.

### Step 8: Generate Final Report

The AI aggregates the interview evaluations and generates the final report.

### Step 9: Save Interview

The interview details, answers, evaluations, and report are persisted.

### Step 10: Review Performance

The candidate can view the report, download a PDF, and review their performance through the dashboard and analytics.

---

# 🚧 Features Under Development / Pending

## 1. Resume Upload – Required Core Feature

Resume upload is a planned essential feature.

### Planned functionality

- Upload PDF resumes
- Upload supported document formats
- Resume parsing
- Extract candidate information
- Extract work experience
- Extract technical skills
- Extract projects
- Extract education
- Extract certifications
- Generate interview questions based on resume content

### Planned workflow

```text
Resume Upload
      │
      ▼
Document Parsing
      │
      ▼
Information Extraction
      │
      ├── Skills
      ├── Experience
      ├── Projects
      ├── Education
      └── Certifications
      │
      ▼
Candidate Profile
      │
      ▼
Resume-Based Interview Questions
```

The interviewer should be able to ask questions about the candidate's actual projects, technologies, responsibilities, and experience.

---

## 2. Job Description Upload – Required Core Feature

Candidates should be able to upload or provide the job description for the position they are preparing for.

### Planned functionality

- JD file upload
- Text extraction
- Job requirement analysis
- Skill extraction
- Experience requirement identification
- Technical requirement identification
- Role-specific interview planning

### Planned workflow

```text
Job Description Upload
        │
        ▼
JD Parsing
        │
        ▼
Requirement Extraction
        │
        ├── Required Skills
        ├── Preferred Skills
        ├── Responsibilities
        ├── Experience Requirements
        └── Technologies
        │
        ▼
Interview Skill Mapping
        │
        ▼
Personalized Interview Plan
```

---

## 3. Resume + JD-Based Personalized Interviews

Resume and JD analysis will be combined to generate personalized interviews.

The system will identify:

- Skills mentioned in the resume
- Skills required by the job description
- Skills present in both
- Missing or weakly represented skills
- Relevant projects
- Experience gaps
- Technologies requiring deeper evaluation

### Planned interview generation

```text
Resume
  │
  ▼
Candidate Skills ─────────────┐
                             │
                             ▼
                       Skill Mapping
                             ▲
                             │
Job Description              │
  │                          │
  ▼                          │
Required Skills ──────────────┘
                             │
                             ▼
                  Personalized Interview Plan
                             │
                             ▼
                  Resume + JD-Based Questions
```

---

## 4. Webcam Integration

Planned functionality:

- Webcam access
- Live camera preview
- Camera enable/disable
- Camera permission handling
- Camera availability handling

---

## 5. AI-Based Interview Behavior Analysis

Computer vision-based analysis is planned.

Potential metrics include:

- Face detection
- Multiple-person detection
- Face visibility
- Head orientation
- Attention indicators
- Camera framing
- Posture estimation

Potential implementation:

- MediaPipe
- Browser-based video processing
- Client-side computer vision

Raw webcam video is intended to remain client-side wherever possible.

---

## 6. Improved Speech Recognition

The current voice interview implementation uses browser-native speech recognition.

Potential future improvements:

- Dedicated speech-to-text integration
- Better technical terminology recognition
- Improved long-answer transcription
- More reliable transcript handling
- Better support for different accents
- Audio recording and processing

---

## 7. Authentication & User Management

Planned:

- User registration
- Login
- JWT authentication
- User profile
- Password management
- User-specific interview history
- User-specific analytics
- Secure data isolation

---

## 8. Advanced Interview Modes

Potential future interview types:

- Technical interviews
- Behavioral interviews
- HR interviews
- System design interviews
- Coding interviews
- Resume-based interviews
- Company-specific interviews
- Role-specific interviews

---

## 9. Production Deployment

Pending:

- Frontend deployment
- Backend deployment
- PostgreSQL hosting
- Environment configuration
- API security
- Dockerization
- CI/CD
- Logging
- Monitoring
- Error tracking

---

# 📌 Development Status

| Feature | Status |
|---|---|
| Frontend application | ✅ Implemented |
| Interview configuration | ✅ Implemented |
| AI interview planning | ✅ Implemented |
| Opening question generation | ✅ Implemented |
| Dynamic question generation | ✅ Implemented |
| Adaptive follow-up questions | ✅ Implemented |
| Voice interview | ✅ Implemented |
| Text interview | ✅ Implemented |
| Speech recognition | ✅ Implemented |
| AI question speech | ✅ Implemented |
| Silence detection | ✅ Implemented |
| Answer evaluation | ✅ Implemented |
| Skill assessment | ✅ Implemented |
| Final interview report | ✅ Implemented |
| Interview backend APIs | ✅ Implemented |
| Database persistence | ✅ Implemented |
| Dashboard | ✅ Implemented |
| Interview history | ✅ Implemented |
| PDF report export | ✅ Implemented |
| Performance analytics | ✅ Implemented |
| End-to-end testing | 🟡 In Progress |
| Long-answer transcription testing | 🟡 In Progress |
| Resume upload | 🔴 Pending |
| Resume parsing | 🔴 Pending |
| JD upload | 🔴 Pending |
| JD parsing | 🔴 Pending |
| Resume-JD skill matching | 🔴 Pending |
| Resume-based questions | 🔴 Pending |
| JD-based personalization | 🔴 Pending |
| Webcam integration | 🔴 Pending |
| Computer vision analysis | 🔴 Pending |
| Authentication | 🔴 Pending |
| Production deployment | 🔴 Pending |

---

# 🗺️ Roadmap

## Milestone 1 – Core Interview Platform

- [x] Interview configuration
- [x] AI interview planning
- [x] Dynamic question generation
- [x] Adaptive interview flow
- [x] Voice interview
- [x] Text interview
- [x] Answer evaluation
- [x] Final reports

## Milestone 2 – Interview Management & Analytics

- [x] Dashboard
- [x] Interview history
- [x] Performance analytics
- [x] PDF report generation

## Milestone 3 – Core Testing & Stabilization

- [ ] Complete voice interview testing
- [ ] Complete text interview testing
- [ ] Long-answer transcription testing
- [ ] Validate adaptive question flow
- [ ] Validate final report generation
- [ ] Validate database persistence
- [ ] Fix identified bugs

## Milestone 4 – Resume & JD Intelligence

- [ ] Resume upload
- [ ] Resume parsing
- [ ] Candidate profile extraction
- [ ] JD upload
- [ ] JD parsing
- [ ] Job requirement extraction
- [ ] Resume-JD skill matching
- [ ] Personalized interview planning
- [ ] Resume-specific questions
- [ ] JD-specific questions

## Milestone 5 – Interview Monitoring

- [ ] Webcam integration
- [ ] Face detection
- [ ] Attention estimation
- [ ] Head orientation
- [ ] Multiple-person detection
- [ ] Posture analysis
- [ ] Interview behavior insights

## Milestone 6 – Advanced Platform Capabilities

- [ ] Improved speech-to-text
- [ ] Advanced interview types
- [ ] Coding interview support
- [ ] System design interview support
- [ ] Company-specific interview preparation

## Milestone 7 – Production Readiness

- [ ] Authentication
- [ ] User management
- [ ] Dockerization
- [ ] Deployment
- [ ] Security
- [ ] Logging and monitoring
- [ ] CI/CD

---

# 🎯 Project Vision

Assessly AI aims to become an intelligent interview preparation platform that simulates real interview experiences and provides personalized feedback to candidates.

By combining resume analysis, job description understanding, adaptive AI questioning, voice interaction, performance evaluation, and analytics, the platform aims to help candidates identify skill gaps and improve their interview readiness.

The long-term goal is to provide a personalized AI interviewer that understands the candidate's profile, the job they are targeting, and their performance throughout the interview preparation journey.

---

## Current Development Focus

The current priority is to stabilize the existing interview engine and complete end-to-end testing.

The next major development milestone is **Resume and Job Description Intelligence**, enabling Assessly AI to generate interviews based on the candidate's actual experience and the requirements of their target job rather than relying only on manually selected interview configurations.
