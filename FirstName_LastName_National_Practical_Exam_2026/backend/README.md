SRMS Backend

Setup:

1. Copy `backend/.env.example` to `.env` and edit the values for your MySQL connection.

2. Install dependencies:

```
npm install
```

3. Initialize the SRMS database:

```
npm run init-db
```

4. Create a sample admin user:

```
npm run create-admin
```

5. Run the backend server:

```
npm start
```

Notes:
- The backend listens on port 5000 by default.
- Ensure MySQL is installed and running locally on port 3306.
