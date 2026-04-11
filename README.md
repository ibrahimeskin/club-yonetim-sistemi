# ClubMS Frontend v3.0 — Tam Kapsam

Bartın Üniversitesi Kulüp Yönetim Sistemi
**14/14 use case kapsanıyor** (PDF Bölüm 2.1 Use Case Diyagramı)

## Kurulum

```bash
cd clubms3
npm install
npm run dev
# → http://localhost:5173
```

---

## 4 Demo Kullanıcı

| Rol | E-posta | Şifre | Ekstra Sayfalar |
|-----|---------|-------|-----------------|
| **Kulüp Başkanı** | `ayse.kaya@bartin.edu.tr` | `baskan123` | 📋 Yoklama Al |
| **SKS Yöneticisi** | `mehmet.demir@bartin.edu.tr` | `sks123` | 📊 Raporlar |
| **Süper Admin** | `admin@bartin.edu.tr` | `admin123` | 📊 Raporlar + ⚡ Admin Paneli |
| **Öğrenci** | `emre.yilmaz@bartin.edu.tr` | `ogrenci123` | Standart erişim |

---

## Use Case Karşılama (PDF Bölüm 2.1)

| Use Case | Karşılayan Sayfa | Durum |
|----------|-----------------|-------|
| Kaydol (email doğrulama) | `/register` — RegisterPage | ✅ |
| Giriş Yap | `/login` — LoginPage (4 demo) | ✅ |
| Kulüp Listesini Gör | `/clubs` — ClubsPage | ✅ |
| Kulübe Katıl (PENDING) | Kulüp detay modal | ✅ |
| Etkinliği Gör | `/events` — EventsPage | ✅ |
| Etkinliğe Katıl | EventCard RBAC butonu | ✅ |
| Etkinlik Oluştur | `/events` "Yeni Etkinlik" | ✅ |
| Üyeyi Onayla/Reddet | Kulüp detay → Üyeler | ✅ |
| Yoklama Al (QR/GPS) | `/attendance` — AttendancePage | ✅ |
| Kulüp Raporunu Gör | `/reports` — ReportsPage | ✅ |
| Kulüp Askıya Al | Reports → Kulüp kartları | ✅ |
| Kulüp Oluştur | Clubs "Yeni Kulüp" (Admin) | ✅ |
| Global Rol Ata | `/admin` → Rol Atama sekmesi | ✅ |
| Kullanıcı Askıya Al | `/admin` → Kullanıcı Yönetimi | ✅ |

---

## Sayfa Yapısı

```
/login          → LoginPage (4 demo kullanıcı kartlı)
/register       → RegisterPage (@bartin.edu.tr validasyonu + doğrulama ekranı)
/dashboard      → DashboardPage (istatistikler + etkinlik grid)
/events         → EventsPage (grid/liste + detay modal + yeni etkinlik)
/clubs          → ClubsPage (kulüp kartları + detay: üyeler/etkinlikler/hakkında)
/profile        → ProfilePage (4 sekme: özet/kulüpler/etkinlikler/ayarlar)
/attendance     → AttendancePage [Başkan/Global] (QR/GPS/Manuel yoklama)
/reports        → ReportsPage [SKS/Admin] (grafik + tablo + kulüp kartları)
/admin          → AdminPage [SUPER_ADMIN] (kullanıcı yönetimi + rol atama + sistem)
```
