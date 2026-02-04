# Solar Warehouse Inventory Tracker

This is a lightweight, static web app for logging warehouse inventory movements (inbound, outbound, and returns) for solar plant materials. The app stores data locally in the browser and supports CSV export.

## Publish on GitHub Pages

1. Create a GitHub repository and push this project to the `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose:
   - **Source:** Deploy from a branch
   - **Branch:** `main`
   - **Folder:** `/ (root)`
4. Click **Save**. GitHub will provide a URL like:
   `https://<your-username>.github.io/<your-repo>/`

Once it is live, open the URL on mobile and use **Add to Home Screen** for app-like access.

## Local preview

You can preview locally with:

```bash
python -m http.server 8000
```

Then visit `http://127.0.0.1:8000/index.html`.
