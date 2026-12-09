const { default: TelegramBot } = require("node-telegram-bot-api");
const dotenv = require("dotenv").config();
const foods = require("./menu");
const emojis = {
  pizza: "🍕",
  burgers: "🍔",
  wraps: "🌯",
  pasta: "🍝",
  sides: "🍟",
  salads: "🥗",
  soups: "🍲",
  drinks: "🥤",
  coffee: "☕",
  desserts: "🍰",
};

const token = process.env.TOKEN;

const bot = new TelegramBot(token, {
  polling: true,
});

console.log("Bot is working");

bot.onText(/\/start/, (message) => {
  const name = message.from.first_name
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const caption = [
    `👋 Hello, <b>${name}</b>!`,
    "",
    "Welcome to <b>Tasty Corner</b> 🍽",
    "Fresh food, fast service, great taste.",
    "",
    "👇 Choose a category to see the menu:",
  ].join("\n");
  bot.sendPhoto(
    message.chat.id,
    "https://plus.unsplash.com/premium_photo-1673108852141-e8c3c22a4a22?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    {
      caption,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🍕 Pizza", callback_data: "pizza" },
            { text: "🍔 Burgers", callback_data: "burgers" },
          ],
          [
            { text: "🌯 Wraps", callback_data: "wraps" },
            { text: "🍝 Pasta", callback_data: "pasta" },
          ],
          [
            { text: "🍟 Sides", callback_data: "sides" },
            { text: "🥗 Salads", callback_data: "salads" },
          ],
          [
            { text: "🍲 Soups", callback_data: "soups" },
            { text: "🥤 Drinks", callback_data: "drinks" },
          ],
          [
            { text: "☕ Coffee", callback_data: "coffee" },
            { text: "🍰 Desserts", callback_data: "desserts" },
          ],
        ],
      },
    },
  );
});

bot.on("callback_query", (query) => {
  const data = query.data;
  if (!query.data.includes("_")) return;
  const [category, id] = data.split("_");
  const food = foods[category]?.find((item) => item.id == id);
  if (!food) return;
  bot.sendMessage(
    query.message.chat.id,
    `${emojis[category]} <b>${food.name}</b>
━━━━━━━━━━━━━━━━

📝 <b>Description:</b> ${food.description}

💰 <b>Price:</b> ${food.price}

━━━━━━━━━━━━━━━━
<i>Thank you for choosing Tasty Corner! ❤️</i>`,
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "🔙 Return",
              callback_data: category,
            },
          ],
        ],
      },
    },
  );
});

bot.on("callback_query", (query) => {
  const category = query.data;

  if (!Array.isArray(foods[category])) return;
  
  const chatId = query.message.chat.id;

  const buttons = [];

  for (let i = 0; i < foods[category].length; i += 2) {
    const row = foods[category].slice(i, i + 2).map((food) => ({
      text: `${emojis[category]} ${food.name}`,
      callback_data: `${category}_${food.id}`,
    }));

    buttons.push(row);
  }

  bot.sendMessage(
    chatId,
    `🍽 <b>${category.toUpperCase()} MENU</b>

📋 Available: ${foods[category].length} dishes

👇 Choose your favorite:`,
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: buttons,
      },
    },
    {
      reply_markup: {
        inline_keyboard: buttons,
      },
    },
  );
});
