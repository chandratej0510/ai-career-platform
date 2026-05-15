# AI Career Intelligence Platform

A production-grade, AI-powered career intelligence and job application tracking platform. Built with a modern microservice architecture, it combines a highly responsive Angular 19 frontend with a Python FastAPI Machine Learning backend to provide semantic resume-to-job matching, skill extraction, and data-driven insights.

## 🚀 Key Features

*   **Semantic Resume Matching**: Uses `sentence-transformers` and Cosine Similarity to calculate a highly accurate Match Score between a candidate's uploaded PDF resume and a Job Description.
*   **NLP Skill Extraction**: Automatically parses unstructured text to identify verified skills and flag missing critical technologies.
*   **AI Job Classification**: Categorizes raw job descriptions into standardized career archetypes (e.g., AI Engineer, Data Scientist) using semantic retrieval.
*   **Intelligent Dashboard**: A beautifully designed dark-mode SaaS UI featuring interactive Angular CDK drag-and-drop Kanban boards, Chart.js analytics, and real-time state management using Angular Signals.
*   **PDF Parsing**: Securely extracts text from uploaded resumes using `pypdf`.

## 🛠 Tech Stack

**Frontend Architecture:**
*   **Framework**: Angular 19 (Standalone Components, Signals)
*   **Styling**: Tailwind CSS v3 (Custom Dark AI SaaS Design System)
*   **Routing**: Lazy-loaded feature modules with Auth Guards
*   **Data Visualization**: Chart.js, Angular CDK (Drag & Drop)

**Backend AI Engine:**
*   **Framework**: Python FastAPI
*   **Machine Learning**: `sentence-transformers` (`all-MiniLM-L6-v2`), `scikit-learn` (Cosine Similarity)
*   **NLP/Processing**: `pypdf`, Regex Ontology Extraction

## 📂 Project Structure

```text
.
├── backend/                   # Python FastAPI Machine Learning Microservice
│   ├── main.py                # Core API endpoints & Semantic Similarity logic
│   └── requirements.txt       # Python dependencies
├── src/
│   ├── app/
│   │   ├── core/              # Services (AiService, JobApplicationService), Models, Layout
│   │   ├── features/          # Routed modules (Dashboard, Kanban, Analytics, AI Matcher)
│   │   └── shared/            # Reusable UI Components (Cards, Buttons, Modals, Badges)
│   └── styles.css             # Tailwind global directives & design tokens
```

## ⚙️ Running Locally

This project requires two terminal windows to run both the Frontend and the Backend simultaneously.

### 1. Start the ML Backend (Terminal 1)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

### 2. Start the Frontend (Terminal 2)
```bash
npm install
npm start
```
Navigate to `http://localhost:4200` to view the application.

## 🧠 ML Concepts Explained
*   **Embeddings**: We map words and sentences to high-dimensional mathematical vectors where similar concepts are grouped closer together.
*   **Cosine Similarity**: By measuring the angle between the Resume Vector and the Job Description Vector, we can quantitatively score how semantically aligned a candidate is for a role, entirely bypassing the limitations of simple exact-keyword matching.
