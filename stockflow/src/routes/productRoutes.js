const express = require('express');
const products = require('../controllers/productController');
const movements = require('../controllers/movementController');

const router = express.Router();

// Ürün CRUD
router.get('/', products.getAllProducts);
router.get('/:id', products.getProductById);
router.post('/', products.createProduct);
router.put('/:id', products.updateProduct);
router.delete('/:id', products.deleteProduct);

// Stok giriş / çıkış / geçmiş sorgusu
router.post('/:id/stock-in', movements.stockIn);
router.post('/:id/stock-out', movements.stockOut);
router.get('/:id/movements', movements.getProductMovements);

module.exports = router;
