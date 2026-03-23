const express = require('express');
const cookieParser = require('cookie-parser');
const csrf = require('csurf');
const path = require('path');

const app = express();
const PORT = 3000;

let user = {
  id: 1,
  email: 'user@example.com'
};

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const csrfProtection = csrf({ cookie: true });

// Демо-вход
app.get('/login-demo', (req, res) => {
  res.cookie('sessionId', 'demo-user-session', {
    httpOnly: true,
    sameSite: 'lax'
  });
  res.redirect('/');
});

app.get('/logout-demo', (req, res) => {
  res.clearCookie('sessionId');
  res.clearCookie('_csrf');
  res.redirect('/');
});

// Главная страница — генерируем CSRF-токен и передаём в шаблон
app.get('/', csrfProtection, (req, res) => {
  const isLoggedIn = req.cookies.sessionId === 'demo-user-session';

  res.render('profile', {
    email: user.email,
    isLoggedIn,
    csrfToken: req.csrfToken()
  });
});

// Защищённый обработчик обновления email
app.post('/update-email', csrfProtection, (req, res) => {
  const isLoggedIn = req.cookies.sessionId === 'demo-user-session';

  if (!isLoggedIn) {
    return res.status(401).send('Сначала выполните вход через /login-demo');
  }

  user.email = req.body.email;
  res.redirect('/');
});

// Обработчик ошибки неверного CSRF-токена
app.use((err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).send('Forbidden: invalid CSRF token');
  }

  next(err);
});

app.listen(PORT, () => {
  console.log(`Защищённый сервер запущен: http://localhost:${PORT}`);
  console.log('Для входа откройте: http://localhost:3000/login-demo');
});