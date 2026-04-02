# discordjs-nextgen-db

[English Documentation (İngilizce Dökümantasyon)](../README.md)

[discordjs-nextgen](https://github.com/burakbehlull/discordjs-nextgen) için esnek, model tabanlı ve veritabanı bağımsız bir soyutlama katmanıdır. Mongoose benzeri bir geliştirici deneyimi sunar.

## 🚀 Özellikler

- **Adaptör Tabanlı**: Bellek içi (Memory), SQLite ve daha fazlasını destekler.
- **Model Odaklı**: Modelleri bir kez tanımlayın, her yerde kullanın.
- **Otomatik Yükleme**: Model tanımlarını bir klasörden (ve alt klasörlerden) otomatik olarak yükler.
- **Framework Entegrasyonu**: `app.db` ve `ctx.db` üzerinden sorunsuz erişim sağlar.
- **Tip Güvenliği**: TypeScript modül genişletmesi ile tam destek.

## 📦 Kurulum

```bash
npm install discordjs-nextgen-db
```

SQLite desteği için:
```bash
npm install better-sqlite3
```

## 🛠️ Kurulum

### 1. Plugin'i Kaydedin

Çeşitli adaptörler arasından seçim yapabilirsiniz. Modelleri otomatik yüklemek için `folder` seçeneğini kullanın.

#### SQLite (Küçük/Orta Ölçekli Botlar için Önerilir)
```bash
npm install better-sqlite3
```
```typescript
import { DatabasePlugin, SQLiteAdapter } from 'discordjs-nextgen-db';

app.use(new DatabasePlugin({
  folder: './models', // Modelleri bu klasörden otomatik yükle
  adapter: new SQLiteAdapter({ path: './database.sqlite' })
}));
```

#### MySQL (Büyük/Ölçeklenebilir Botlar için Önerilir)
```bash
npm install mysql2
```
```typescript
import { DatabasePlugin, MySQLAdapter } from 'discordjs-nextgen-db';

app.use(new DatabasePlugin({
  folder: './models',
  adapter: new MySQLAdapter({
    host: 'localhost',
    user: 'root',
    password: 'sifre',
    database: 'nextgen'
  })
}));
```

#### MongoDB / Mongoose (NoSQL sevenler için Önerilir)
```bash
npm install mongoose
```
```typescript
import { DatabasePlugin, MongooseAdapter } from 'discordjs-nextgen-db';

app.use(new DatabasePlugin({
  folder: './models',
  adapter: new MongooseAdapter({
    uri: 'mongodb://localhost:27017/nextgen'
  })
}));
```

### 2. Modellerinizi Tanımlayın

`models/` klasörünüzde bir dosya oluşturun (örn. `models/user.ts`):

```typescript
export default (db) => {
  db.define('user');
};
```

## 💡 Kullanım

Komutlarda veya olaylarda modellerinize `ctx.db.<modelIsmi>` üzerinden erişin.

### CRUD İşlemleri

```typescript
// Oluştur veya Ayarla
await ctx.db.user.create('123', { username: 'Burak', coins: 100 });

// Veri Getir
const user = await ctx.db.user.get('123');

// Güncelle
await ctx.db.user.update('123', { coins: user.coins + 50 });

// Sil
await ctx.db.user.delete('123');

// Tümünü Getir
const tumKullanicilar = await ctx.db.user.all();
```

## 📄 Lisans

Apache-2.0
