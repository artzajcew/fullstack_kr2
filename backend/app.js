const express = require("express");
const { nanoid } = require("nanoid");
const bcrypt = require("bcrypt");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const jwt = require("jsonwebtoken");
const cors = require('cors');

const app = express();
const port = 3000;
const ACCESS_SECRET = "access_secret";
const REFRESH_SECRET = "refresh_secret";
const ACCESS_EXPIRES_IN = "15m";
const REFRESH_EXPIRES_IN = "7d";

const refreshTokens = new Set();

// ========== Swagger настройки ==========
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API для магазина",
      version: "1.0.0",
      description: "API для управления товарами и пользователями",
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: "Локальный сервер",
      },
    ],
  },
  apis: [__filename],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use(cors("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec)));

// ========== Данные ==========
let users = [
  {
    id: nanoid(6),
    email: "ivan.petrov@example.com",
    first_name: "Иван",
    last_name: "Петров",
    password: "$2b$10$Afi1vjrR7uoRe0bslFzXh.aOklbZ5j43XqzJKTx4ccPFSLBPjZLUW",
    role: "admin",
  },
  {
    id: nanoid(6),
    email: "maria.sidorova@example.com",
    first_name: "Мария",
    last_name: "Сидорова",
    password: "$2b$10$ui2HNGiYSHQ3d9OMfb.wj.xgJmNfQ3nIYwx.Qy58im/gMoVNTKvWe",
    role: "user",
  },
  {
    id: nanoid(6),
    email: "alex.smirnov@example.com",
    first_name: "Алексей",
    last_name: "Смирнов",
    password: "$2b$10$esL0NV7cVb3T4G2e5V6WEuOaE/GE6508N7Glx/IPNFqQL.jVHX1nO",
      role: "user",
  },
  {
    id: nanoid(6),
    email: "elena.kozlov@example.com",
    first_name: "Елена",
    last_name: "Козлова",
    password: "$2b$10$zpk7XPBi9svy8hXrvZb/UuxaPSC.0Vu3MocnvARpudQkwYP5viRJq",
    role: "user",
  },
  {
    id: nanoid(6),
    email: "dmitry.volkov@example.com",
    first_name: "Дмитрий",
    last_name: "Волков",
    password: "$2b$10$KGGHr4hGnGeqCq/bQhBnrOonP1bGZl/EQ3DjVvt6k8ULKxr6wa8ke",
    role: "user",
  },
  {
    id: nanoid(6),
    email: "ivan.adminov@admin.com",
    first_name: "Иван",
    last_name: "Админов",
    password: "$2b$10$N9qo8uLOickgx2ZMRZoMye5JSmLN6C0Z4MqI3pDp.6eJKQz6FvLKe",
    role: "admin",
  },
];

let products = [
  {
    id: nanoid(6),
    title: "Ноутбук Lenovo IdeaPad",
    category: "Электроника",
    description: "15.6 дюймов, Intel Core i5, 8GB RAM, 512GB SSD",
    price: 45000,
  },
  {
    id: nanoid(6),
    title: "Смартфон Samsung Galaxy",
    category: "Электроника",
    description: "6.5 дюймов, 128GB память, тройная камера",
    price: 35000,
  },
  {
    id: nanoid(6),
    title: "Книга 'JavaScript для начинающих'",
    category: "Книги",
    description: "Основы программирования на JavaScript",
    price: 1200,
  },
  {
    id: nanoid(6),
    title: "Наушники JBL Tune",
    category: "Аксессуары",
    description: "Беспроводные, шумоподавление",
    price: 4500,
  },
  {
    id: nanoid(6),
    title: "Кофеварка De'Longhi",
    category: "Техника для дома",
    description: "Автоматическая, капсульная",
    price: 8900,
  },
];

// ========== Функции ==========
async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

function findUser(email) {
  const user = users.find((u) => u.email === email);
  if (!user) return null;
  return user;
}

function findProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return null;
  return product;
}

function generateAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
    },
    ACCESS_SECRET,
    {
      expiresIn: ACCESS_EXPIRES_IN,
    }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
    },
    REFRESH_SECRET,
    {
      expiresIn: REFRESH_EXPIRES_IN,
    }
  );
}

