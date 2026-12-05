# Kindred

A warm, photo-forward social app where friends share their annual goals and bucket lists, discover overlaps, reconnect to do activities together, and celebrate milestones with private or shared reflections.

## Features
- **Annual 2026 Board + Someday Bucket List + 2026 Wrapped**
- **Friend Stories Ring & Clickable Friend Profiles**
- **Two-Layer Privacy**: Separate audiences for goals and personal reflections/photos (`Public`, `All Friends`, `Close Friends`, `Custom`, `Only Me`)
- **Reconnection Triggers**: Overlap Radar, `"I'm in!"` nudges → goal-anchored chat, Monthly Pulse digest, and comments/reactions
- **Co-Completed Shared Memories** with friend approval
- **Goal Guides & Starter Plans** with prep checklists and interactive step tracking

## Run Locally
```bash
npm install
npm run dev
```
Open http://localhost:3001.

## Deploy to Google Cloud Run (from GitHub)
1. Push this folder to a GitHub repository.
2. In **Google Cloud Console → Cloud Run → Create Service**, select **Continuously deploy from a repository**.
3. Connect your GitHub repo, choose **Dockerfile** (`/Dockerfile`), allow unauthenticated invocations, and keep **Minimum instances = 0** for scale-to-zero.
