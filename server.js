require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors()); // Allows your GitHub Pages frontend to talk to Render
app.use(express.json());

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.post('/api/subscribe', async (req, res) => {
  const { email } = req.body;

  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const { error } = await supabase
    .from('subscribers')
    .insert([{ email: normalizedEmail }]);

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'This email is already registered.' });
    }
    return res.status(500).json({ error: error.message });
  }

  return res.status(201).json({ message: 'Email saved successfully!' });
});

app.get('/api/subscribers', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];

  if (!process.env.ADMIN_SECRET || adminKey !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { data, error } = await supabase
    .from('subscribers')
    .select('id, email, created_at')
    .order('id', { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({ subscribers: data });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