// ========== Middleware ==========
app.use(express.json());

app.use((req, res, next) => {
  res.on("finish", () => {
    console.log(
      `[${new Date().toISOString()}] [${req.method}] ${res.statusCode} ${req.path}`,
    );
    if (
      req.method === "POST" ||
      req.method === "PUT" ||
      req.method === "PATCH"
    ) {
      console.log("Body:", req.body);
    }
  });
  next();
});

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";

  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      error: "Проблемы с заголовком(его нет или он неверный)",
    });
  }

  try {
    // ИСПРАВЛЕНО: ACCESS_SECRET вместо JWT_SECRET
    const payload = jwt.verify(token, ACCESS_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({
      error: "Неверный или недействительный токен",
    });
  }
}

function roleMiddleware(allowedRoles) {
  return (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
  error: "Forbidden",
  });
  }
  next();
  };
}

// ========== МАРШРУТЫ ==========

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация нового пользователя
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - first_name
 *               - last_name
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: ivan@mail.com
 *               first_name:
 *                 type: string
 *                 example: Иван
 *               last_name:
 *                 type: string
 *                 example: Петров
 *               password:
 *                 type: string
 *                 example: qwerty123
 *     responses:
 *       201:
 *         description: Пользователь создан
 *       400:
 *         description: Заполнены не все поля
 */
app.post("/api/auth/register", async (req, res) => {
  const { email, first_name, last_name, password } = req.body;
  if (!email || !first_name || !last_name || !password) {
    return res.status(400).json({ error: "заполнены не все поля" });
  }

  const newUser = {
    id: nanoid(6),
    email: email,
    first_name: first_name,
    last_name: last_name,
    password: await hashPassword(password),
    role: "user",
  };

  users.push(newUser);
  res.status(201).json(newUser);
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход в систему
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: ivan@mail.com
 *               password:
 *                 type: string
 *                 example: qwerty123
 *     responses:
 *       200:
 *         description: Успешный вход
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       400:
 *         description: Отсутствуют обязательные поля
 *       401:
 *         description: Неверный пароль
 *       404:
 *         description: Пользователь не найден
 */
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "отсутствуют обязательные поля" });
  }

  const user = findUser(email);

  if (!user) {
    return res.status(404).json({ error: "user not found" });
  }

  const isAuthenticated = await verifyPassword(password, user.password);
  if (!isAuthenticated) {
    return res.status(401).json({ error: "not authenthicated" });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  refreshTokens.add(refreshToken);
  res.json({
    accessToken,
    refreshToken,
  });
});

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Обновление токенов доступа
 *     description: Получает refresh-токен и выдаёт новую пару access + refresh токенов
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Токены успешно обновлены
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                 refreshToken:
 *                   type: string
 *       400:
 *         description: refreshToken не передан в теле запроса
 *       401:
 *         description: Неверный или истёкший refresh-токен, либо пользователь не найден
 */
app.post("/api/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      error: "refreshToken is required",
    });
  }

  // ИСПРАВЛЕНО: refreshTokens.has вместо refreshToken.has
  if (!refreshTokens.has(refreshToken)) {
    return res.status(401).json({
      error: "Invalid refresh token",
    });
  }

  try {
    const payload = jwt.verify(refreshToken, REFRESH_SECRET);

    const user = users.find((u) => u.id === payload.sub);
    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    refreshTokens.delete(refreshToken);

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    refreshTokens.add(newRefreshToken);

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (err) {
    return res.status(401).json({
      error: "Invalid or expired refresh token",
    });
  }
});

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Создать новый товар
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - category
 *               - description
 *               - price
 *             properties:
 *               title:
 *                 type: string
 *                 example: Новый товар
 *               category:
 *                 type: string
 *                 example: Электроника
 *               description:
 *                 type: string
 *                 example: Описание товара
 *               price:
 *                 type: number
 *                 example: 9999
 *     responses:
 *       201:
 *         description: Товар создан
 *       400:
 *         description: Заполнены не все поля
 */
