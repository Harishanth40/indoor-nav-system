import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import apiRouter from './routes/api';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve frontend static build if in production
const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendDist, 'index.html'), (err) => {
    if (err) res.status(404).send('Backend running. Frontend static build not found.');
  });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` Campus Indoor Navigation Backend running on port ${PORT}`);
  console.log(` REST API URL: http://localhost:${PORT}/api`);
  console.log(` Health check: http://localhost:${PORT}/health`);
  console.log(`=======================================================`);
});
