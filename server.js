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

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const { data, error } = await supabase
    .from('subscribers')
    .insert([{ email: email.trim().toLowerCase() }]);

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'This email is already registered.' });
    }
    return res.status(500).json({ error: error.message });
  }

  res.status(201).json({ message: 'Email saved successfully!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
