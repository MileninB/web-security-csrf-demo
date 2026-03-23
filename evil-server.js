const express = require('express');
const path = require('path');

const evilApp = express();
const EVIL_PORT = 5500;

evilApp.use(express.static(path.join(__dirname, 'evil')));

evilApp.listen(EVIL_PORT, () => {
  console.log(`Вредоносный сервер запущен: http://localhost:${EVIL_PORT}`);
});