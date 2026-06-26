# Deployment Guide for CareerOS

Deploying your full-stack application involves moving your codebase into a production environment. 

Since your platform uses heavy AI processing (analyzing resumes, writing cover letters), we strongly recommend a **split deployment strategy**:
1. **Frontend (React/Vite)** → Deploy on **Vercel** (Best for React, lightning-fast edge network).
2. **Backend (Node.js)** → Deploy on **Render** (or Railway). Vercel is meant for short-lived "serverless" functions, and their free tier has a strict **10-second timeout limit**. If an AI prompt takes 11 seconds to generate a cover letter, Vercel will forcefully crash the request. Render provides a continuous running server that will not time out your AI features.
3. **Database** → **MongoDB Atlas** (Free cloud database).

---

## Step 1: Set up MongoDB Atlas (Cloud Database)

Right now, your app uses a local "in-memory" database for testing. For production, you need a cloud database.
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2. Create a new free cluster (M0 sandbox).
3. Under **Database Access**, create a new database user with a password.
4. Under **Network Access**, click "Add IP Address" and select "Allow Access from Anywhere" (`0.0.0.0/0`).
5. Go to Databases, click **Connect**, choose "Drivers", and copy your connection string URL. 
   *(It will look like `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/careeros?retryWrites=true&w=majority`)*

---

## Step 2: Deploy the Backend to Render

1. Create a free account at [Render.com](https://render.com).
2. Ensure your entire project (`frontend` and `backend` folders) is pushed to a GitHub repository.
3. On Render, click **New +** and select **Web Service**.
4. Connect it to your GitHub repository.
5. In the Render configuration, set the following:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Scroll down to **Environment Variables** and add your secrets:
   - `MONGODB_URI` = *(The URL you got from MongoDB Atlas in Step 1)* 
   - `JWT_SECRET` = *(Any long secure random string)*
   - `GEMINI_API_KEY` = *(Your Google Gemini API Key)*
   - `GITHUB_CLIENT_ID` = *(Your live GitHub OAuth App ID)*
   - `GITHUB_CLIENT_SECRET` = *(Your live GitHub OAuth App Secret)*
7. Click **Create Web Service**. Once deployed, Render will give you a live URL (e.g., `https://careeros-backend.onrender.com`).

---

## Step 3: Deploy the Frontend to Vercel

1. Log in to [Vercel](https://vercel.com/) with GitHub.
2. Click **Add New...** → **Project**.
3. Import your GitHub repository.
4. Click **Edit** next to **Root Directory** and select the `frontend` folder.
5. Vercel will automatically detect that you are using Vite.
6. Open the **Environment Variables** dropdown and add:
   - `VITE_API_URL` = `https://careeros-backend.onrender.com/api` *(Replace this with your actual Render URL from Step 2!)*
   - `VITE_GITHUB_CLIENT_ID` = *(Your GitHub client ID)*
7. Click **Deploy**. Vercel will build your React app and provide you with a live URL!

---

> [!WARNING]
> **Important Final Step: Update GitHub OAuth Settings!**
> Once your app is live, you must go to your GitHub Developer Settings and update your OAuth App.
> - Change the **Homepage URL** to your new Vercel frontend URL.
> - Change the **Authorization callback URL** to `https://<YOUR-VERCEL-URL>/auth/github/callback`.
> If you skip this, GitHub sign-in will not work in production!
