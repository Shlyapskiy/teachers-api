import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { dbPromise, initDB } from './database.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Ініціалізація бази даних
await initDB();

// 🔹 Головна сторінка
app.get('/', (req, res) => {
  res.send('👋 API викладачів працює! Використовуйте /teachers');
});

// 🔹 Отримати всіх викладачів
app.get('/teachers', async (req, res) => {
  const db = await dbPromise;
  const teachers = await db.all('SELECT * FROM teachers');
  res.json(teachers);
});

// 🔹 Отримати викладача за id
app.get('/teachers/:id', async (req, res) => {
  const db = await dbPromise;
  const teacher = await db.get('SELECT * FROM teachers WHERE id = ?', [req.params.id]);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
  res.json(teacher);
});

// 🔹 Додати викладача
app.post('/teachers', async (req, res) => {
  const { surname, subject, experience, category } = req.body;
  if (!surname || !subject || experience == null || !category) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  const db = await dbPromise;
  const result = await db.run(
    'INSERT INTO teachers (surname, subject, experience, category) VALUES (?, ?, ?, ?)',
    [surname, subject, experience, category]
  );
  const newTeacher = await db.get('SELECT * FROM teachers WHERE id = ?', [result.lastID]);
  res.status(201).json(newTeacher);
});

// 🔹 Оновити дані викладача
app.put('/teachers/:id', async (req, res) => {
  const { surname, subject, experience, category } = req.body;
  const db = await dbPromise;
  const teacher = await db.get('SELECT * FROM teachers WHERE id = ?', [req.params.id]);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

  await db.run(
    `UPDATE teachers SET 
       surname = ?, 
       subject = ?, 
       experience = ?, 
       category = ?
     WHERE id = ?`,
    [
      surname || teacher.surname,
      subject || teacher.subject,
      experience != null ? experience : teacher.experience,
      category || teacher.category,
      req.params.id
    ]
  );
  const updatedTeacher = await db.get('SELECT * FROM teachers WHERE id = ?', [req.params.id]);
  res.json(updatedTeacher);
});

// 🔹 Видалити викладача
app.delete('/teachers/:id', async (req, res) => {
  const db = await dbPromise;
  const teacher = await db.get('SELECT * FROM teachers WHERE id = ?', [req.params.id]);
  if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

  await db.run('DELETE FROM teachers WHERE id = ?', [req.params.id]);
  res.json({ message: 'Teacher deleted successfully' });
});

// 🔹 Запуск сервера
app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
});
