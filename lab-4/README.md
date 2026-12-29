# Lab 4 — Your First API Endpoint

Express server with exactly one API route, `GET /api/products`, returning a hardcoded array of 6 products as JSON with status `200`. `public/index.html` fetches it and renders the list.

## Run

```
npm install
npm start
```

- Page: http://localhost:3000
- Raw JSON: http://localhost:3000/api/products

Open the page through the server (not by double-clicking `index.html`), otherwise `fetch` has no server to call.
