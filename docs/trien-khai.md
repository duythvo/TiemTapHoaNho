# Đưa app lên máy Dell

Máy Dell chạy app bằng Docker, Cloudflare Tunnel đưa ra internet qua tên miền. Không cần mở cổng trên router.
Trong tài liệu, `banhang.ten-mien.com` là tên miền phụ, `IP-MAY-DELL` là địa chỉ trong mạng nhà.

## 1. Chuẩn bị máy

1. Cài Ubuntu Server LTS (chọn cài OpenSSH). **Cài mới sẽ xoá sạch ổ đĩa**, chép dữ liệu cần giữ ra trước.
2. Cài Docker theo https://docs.docker.com/engine/install/ubuntu/, rồi `sudo usermod -aG docker $USER` và đăng nhập lại.
3. Đặt giờ Việt Nam: `sudo timedatectl set-timezone Asia/Ho_Chi_Minh`.
4. Gập máy không ngủ:

   ```bash
   sudo mkdir -p /etc/systemd/logind.conf.d
   printf '[Login]\nHandleLidSwitch=ignore\nHandleLidSwitchExternalPower=ignore\n' | sudo tee /etc/systemd/logind.conf.d/gap-may.conf
   sudo systemctl mask sleep.target suspend.target hibernate.target
   sudo reboot
   ```

5. Trong BIOS bật mục tự mở máy khi có điện lại (AC Recovery), nếu máy có.

## 2. Phát hành phiên bản

Lần đầu tiên, thiết lập 2 secrets trong GitHub repo (`Settings → Secrets and variables → Actions`):

- `DOCKERHUB_USERNAME`: tên tài khoản Docker Hub.
- `DOCKERHUB_TOKEN`: Access Token tạo trên Docker Hub (`Account Settings → Personal access tokens`, quyền `Read & Write`).

Khi push lên `main`, GitHub Actions tự chạy test rồi dựng và đẩy `<DOCKERHUB_USERNAME>/tiemtaphoanho:latest` lên Docker Hub.
Khi muốn phát hành bản có số phiên bản: `git tag v1.0.0 && git push origin main v1.0.0` (đẩy cả tag `v1.0.0` và `latest`). Có thể chạy tay trong tab **Actions → image → Run workflow**.
Nếu để repository trên Docker Hub ở chế độ **Public** thì máy Dell tải không cần đăng nhập; nếu để Private thì chạy `docker login` trên máy Dell trước.

## 3. Tạo tunnel

Cloudflare → Zero Trust → Networks → Tunnels → tạo tunnel kiểu Cloudflared, chép token. Thêm Public hostname:
`banhang.ten-mien.com` → kiểu `HTTP`, địa chỉ `app:8090`.

## 4. Chạy app

```bash
mkdir -p ~/tiem/pb_data && cd ~/tiem
curl -fO https://raw.githubusercontent.com/duythvo/TiemTapHoaNho/main/compose.yml
curl -fo .env https://raw.githubusercontent.com/duythvo/TiemTapHoaNho/main/.env.example
chmod 600 .env && nano .env      # điền DOCKERHUB_USERNAME, TUNNEL_TOKEN và BAN=v1.0.0 (hoặc latest)
```

**Chuyển dữ liệu từ máy Windows** (giữ nguyên hàng, đơn, tài khoản):

1. Mọi máy bán xong giỏ đang dở, hoặc bấm Lưu nháp. Giỏ chưa lưu nằm trong từng điện thoại và không đi theo sang tên miền mới.
2. **Tắt PocketBase trên Windows trước**, rồi mới chép: `scp -r D:\TiemTapHoaNho\pb_data TEN@IP-MAY-DELL:~/tiem/`
3. Từ đây không bán trên bản Windows nữa, nếu không dữ liệu sẽ chia làm hai.

```bash
sudo chown -R 1000:1000 pb_data
docker compose up -d
docker compose ps               # app phải là healthy
```

Bắt đầu với dữ liệu trống thì bỏ phần chép, và tạo tài khoản gốc bằng
`docker compose exec app pocketbase superuser upsert EMAIL MAT_KHAU --dir /pb_data`.
Sau đó mở `http://IP-MAY-DELL:8090/_/`, bảng `users`, tạo một người dùng có bật `la_admin`. Các tài khoản còn lại tạo trong trang quản trị của app.

**Đổi hết mật khẩu trước khi đưa tên miền cho mọi người dùng**: đăng nhập admin → Tài khoản.
Điện thoại đã cài app từ link thử thì xoá đi, mở tên miền mới và cài lại.

## 5. Sao lưu lên Google Drive

App tự tạo bản sao lưu lúc 2 giờ sáng vào `pb_data/backups`, cùng ổ với dữ liệu, nên cần chép thêm ra ngoài:

```bash
sudo apt install rclone
rclone config                    # tạo remote tên "drive", kiểu Google Drive, quyền drive.file
rclone copy ~/tiem/pb_data/backups drive:tiem-sao-luu -v
crontab -e
```

Thêm dòng `0 3 * * * rclone copy $HOME/tiem/pb_data/backups drive:tiem-sao-luu --log-file $HOME/tiem/rclone.log`.
Nếu đổi giờ sao lưu trong app thì đổi giờ này trễ hơn 1 tiếng. `copy` chỉ chép thêm, không xoá bản cũ trên Drive.
Bản sao lưu chứa toàn bộ dữ liệu của tiệm: không chia sẻ thư mục đó. Mỗi tháng nhìn Drive một lần xem có bản mới không.

## 6. Cập nhật và quay về bản cũ

Tạo một bản sao lưu trong app trước, rồi sửa `BAN=` trong `.env` và chạy `docker compose pull && docker compose up -d`.
Quay về bản cũ: đổi `BAN=` về số cũ, chạy lại lệnh trên. Nếu bản mới đã đổi cấu trúc dữ liệu thì khôi phục thêm bản sao lưu vừa tạo.

## 7. Khôi phục

Trong mạng nhà mở `http://IP-MAY-DELL:8090/_/` → Settings → Backups → chọn bản → Restore. App tự khởi động lại.
Bản nằm trên Drive thì tải về rồi bấm Upload ở cùng trang. Mọi thứ ghi sau thời điểm sao lưu sẽ mất.

## 8. Kiểm tra sau khi lắp

- [ ] Điện thoại tắt Wi-Fi, dùng 4G: đăng nhập, bán rồi huỷ thử một đơn.
- [ ] `https://banhang.ten-mien.com/_/` báo 404; `http://IP-MAY-DELL:8090/_/` mở được trong mạng nhà.
- [ ] Rút điện, cắm lại, mở máy: app tự lên.
- [ ] Trang quản trị → Sao lưu có bản mới sau đêm đầu tiên, và Drive cũng có.
- [ ] Không mở cổng 8090 trên router.
