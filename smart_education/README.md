# Smart Education Decision Support System (DSS)

An AI-powered dashboard for educators to monitor student risk levels, analyze academic performance, and log interventions with explainable AI (SHAP).

## 🚀 Quick Start Instructions (Local / No Docker)

By default, this project is configured to use **SQLite** (a local file database), which means you do **not** need Docker or PostgreSQL to run it.

---

### 1. Backend Setup (FastAPI)
The backend handles data ingestion, AI training, and risk predictions.

1. **Navigate to backend**:
   ```bash
   cd backend
   ```
2. **Setup Virtual Environment** (Recommended):
   ```bash
   python -m venv venv
   .\venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Mac/Linux
   ```
3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
4. **Environment Variables**:
   The project uses a `.env` file in the root. The default `DATABASE_URL=sqlite:///./smart_education.db` is already set for local use.

5. **Run the API**:
   ```bash
   uvicorn app.main:app --reload
   ```
   *Access API Docs at: [http://localhost:8000/docs](http://localhost:8000/docs)*

---

### 2. Frontend Setup (React + Vite)
The teacher dashboard provides a high-fidelity interface for monitoring students.

1. **Navigate to frontend**:
   ```bash
   cd frontend
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Run Development Server**:
   ```bash
   npm run dev
   ```
   *Access Dashboard at: [http://localhost:5173](http://localhost:5173)*

---

### 🧪 Data Ingestion & AI Training
To see data in the dashboard, you must first ingest synthetic data and train the model:

1. **Ingest Students**:
   Run the ingestion script from the backend directory:
   ```bash
   cd backend
   path/to/venv/python -m app.services.ingestion
   ```

2. **Train AI Model**:
   Trigger training via the API (with the backend running):
   ```bash
   # Using curl or API docs
   curl -X POST http://localhost:8000/api/v1/system/train
   ```

## 🏗️ Architecture
- **Backend**: FastAPI with SQLAlchemy ORM.
- **AI Engine**: Scikit-Learn (RandomForest) + SHAP for explainability.
- **Frontend**: React with Tailwind CSS, Lucide Icons, and Recharts.
- **Database**: SQLite (local dev) or PostgreSQL (prod).
- **Docker**: (Optional) Use `docker-compose up -d` if you wish to switch to PostgreSQL and Redis.

## 📁 Core Project Structure
- `backend/app/ai/`: Pure ML logic isolated from infrastructure.
- `backend/app/api/`: FastAPI route definitions.
- `backend/app/services/`: Business logic and DB orchestration.
- `frontend/src/pages/`: Teacher and Student dashboard components.
