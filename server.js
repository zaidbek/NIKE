// server.js
const express = require('express');
const bodyParser = require('body-parser');
const fetch = require('node-fetch');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// helper: отправка сообщения в Telegram
async function telegramSend(text){
  if(!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return console.log('[telegram] token/chat missing, skipping message:', text);
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  try{
    await fetch(url, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:TELEGRAM_CHAT_ID,text,parse_mode:'HTML'})});
  }catch(err){console.error('Telegram send failed', err)}
}

// регистрация
app.post('/api/register', async (req,res)=>{
  const {name,email} = req.body || {};
  if(!email) return res.status(400).send('email required');
  // здесь можно сохранить в базу
  const msg = `<b>Новая регистрация</b>\nИмя: ${name||'-'}\nEmail: ${email}`;
  await telegramSend(msg);
  res.status(200).json({ok:true});
});

// покупка
app.post('/api/purchase', async (req,res)=>{
  const {productId,email,price} = req.body || {};
  if(!productId || !email) return res.status(400).send('bad payload');
  // логика сохранения заказа в БД/файле пропущена — можно добавить
  const msg = `<b>Покупка</b>\nТовар: ${productId}\nЦена: ${price||'-'}\nПокупатель: ${email}`;
  await telegramSend(msg);
  res.status(200).json({ok:true});
});

// жалобы
app.post('/api/complaint', async (req,res)=>{
  const {text} = req.body || {};
  if(!text) return res.status(400).send('empty');
  await telegramSend(`<b>Жалоба</b>\n${text}`);
  res.status(200).json({ok:true});
});

app.listen(PORT, ()=>console.log('Server started on', PORT));
 
