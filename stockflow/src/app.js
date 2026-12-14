const express = require('express');
const logger = require('./middleware/logger');
const productRoutes = require('./routes/productRoutes');
const movementRoutes = require('./routes/movementRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.json({
    message: 'StockFlow API çalışıyor',
    endpoints: ['/products', '/movements', '/reports/summary']
  });
});

app.use('/products', productRoutes);
app.use('/movements', movementRoutes);
app.use('/reports', reportRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint bulunamadı' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Geçersiz JSON gönderildi' });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Sunucu hatası' });
});

module.exports = app;
