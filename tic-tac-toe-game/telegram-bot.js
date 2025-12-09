const TelegramBot = require('node-telegram-bot-api');

// ВСТАВЬ СВОЙ ТОКЕН СЮДА:
const token = '8444921944:AAHb3CtsiYLAGWW9yJ3P0YsYrY4bH226MQc';
const bot = new TelegramBot(token, { polling: true });

bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  console.log('👉 950623099:', chatId);
  bot.sendMessage(chatId, `✅ Бот работает!\n\n950623099: ${chatId}`);
});

console.log('🤖 Бот запущен! Напиши ему что-нибудь в Telegram...');
