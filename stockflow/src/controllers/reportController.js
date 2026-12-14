const store = require('../data/jsonStore');

// GET /reports/summary
exports.getSummary = (req, res) => {
  const products = store.read('products');
  const movements = store.read('movements');

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);
  const lowStock = products.filter((p) => p.stock <= p.minStock);

  res.status(200).json({
    success: true,
    data: {
      productCount: products.length,
      totalStock,
      totalValue,
      totalIn: movements.filter((m) => m.type === 'in').reduce((s, m) => s + m.quantity, 0),
      totalOut: movements.filter((m) => m.type === 'out').reduce((s, m) => s + m.quantity, 0),
      lowStockCount: lowStock.length,
      lowStockProducts: lowStock.map((p) => ({ id: p.id, name: p.name, stock: p.stock, minStock: p.minStock }))
    }
  });
};
