# AI-Assistant (Telegram-бот на Node.js)

Telegram-бот: принимает сообщения и обрабатывает их через OpenAI Assistants API.

## Требования

- Node.js 18+
- Ключ OpenAI, ID ассистента, токен бота Telegram

## Запуск

### 1. Установить зависимости

```bash
npm install
```

### 2. Настроить переменные окружения

Скопировать пример и подставить свои значения:

```bash
cp .env.example .env
```

В `.env` указать:

| Переменная | Описание |
|------------|----------|
| `OPENAI_API_KEY` | Ключ из [OpenAI API Keys](https://platform.openai.com/api-keys) |
| `ASSISTANT_ID` | ID ассистента из [OpenAI Assistants](https://platform.openai.com/assistants) (вид `asst_...`) |
| `TELEGRAM_TOKEN` | Токен бота от [@BotFather](https://t.me/BotFather) |

### 3. Запустить бота

```bash
npm start
```

В консоли появится `✅ Бот запущен!` — после этого бот отвечает в Telegram на `/start` и на текстовые сообщения.

## Поведение

- **`/start`** — приветствие.
- **Текстовое сообщение** — уходит в OpenAI Assistant; у каждого пользователя свой поток (thread). В чат приходит ответ или сообщение об ошибке.

## Устранение неполадок

- **«Не заданы OPENAI_API_KEY, ASSISTANT_ID или TELEGRAM_TOKEN»** — в корне проекта должен быть файл `.env` с тремя переменными.
- **Ошибки OpenAI** — проверить баланс, доступ к Assistants API и корректность ключа и `ASSISTANT_ID`.
- **Бот не отвечает** — проверить `TELEGRAM_TOKEN` и доступ в интернет.
