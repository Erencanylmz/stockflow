const store = require('../data/jsonStore');

const isNonNegativeNumber = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isNonNegativeInt = (v) => Number.isInteger(v) && v >= 0;

// GET /products?category=&search=&lowStock=true
exports.getAllProducts = (req, res) => {
  let products = store.read('products');
  const { category, search, lowStock } = req.query;

  if (category) {
    products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const s = search.toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s));
  }
  if (lowStock === 'true') {
    products = products.filter((p) => p.stock <= p.minStock);
  }

  res.status(200).json({ success: true, count: products.length, data: products });
};

// GET /products/:id
exports.getProductById = (req, res) => {
  const product = store.read('products').find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
  }
  res.status(200).json({ success: true, data: product });
};

// POST /products  (başlangıç stoğu varsa otomatik "giriş" hareketi oluşur)
exports.createProduct = (req, res) => {
  const { name, sku, category = 'Genel', price, stock = 0, minStock = 0 } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ success: false, message: 'name alanı zorunludur' });
  }
  if (!sku || typeof sku !== 'string' || !sku.trim()) {
    return res.status(400).json({ success: false, message: 'sku alanı zorunludur' });
  }
  if (!isNonNegativeNumber(price)) {
    return res.status(400).json({ success: false, message: 'price 0 veya daha büyük bir sayı olmalıdır' });
  }
  if (!isNonNegativeInt(stock) || !isNonNegativeInt(minStock)) {
    return res.status(400).json({ success: false, message: 'stock ve minStock 0 veya daha büyük tam sayı olmalıdır' });
  }

  const products = store.read('products');
  if (products.some((p) => p.sku.toLowerCase() === sku.trim().toLowerCase())) {
    return res.status(409).json({ success: false, message: 'Bu sku zaten kayıtlı' });
  }

  const now = new Date().toISOString();
  const product = {
    id: store.nextId(products),
    name: name.trim(),
    sku: sku.trim(),
    category,
    price,
    stock,
    minStock,
    createdAt: now,
    updatedAt: now
  };
  products.push(product);
  store.write('products', products);

  if (stock > 0) {
    const movements = store.read('movements');
    movements.push({
      id: store.nextId(movements),
      productId: product.id,
      type: 'in',
      quantity: stock,
      note: 'Başlangıç stoğu',
      createdAt: now
    });
    store.write('movements', movements);
  }

  res.status(201).json({ success: true, message: 'Ürün oluşturuldu', data: product });
};

// PUT /products/:id  (stok buradan değişmez; giriş/çıkış uçlarını kullanın)
exports.updateProduct = (req, res) => {
  const products = store.read('products');
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
  }

  const { name, sku, category, price, minStock } = req.body;

  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    return res.status(400).json({ success: false, message: 'name boş olamaz' });
  }
  if (sku !== undefined) {
    if (typeof sku !== 'string' || !sku.trim()) {
      return res.status(400).json({ success: false, message: 'sku boş olamaz' });
    }
    const duplicate = products.some(
      (p, i) => i !== index && p.sku.toLowerCase() === sku.trim().toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ success: false, message: 'Bu sku başka bir üründe kayıtlı' });
    }
  }
  if (price !== undefined && !isNonNegativeNumber(price)) {
    return res.status(400).json({ success: false, message: 'price 0 veya daha büyük bir sayı olmalıdır' });
  }
  if (minStock !== undefined && !isNonNegativeInt(minStock)) {
    return res.status(400).json({ success: false, message: 'minStock 0 veya daha büyük tam sayı olmalıdır' });
  }

  const current = products[index];
  products[index] = {
    ...current,
    name: name !== undefined ? name.trim() : current.name,
    sku: sku !== undefined ? sku.trim() : current.sku,
    category: category !== undefined ? category : current.category,
    price: price !== undefined ? price : current.price,
    minStock: minStock !== undefined ? minStock : current.minStock,
    updatedAt: new Date().toISOString()
  };
  store.write('products', products);

  res.status(200).json({ success: true, message: 'Ürün güncellendi', data: products[index] });
};

// DELETE /products/:id  (hareket geçmişi korunur)
exports.deleteProduct = (req, res) => {
  const products = store.read('products');
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Ürün bulunamadı' });
  }
  const [deleted] = products.splice(index, 1);
  store.write('products', products);

  res.status(200).json({ success: true, message: 'Ürün silindi', data: deleted });
};
