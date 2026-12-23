# User Authentication System
React, Express, MongoDB, bcryptjs and JWT.

## Local setup
1. Create MongoDB Atlas database user and allow your IP in Network Access.
2. Copy backend/.env.example to backend/.env; fill in MONGO_URI and a long random JWT_SECRET.
3. In backend: npm install; npm start
4. In frontend: npm install; npm run dev
5. Open the Vite URL. Vite proxies /api to port 5000.

## Render deployment (single web service)
Connect this repository. Root directory: leave blank. Build command: npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend
Start command: npm start --prefix backend
Set MONGO_URI and JWT_SECRET in environment variables. Allow Render access in Atlas Network Access (0.0.0.0/0 if needed, with strong database credentials). Render provides PORT.
The Express server serves the built React app and API on the same origin.

## API
POST /api/auth/register: name, email, password
POST /api/auth/login: email, password; returns token
GET /api/auth/me: Authorization: Bearer <token>
GET /api/health

Passwords are hashed with bcryptjs; JWTs expire in one hour. Logout clears the browser token. Protected endpoint verifies JWT and returns only the authenticated user's profile. This is a learning project; production deployments should add rate limiting, secure cookie-based sessions and other hardening.
