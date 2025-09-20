// src/server.ts

import http from 'http';
import app from './app';
import 'dotenv/config'; 

const PORT = process.env.PORT || 5274;
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log('Press CTRL + C to stop the server');
});