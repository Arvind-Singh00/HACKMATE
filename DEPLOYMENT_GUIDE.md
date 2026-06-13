# Deploy backend (Render) and frontend (Vercel)

This guide shows how to deploy the backend to Render and the frontend to Vercel.

1) Backend → Render
--------------------
- Ensure `render.yaml` exists at repo root (this repo includes one).
- Create a Render account and connect your GitHub repository.
- Add two Render secrets: `MONGO_URI` and `JWT_SECRET` with your production values.
- In the Render dashboard, create a new service by connecting the repository. Render will detect `render.yaml` and create the `hackmate-backend` service.
- Monitor the deploy logs; once deployed, note the backend URL (e.g. `https://hackmate-backend.onrender.com`).

2) Frontend → Vercel
---------------------
- Create a Vercel account and connect your GitHub repository.
- In Vercel, when creating a new project, choose/from Git and select this repository.
- In project settings, set the root build command to:

  npm install && npm run build

- Set the Output Directory to `frontend/dist` (Vite default build directory).
- Add an environment variable `VITE_API_URL` with the value `https://<your-backend-url>/api` (replace with your backend's URL from Render).
- Deploy; Vercel will build and publish the static site.

Notes:
- If you prefer automatic detection, Vercel's wizard will usually detect the frontend; ensure the Build Command and Output Directory are correct.
- After both deployments finish, verify frontend calls the backend by checking network requests in the browser.
