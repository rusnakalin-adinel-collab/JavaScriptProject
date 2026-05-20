const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'student-tracker',
  password: 'pubgpubg',
  port: 5432,
});

app.get('/api/test', (req, res) => res.json({ message: "Сервер працює!" }));

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1 AND password = $2',
      [username, password]
    );
    if (result.rows.length > 0) {
      res.json({ success: true, user: result.rows[0] });
    } else {
      res.status(401).json({ success: false, message: 'Невірний логін або пароль' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/dashboard', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM grades ORDER BY student_name ASC');
    res.json({ grades: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const allowedFields = ['math_1', 'math_2', 'math_3', 'math_4', 'math_5', 'phys_1', 'phys_2', 'phys_3', 'phys_4', 'phys_5', 'hist_1', 'hist_2', 'hist_3', 'hist_4', 'hist_5', 'comment'];

app.post('/api/update-data', async (req, res) => {
  const { id, field, value, role, userSubject } = req.body;

  if (!allowedFields.includes(field)) {
    return res.status(400).json({ message: 'Недопустиме поле!' });
  }

  if (role === 'teacher' && !field.startsWith(userSubject)) {
    return res.status(403).json({ message: 'Ви можете редагувати лише свій предмет!' });
  }

  if (role === 'curator' && field !== 'comment') {
    return res.status(403).json({ message: 'Куратор може змінювати лише коментарі!' });
  }

  try {
    await pool.query(`UPDATE grades SET ${field} = $1 WHERE id = $2`, [value, id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/add-student', async (req, res) => {
  const { student_name, role } = req.body;

  if (role !== 'curator') {
    return res.status(403).json({ message: 'Тільки куратор може додавати нових учнів!' });
  }

  if (!student_name || student_name.trim() === '') {
    return res.status(400).json({ message: 'Ім’я учня не може бути порожнім!' });
  }

  try {
    await pool.query('INSERT INTO grades (student_name) VALUES ($1)', [student_name]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log('🚀 Server running on http://localhost:5000'));