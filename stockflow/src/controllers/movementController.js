const store = require('../data/jsonStore');

// Stok giriş/çıkış işleminin ortak mantığı
function applyMovement(type) {
  return (req, res) => {
    const { quantity, note = '' } = req.body;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'quantity pozitif bir tam sayı olmalıdır' });
    }

    const products = store.read('products');
    const index = products.findIndex((p) => p.id === Number(req.params.id));
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
    }

    const product = products[index];
    if (type === 'out' && product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Yetersiz stok. Mevcut: ${product.stock}, istenen: ${quantity}`
      });
    }

    const now = new Date().toISOString();
    product.stock += type === 'in' ? quantity : -quantity;
    product.updatedAt = now;
    store.write('products', products);

    const movements = store.read('movements');
    const movement = {
      id: store.nextId(movements),
      productId: product.id,
      type,
      quantity,
      note,
      createdAt: now
    };
    movements.push(movement);
    store.write('movements', movements);

    const warning = product.stock <= product.minStock ? 'Dikkat: stok minimum seviyenin altında/eşit' : undefined;

    res.status(201).json({
      success: true,
      message: type === 'in' ? 'Stok girişi yapıldı' : 'Stok çıkışı yapıldı',
      warning,
      data: { product, movement }
    });
  };
}

exports.stockIn = applyMovement('in');
exports.stockOut = applyMovement('out');

// GET /movements?productId=&type=in|out
exports.getAllMovements = (req, res) => {
  let movements = store.read('movements');
  const { productId, type } = req.query;

  if (productId) movements = movements.filter((m) => m.productId === Number(productId));
  if (type) movements = movements.filter((m) => m.type === type);

  res.status(200).json({ success: true, count: movements.length, data: movements });
};

// GET /products/:id/movements
exports.getProductMovements = (req, res) => {
  const id = Number(req.params.id);
  const product = store.read('products').find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
  }
  const movements = store.read('movements').filter((m) => m.productId === id);
  res.status(200).json({ success: true, count: movements.length, data: movements });
};
