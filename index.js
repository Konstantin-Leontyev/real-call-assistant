/**
 * Telegram-бот с OpenAI Assistant (аналог main_open_ai.py на JS).
 * Переменные: OPENAI_API_KEY, ASSISTANT_ID, TELEGRAM_TOKEN — из .env
 */
import OpenAI from 'openai';
import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';

dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ASSISTANT_ID = process.env.ASSISTANT_ID;
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;

if (!OPENAI_API_KEY || !ASSISTANT_ID || !TELEGRAM_TOKEN) {
  console.error('Не заданы OPENAI_API_KEY, ASSISTANT_ID или TELEGRAM_TOKEN в .env');
  process.exit(1);
}

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

/** Потоки OpenAI: user_id (Telegram) -> thread_id */
const userThreads = {};

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(
    chatId,
    'Здравствуйте! Меня зовут Екатерина, я ваш персональный менеджер. Чем могу помочь?'
  );
});

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userMessage = msg.text;
  const userId = msg.from?.id;

  if (!userMessage || msg.text?.startsWith('/')) return;

  try {
    bot.sendChatAction(chatId, 'typing');

    let threadId = userThreads[userId];
    if (!threadId) {
      const thread = await openai.beta.threads.create();
      threadId = thread.id;
      userThreads[userId] = threadId;
    }

    await openai.beta.threads.messages.create(threadId, {
      role: 'user',
      content: userMessage,
    });

    let run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: ASSISTANT_ID,
    });

    while (run.status === 'queued' || run.status === 'in_progress') {
      bot.sendChatAction(chatId, 'typing');
      await new Promise((r) => setTimeout(r, 500));
      run = await openai.beta.threads.runs.retrieve(run.id, { thread_id: threadId });
    }

    const messages = await openai.beta.threads.messages.list(threadId);
    const lastAssistant = messages.data.find((m) => m.role === 'assistant');
    const textPart = lastAssistant?.content?.find((c) => c.type === 'text');
    const response =
      textPart?.text?.value ?? 'Нет ответа от ассистента.';
    await bot.sendMessage(chatId, response);
  } catch (err) {
    console.error(err);
    await bot.sendMessage(chatId, 'Ошибка при обработке запроса. Попробуйте позже.');
  }
});

console.log('✅ Бот запущен!');
