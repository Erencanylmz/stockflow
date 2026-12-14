# StockFlow – Ürün Stok Takip API

Node.js ve Express.js ile geliştirilmiş; ürünlerin yönetimini, **stok girişi**, **stok çıkışı** ve **sorgulama** işlemlerini sağlayan REST API. Veriler `src/data/` altındaki JSON dosyalarında saklanır.

## Gereksinimler
- Node.js 18 veya üzeri
- npm

## Kurulum ve Çalıştırma
```bash
git clone <repo-adresi>
cd stockflow
npm install
npm start
```
Sunucu `http://localhost:3000` adresinde çalışır. Geliştirme modu: `npm run dev`

> PowerShell'de "running scripts is disabled" hatası alırsanız:
> `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

## Proje Yapısı
```
stockflow/
├── server.js
├── package.json
└── src/
    ├── app.js
    ├── routes/        (productRoutes, movementRoutes, reportRoutes)
    ├── controllers/   (productController, movementController, reportController)
    ├── middleware/    (logger.js)
    └── data/          (jsonStore.js, products.json, movements.json)
```

## Veri Modelleri
**Ürün:** `id`, `name` (zorunlu), `sku` (zorunlu, benzersiz), `category`, `price` (zorunlu), `stock`, `minStock`, `createdAt`, `updatedAt`

**Hareket:** `id`, `productId`, `type` (`in` / `out`), `quantity`, `note`, `createdAt`

## Endpoint'ler
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/products` | Ürünleri listeler |
| GET | `/products/:id` | Ürün detayı |
| POST | `/products` | Ürün ekler (başlangıç stoğu varsa giriş hareketi oluşur) |
| PUT | `/products/:id` | Ürün bilgilerini günceller (stok hariç) |
| DELETE | `/products/:id` | Ürünü siler |
| POST | `/products/:id/stock-in` | Stok girişi yapar |
| POST | `/products/:id/stock-out` | Stok çıkışı yapar (yetersiz stokta 400 döner) |
| GET | `/products/:id/movements` | Ürünün hareket geçmişi |
| GET | `/movements` | Tüm hareketler |
| GET | `/reports/summary` | Genel stok özeti ve kritik stok listesi |

### Sorgu parametreleri
- `GET /products?category=Aksesuar`
- `GET /products?search=mouse` (ad veya sku içinde arar)
- `GET /products?lowStock=true` (stoğu minimum seviyede/altında olanlar)
- `GET /movements?productId=1&type=out`

### Örnek istekler
`POST /products`
```json
{ "name": "USB Kablo", "sku": "USB-001", "category": "Kablo", "price": 80, "stock": 50, "minStock": 10 }
```
`POST /products/1/stock-out`
```json
{ "quantity": 3, "note": "Müşteri siparişi #1042" }
```

## Logger
Her istek `[zaman] METHOD /endpoint` biçiminde konsola ve `logs/requests.log` dosyasına yazılır.

## Postman ile Test
Ürün ekle → listele → detay → güncelle → stok giriş → stok çıkış → hareket sorgula → sil sırasıyla deneyin ve ekran görüntülerini `screenshots/` klasörüne ekleyin.
