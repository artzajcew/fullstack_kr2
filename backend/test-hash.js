const bcrypt = require('bcrypt');

async function testPassword() {
  const password = '1234';
  const hash = await bcrypt.hash(password, 10);
  console.log('New hash for "1234":', hash);
  
  // Проверяем старый хеш из вашего кода
  const oldHash = '$2b$10$N9qo8uLOickgx2ZMRZoMye5JSmLN6C0Z4MqI3pDp.6eJKQz6FvLKe';
  const isValid = await bcrypt.compare(password, oldHash);
  console.log('Old hash is valid:', isValid);
}

testPassword();
