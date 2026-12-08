const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.static(path.join(__dirname), {
  setHeaders(res) {
    res.setHeader('Cache-Control', 'no-store');
  }
}));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Cyber-Vet listening on http://0.0.0.0:${PORT}`);
});
