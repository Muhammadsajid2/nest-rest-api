// Vercel entry point. @vercel/node runs the `vercel-build` script
// (`nest build`) first, so dist/ exists here even though it is gitignored.
// dist/main.js boots Nest and calls app.listen(), which Vercel's Node
// runtime turns into the serverless handler.
require('../dist/main');
