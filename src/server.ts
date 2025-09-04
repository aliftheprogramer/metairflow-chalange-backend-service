// src/server.ts

import http from 'http';
import app from './app'; // Impor aplikasi Express dari app.ts

const PORT = process.env.PORT ;
const server = http.createServer(app);

// Jalankan server pada port yang telah ditentukan
server.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log('Press CTRL + C to stop the server');
});