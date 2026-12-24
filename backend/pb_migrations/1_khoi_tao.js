/// <reference path="../../pb_data/types.d.ts" />
migrate((app) => {
  const DANG_NHAP = "@request.auth.id != ''"
  const ngayTao = [
    { type: 'autodate', name: 'created', onCreate: true },
    { type: 'autodate', name: 'updated', onCreate: true, onUpdate: true }
  ]

  const s = app.settings()
  s.meta.appName = 'Tiệm tạp hoá'
  // Cloudflare gửi CF-Connecting-IP; ngrok (chỉ khi thử) gửi X-Forwarded-For
  s.trustedProxy.headers = ['CF-Connecting-IP', 'X-Forwarded-For']
  s.rateLimits.enabled = true
  s.rateLimits.rules = [{ label: 'users:authWithPassword', maxRequests: 5, duration: 60, audience: '' }]
  s.backups.cron = '0 19 * * *' // 2 giờ sáng giờ Việt Nam
  s.backups.cronMaxKeep = 14
  app.save(s)

  const users = app.findCollectionByNameOrId('users')
  users.fields.add(new TextField({ name: 'username', required: true, min: 2, max: 30, pattern: '^[a-z0-9_]+$' }))
  users.fields.getByName('email').required = false
  users.indexes = users.indexes.concat(['CREATE UNIQUE INDEX idx_users_username ON users (username)'])
  users.passwordAuth.identityFields = ['username']
  users.authToken.duration = 31536000
  users.oauth2.enabled = false
  users.listRule = DANG_NHAP
  users.viewRule = DANG_NHAP
  users.createRule = null
  users.updateRule = null
  users.deleteRule = null
  app.save(users)

  const sanPham = new Collection({
    type: 'base', name: 'san_pham',
    listRule: DANG_NHAP, viewRule: DANG_NHAP,
    createRule: DANG_NHAP + ' && @request.body.ton:isset = false',
    updateRule: DANG_NHAP + ' && @request.body.ton:isset = false',
    deleteRule: null,
    fields: [
      { type: 'text', name: 'ten', required: true, max: 200 },
      { type: 'text', name: 'barcode', max: 64, pattern: '^\\S*$' },
      { type: 'number', name: 'gia_ban', required: true, onlyInt: true, min: 1 },
      { type: 'number', name: 'gia_nhap', onlyInt: true, min: 0 },
      { type: 'text', name: 'don_vi', required: true, max: 30 },
      { type: 'number', name: 'ton' },
      { type: 'number', name: 'muc_sap_het', min: 0 },
      { type: 'text', name: 'nhom', max: 60 },
      { type: 'text', name: 'vi_tri', max: 100 },
      // Lưu dạng chữ YYYY-MM-DD để không bị lệch ngày theo múi giờ
      { type: 'text', name: 'han_dung', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      { type: 'file', name: 'hinh', maxSelect: 1, maxSize: 3145728, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], thumbs: ['200x200'] },
      { type: 'bool', name: 'dang_ban' }
    ].concat(ngayTao),
    indexes: [
      "CREATE UNIQUE INDEX idx_san_pham_barcode ON san_pham (barcode) WHERE barcode != ''",
      'CREATE INDEX idx_san_pham_updated ON san_pham (updated)'
    ]
  })
  app.save(sanPham)

  const hoaDon = new Collection({
    type: 'base', name: 'hoa_don', listRule: DANG_NHAP, viewRule: DANG_NHAP,
    fields: [
      { type: 'text', name: 'ma', required: true },
      { type: 'date', name: 'thoi_gian', required: true },
      { type: 'relation', name: 'nguoi_ban', collectionId: users.id, maxSelect: 1 },
      { type: 'number', name: 'tong_tien', onlyInt: true },
      { type: 'select', name: 'trang_thai', values: ['hoan_tat', 'da_huy'], maxSelect: 1, required: true },
      { type: 'text', name: 'khoa', required: true }
    ].concat(ngayTao),
    indexes: [
      'CREATE UNIQUE INDEX idx_hoa_don_ma ON hoa_don (ma)',
      'CREATE UNIQUE INDEX idx_hoa_don_khoa ON hoa_don (khoa)',
      'CREATE INDEX idx_hoa_don_thoi_gian ON hoa_don (thoi_gian, id)'
    ]
  })
  app.save(hoaDon)

  app.save(new Collection({
    type: 'base', name: 'hoa_don_chi_tiet', listRule: DANG_NHAP, viewRule: DANG_NHAP,
    fields: [
      { type: 'relation', name: 'hoa_don', collectionId: hoaDon.id, maxSelect: 1, required: true },
      { type: 'relation', name: 'san_pham', collectionId: sanPham.id, maxSelect: 1, required: true },
      { type: 'text', name: 'ten', required: true },
      { type: 'text', name: 'don_vi' },
      { type: 'number', name: 'gia', onlyInt: true, min: 0 },
      { type: 'number', name: 'so_luong', required: true },
      { type: 'number', name: 'thanh_tien', onlyInt: true }
    ].concat(ngayTao),
    indexes: [
      'CREATE INDEX idx_chi_tiet_hoa_don ON hoa_don_chi_tiet (hoa_don)',
      'CREATE INDEX idx_chi_tiet_san_pham ON hoa_don_chi_tiet (san_pham)'
    ]
  }))

  app.save(new Collection({
    type: 'base', name: 'lich_su_kho', listRule: DANG_NHAP, viewRule: DANG_NHAP,
    fields: [
      { type: 'relation', name: 'san_pham', collectionId: sanPham.id, maxSelect: 1, required: true },
      { type: 'select', name: 'loai', values: ['nhap', 'ban', 'huy', 'kiem_kho', 'bo_hang', 'tra_hang'], maxSelect: 1, required: true },
      { type: 'number', name: 'so_luong' },
      { type: 'date', name: 'thoi_gian', required: true },
      { type: 'relation', name: 'nguoi_lam', collectionId: users.id, maxSelect: 1 },
      { type: 'relation', name: 'hoa_don', collectionId: hoaDon.id, maxSelect: 1 },
      { type: 'text', name: 'khoa' }
    ].concat(ngayTao),
    indexes: [
      "CREATE UNIQUE INDEX idx_lich_su_khoa ON lich_su_kho (khoa) WHERE khoa != ''",
      'CREATE INDEX idx_lich_su_san_pham ON lich_su_kho (san_pham, thoi_gian)'
    ]
  }))

  app.save(new Collection({
    type: 'base', name: 'don_nhap', listRule: DANG_NHAP, viewRule: DANG_NHAP,
    fields: [
      { type: 'text', name: 'khoa', required: true },
      { type: 'text', name: 'ten_goi', max: 100 },
      { type: 'json', name: 'dong', maxSize: 500000 },
      { type: 'relation', name: 'nguoi_tao', collectionId: users.id, maxSelect: 1 },
      { type: 'relation', name: 'nguoi_giu', collectionId: users.id, maxSelect: 1 },
      { type: 'number', name: 'phien', onlyInt: true }
    ].concat(ngayTao),
    indexes: ['CREATE UNIQUE INDEX idx_don_nhap_khoa ON don_nhap (khoa)']
  }))

  // Đánh dấu lần import đã chạy, để gửi lại không cộng tồn lần nữa
  app.save(new Collection({
    type: 'base', name: 'lan_import',
    fields: [
      { type: 'text', name: 'khoa', required: true },
      { type: 'number', name: 'them' },
      { type: 'number', name: 'cap_nhat' },
      { type: 'relation', name: 'nguoi_lam', collectionId: users.id, maxSelect: 1 }
    ].concat(ngayTao),
    indexes: ['CREATE UNIQUE INDEX idx_lan_import_khoa ON lan_import (khoa)']
  }))
}, (app) => {
  for (const ten of ['lan_import', 'don_nhap', 'lich_su_kho', 'hoa_don_chi_tiet', 'hoa_don', 'san_pham']) {
    app.delete(app.findCollectionByNameOrId(ten))
  }
})
