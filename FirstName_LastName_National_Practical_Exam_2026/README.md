SRMS - Sales Records Management System

This folder contains a complete SRMS implementation (backend + frontend) for the practical exam.

Setup:

1. Ensure MySQL is installed and running locally on port 3306.

2. Backend:

```
cd backend
npm install
npm run init-db
npm run create-admin
npm start
```

3. Frontend:

```
cd frontend
npm install
npm run dev
```

4. Open the frontend at http://localhost:5173/

Important:
- Backend listens on port 5000.
- Frontend is configured to call http://localhost:5000.

Replace the exam folder name with your real name before submission.
