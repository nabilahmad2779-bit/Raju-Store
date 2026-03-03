# Raju Store PC Web Version

This folder contains the configuration for deploying the PC-optimized version of Raju Store to Vercel.

## Features
- **Responsive Desktop Layout**: Sidebar navigation and wide content areas.
- **Bento Grid Dashboard**: Optimized for large screens.
- **Split-Screen POS**: Product selection on the left, cart on the right.
- **Grid Inventory**: Scannable product grid for desktop users.

## Deployment to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project into Vercel.
3. Vercel will automatically detect the `vercel.json` and deploy the app.

**Note**: Since Vercel is serverless, the SQLite database (`raju_store.db`) will be reset on every deployment/restart. For a production environment, it is highly recommended to switch to a hosted database like Supabase (PostgreSQL) or Neon.

## How to use PC Mode
Simply open the app on a desktop browser. The sidebar and desktop layouts will automatically activate.
