# Phim Việt Catalog cho Nuvio (Dùng GitHub làm Server)

Add-on catalog phim tiếng Việt chạy **100% miễn phí trên GitHub Pages** và tự động cập nhật dữ liệu phim mới mỗi 6 tiếng bằng **GitHub Actions** — không cần thuê VPS, Vercel hay Render.

## 4 danh sách phim tích hợp

1. **Phim đề xuất** (`vn-de-xuat`)
2. **Phim mới cập nhật** (`vn-moi-cap-nhat`) — hiển thị kèm số tập mới ra ngay trên tiêu đề (ví dụ: `Tên Phim • Tập 8` hoặc `Tên Phim • P2 - Tập 7`) và chi tiết ngày phát sóng
3. **Phim chiếu rạp mới** (`vn-chieu-rap-moi`) — ưu tiên phim đang chiếu rạp tại Việt Nam
4. **Phim lẻ châu Âu** (`vn-le-chau-au`)

---

## Hướng dẫn thiết lập trên GitHub (3 bước)

### Bước 1: Tạo kho lưu trữ (Repository) và đẩy mã nguồn lên
1. Tạo một repository **Public** mới trên GitHub (ví dụ: `nuvio-vn-catalog`).
2. Giải nén tệp zip này và đẩy toàn bộ tệp (bao gồm cả thư mục `.github/workflows/update-catalog.yml`) lên nhánh `main`.

### Bước 2: Thêm TMDB API Key và bật GitHub Pages
1. Lấy khóa **TMDB API Key (v3)** miễn phí tại [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).
2. Trong repository GitHub của bạn, vào **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `TMDB_API_KEY`
   - Secret: dán khóa TMDB API Key của bạn vào rồi bấm **Add secret**.
3. Vào **Settings → Pages**:
   - Ở mục **Build and deployment → Source**, chọn **GitHub Actions**.

### Bước 3: Chạy cập nhật và cài vào Nuvio
1. Vào tab **Actions** → chọn workflow **Cập nhật Catalog Nuvio & Deploy GitHub Pages** → bấm **Run workflow**.
2. Chờ khoảng 30 giây để GitHub tự tạo dữ liệu và xuất bản lên GitHub Pages.
3. Mở đường dẫn trang web của bạn (`https://<ten-github>.github.io/<ten-repo>/`) để sao chép **Manifest URL**:
   ```
   https://<ten-github>.github.io/<ten-repo>/manifest.json
   ```
4. Trong ứng dụng **Nuvio**, vào **Settings → Addons → Add Addon**, dán Manifest URL trên rồi bấm **Install Addon**.

> Từ lúc này, GitHub Actions sẽ tự động làm mới danh sách phim và số tập mới ra mỗi 6 tiếng. Bạn có thể sửa lịch chạy (`cron`) hoặc số trang tải (`PAGES_PER_CATALOG`) trong tệp `.github/workflows/update-catalog.yml`.
