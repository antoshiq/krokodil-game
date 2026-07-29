# 🐊 Крокодил — браузерная мультиплеерная игра

Один рисует на холсте, остальные угадывают слово в реальном времени. Работает через WebSocket (Socket.io).

---

## Быстрый старт (локально)

```bash
cd krokodil-game
npm install
npm start
```

Откройте `http://localhost:3000` в браузере. Для теста — две вкладки с разными именами.

---

## Установка на сервер (Ubuntu 20.04+)

### 1. Подготовка сервера

```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Установка Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

Проверьте: `node -v` (должно быть v18.x).

### 3. Копирование проекта

```bash
# Через git
sudo apt install git -y
git clone <ваш-репозиторий> /opt/krokodil
cd /opt/krokodil

# Или через scp
scp -r ./krokodil-game user@server:/opt/krokodil
```

### 4. Установка зависимостей

```bash
cd /opt/krokodil
npm install
```

### 5. Настройка порта (опционально)

По умолчанию порт **3000**. Чтобы сменить, создайте `.env`:

```bash
echo "PORT=8080" > .env
```

---

## Запуск в продакшене (PM2)

### Установка PM2

```bash
sudo npm install -g pm2
```

### Запуск приложения

```bash
pm2 start server.js --name krokodil
```

### Автозапуск при перезагрузке сервера

```bash
pm2 startup systemd
pm2 save
```

### Остальные команды PM2

```bash
pm2 status              # статус
pm2 logs krokodil       # логи
pm2 restart krokodil    # перезапуск
pm2 stop krokodil       # остановка
```

---

## Настройка обратного прокси (Nginx)

Это нужно, чтобы игра была доступна на 80-м порту (без указания порта в URL) и для поддержки WebSocket.

### 1. Установка Nginx

```bash
sudo apt install nginx -y
```

### 2. Создание конфигурации

```bash
sudo nano /etc/nginx/sites-available/krokodil
```

Вставьте (замените `your-domain.ru` на ваш домен или IP):

```nginx
server {
    listen 80;
    server_name your-domain.ru;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. Активация сайта

```bash
sudo ln -s /etc/nginx/sites-available/krokodil /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 4. HTTPS (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.ru
```

---

## Настройка фаервола (UFW)

```bash
sudo ufw allow 22/tcp           # SSH
sudo ufw allow 80/tcp           # HTTP
sudo ufw allow 443/tcp          # HTTPS
sudo ufw allow 3000/tcp         # если без Nginx
sudo ufw enable
```

---

## Проверка

- Откройте `http://ваш-сервер-ip:3000` (или `https://your-domain.ru`)
- Создайте игру, скопируйте код
- Откройте второе устройство, введите код и подключитесь
- Нажмите «Начать игру» и играйте

---

## Как играть

1. **Вход**: укажите имя и создайте игру или подключитесь по коду
2. **Лобби**: хост видит код комнаты и список игроков, нажимает «Начать игру» (нужно минимум 2 игрока)
3. **Выбор слова**: рисующему показывается случайное слово — можно принять, запросить новое или ввести своё
4. **Раунд**: рисующий рисует на холсте, остальные вводят варианты в поле угадывания
5. **Очки**: угадавший получает очко, через 2 секунды начинается новый раунд
6. **Таймаут**: на раунд даётся 60 секунд; если никто не угадал — слово показывается всем
7. **Завершение**: хост нажимает «Закончить игру» — показывается финальная таблица

---

## Структура проекта

```
krokodil-game/
├── server.js              # сервер (Express + Socket.io)
├── package.json
├── public/
│   ├── index.html         # страница входа
│   ├── game.html          # лобби + игровой экран
│   ├── style.css          # стили
│   └── client.js          # клиентская логика
└── README.md              # этот файл
```

- Данные хранятся в памяти (перезапуск сервера сбрасывает комнаты)
- Словарь — 300+ русских слов встроены в `server.js`
- Canvas рисует через события (drawStart/drawMove/drawEnd), без передачи изображений
- Поддержка мобильных устройств (touch-события)
"# krokodil-game" 
