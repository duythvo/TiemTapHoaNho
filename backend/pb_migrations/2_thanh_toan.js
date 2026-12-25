/// <reference path="../../pb_data/types.d.ts" />
migrate((app) => {
  const DANG_NHAP = "@request.auth.id != ''"
  const hd = app.findCollectionByNameOrId('hoa_don')
  hd.fields.add(new NumberField({ name: 'tien_hang', onlyInt: true }))
  hd.fields.add(new NumberField({ name: 'giam_gia', onlyInt: true, min: 0 }))
  hd.fields.add(new NumberField({ name: 'khach_dua', onlyInt: true, min: 0 }))
  hd.fields.add(new SelectField({ name: 'thanh_toan', values: ['tien_mat', 'chuyen_khoan'], maxSelect: 1 }))
  hd.fields.add(new TextField({ name: 'ten_khach', max: 100 }))
  hd.fields.add(new TextField({ name: 'ghi_chu', max: 500 }))
  app.save(hd)
  app.db().newQuery("UPDATE hoa_don SET tien_hang = tong_tien, thanh_toan = 'tien_mat'").execute()

  const dn = app.findCollectionByNameOrId('don_nhap')
  dn.fields.add(new JSONField({ name: 'them', maxSize: 5000 }))
  app.save(dn)

  // Đúng một dòng: tài khoản nhận tiền của tiệm. Không cho tạo thêm hay xoá.
  const cd = new Collection({
    type: 'base', name: 'cai_dat', listRule: DANG_NHAP, viewRule: DANG_NHAP, updateRule: DANG_NHAP,
    fields: [
      { type: 'text', name: 'bin', pattern: '^\\d{6}$' },
      { type: 'text', name: 'so_tk', pattern: '^[A-Za-z0-9]{4,19}$' },
      { type: 'text', name: 'ten_tk', max: 100 },
      { type: 'file', name: 'qr', maxSelect: 1, maxSize: 3145728, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'] },
      { type: 'autodate', name: 'updated', onCreate: true, onUpdate: true }
    ]
  })
  app.save(cd)
  const r = new Record(cd)
  r.set('id', 'caidatcuatiem00')
  app.save(r)
}, (app) => {
  app.delete(app.findCollectionByNameOrId('cai_dat'))
  const dn = app.findCollectionByNameOrId('don_nhap')
  dn.fields.removeByName('them'); app.save(dn)
  const hd = app.findCollectionByNameOrId('hoa_don')
  for (const f of ['tien_hang', 'giam_gia', 'khach_dua', 'thanh_toan', 'ten_khach', 'ghi_chu']) hd.fields.removeByName(f)
  app.save(hd)
})