app.post("/api/products", authMiddleware, roleMiddleware(["admin","seller"]), async (req, res) => {
  const { title, category, description, price } = req.body;

  if (!title || !category || !description || price === undefined) {
    return res.status(400).json({ error: "заполнены не все поля" });
  }

  const newProduct = {
    id: nanoid(6),
    title: title,
    category: category,
    description: description,
    price: Number(price),
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Получить все товары
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Список товаров
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   title:
 *                     type: string
 *                   category:
 *                     type: string
 *                   description:
 *                     type: string
 *                   price:
 *                     type: number
 */
app.get("/api/products", authMiddleware, roleMiddleware(["admin","seller","user"]), (req, res) => {
  res.status(200).json(products);
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Получить товар по ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID товара
 *     responses:
 *       200:
 *         description: Товар найден
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 */
app.get("/api/products/:id", authMiddleware, roleMiddleware(["admin","seller","user"]), (req, res) => {
  const product = findProduct(req.params.id);

  if (!product) return res.status(404).json({ error: "нет товара c таким id" });

  res.json(product);
});

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Полностью обновить товар
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID товара
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - category
 *               - description
 *               - price
 *             properties:
 *               title:
 *                 type: string
 *                 example: Обновлённый товар
 *               category:
 *                 type: string
 *                 example: Новая категория
 *               description:
 *                 type: string
 *                 example: Новое описание
 *               price:
 *                 type: number
 *                 example: 19999
 *     responses:
 *       200:
 *         description: Товар обновлён
 *       400:
 *         description: Заполнены не все поля
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 */
app.put("/api/products/:id", authMiddleware, roleMiddleware(["admin","seller"]), (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: "нет товара c таким id" });

  const { title, category, description, price } = req.body;

  if (!title || !category || !description || price === undefined) {
    return res.status(400).json({ error: "заполнены не все поля" });
  }

  product.title = title.trim();
  product.category = category.trim();
  product.description = description.trim();
  product.price = Number(price);

  res.json(product);
});

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Удалить товар
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID товара
 *     responses:
 *       204:
 *         description: Товар удалён (нет тела ответа)
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 */
app.delete("/api/products/:id", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  const index = products.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Товар не найден" });
  }

  products.splice(index, 1);
  res.status(204).send();
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Получить информацию о текущем пользователе
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Данные пользователя
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 email:
 *                   type: string
 *                 first_name:
 *                   type: string
 *                 last_name:
 *                   type: string
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Пользователь не найден
 */
app.get("/api/auth/me", authMiddleware, roleMiddleware(["admin","seller","user"]), (req, res) => {
  const userId = req.user.sub;
  const user = users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({
      error: "User not found",
    });
  }
  res.json({
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
  });
});

app.get("/api/users", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  res.status(200).json(users);
});

app.get("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  const user = users.find((u) => u.id === req.params.id);

  if (!user) return res.status(404).json({ error: "нет пользователя c таким id" });

  res.json(user);
});

app.put("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "нет пользователя c таким id" });

  const { email, first_name, last_name, role } = req.body;

  if (!email || !first_name || !last_name ||!role) {
    return res.status(400).json({ error: "заполнены не все поля" });
  }

  user.email = email.trim();
  user.first_name = first_name.trim();
  user.last_name = last_name.trim();
  user.role = role.trim();

  res.json(user);
});

app.delete("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  const index = users.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Пользователь не найден" });
  }

  users.splice(index, 1);
  res.status(204).send();
});

// ========== Запуск сервера ==========
app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
  console.log(`Swagger UI доступен по адресу http://localhost:${port}/api-docs`);
});