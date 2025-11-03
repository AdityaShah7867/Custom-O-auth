# OAuth Backend Example (minimal)

This is a minimal Node.js + Express example using ES module format.
It includes a controller and a route mounted at `/api/example`.

Quick start (Windows PowerShell):

1. Install dependencies

   npm install

2. Start the server

   npm start

3. Test the example GET endpoint

   # PowerShell
   Invoke-RestMethod -Uri "http://localhost:3000/api/example"

   # or using curl (if available)
   curl http://localhost:3000/api/example

POST example

   Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/example" -Body (ConvertTo-Json @{hello='world'}) -ContentType 'application/json'

Files of interest

- `package.json` — project manifest (ES modules via "type": "module")
- `src/index.js` — app entry and server
- `src/routes/exampleRoute.js` — route definitions
- `src/controllers/exampleController.js` — controller functions

