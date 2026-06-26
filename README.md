# AI Job Application Assistant

A modern, production-ready SaaS platform that helps users optimize their job applications using Google Gemini AI.

## Features

- **AI Resume Parsing**: Upload PDF resumes and automatically extract skills, experience, and education.
- **ATS Match Score**: Compare your resume against any job description with detailed feedback.
- **AI Cover Letter Generator**: Create personalized cover letters in seconds.
- **Interview Preparation**: Generate HR, Technical, and Behavioral questions with sample answers.
- **Application Tracker**: Manage your job hunt with Table and Kanban views.
- **Live Resume Builder**: Create ATS-friendly resumes from scratch and export to PDF.
- **Career Roadmap**: AI-powered skill gap analysis and learning paths.

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, Multer.
- **AI**: Google Gemini Pro (via Generative AI SDK).

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API Key (Get it from [Google AI Studio](https://aistudio.google.com/))

### Installation

1. **Clone the repository** (or extract files).

2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   ```
   - Create a `.env` file in the `backend` folder:
     ```env
     PORT=5000
     MONGODB_URI=your_mongodb_connection_string
     JWT_SECRET=your_secret_key
     GEMINI_API_KEY=your_gemini_api_key
     ```
   - Start the server:
     ```bash
     npm run dev
     ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   ```
   - Create a `.env` file in the `frontend` folder:
     ```env
     VITE_API_URL=http://localhost:5000/api
     ```
   - Start the app:
     ```bash
     npm run dev
     ```

## Deployment

- **Frontend**: Deploy the `frontend` folder to **Vercel**.
- **Backend**: Deploy the `backend` folder to **Render** or **Railway**.
- **Database**: Use **MongoDB Atlas** for a managed cloud database.

## Quality Assurance

- **Dark Mode**: Default sleek dark aesthetic inspired by Linear and Stripe.
- **Responsiveness**: Fully responsive dashboard for mobile and desktop.
- **Animations**: Smooth transitions using Framer Motion.
