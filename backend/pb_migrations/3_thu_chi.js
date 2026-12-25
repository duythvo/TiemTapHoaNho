/// <reference path="../../pb_data/types.d.ts" />
migrate((app) => {
  const DANG_NHAP = "@request.auth.id != ''"
  // Xoá mềm: máy khác biết món đã xoá, đơn cũ và lịch sử kho vẫn còn
  const sp = app.findCollectionByNameOrId('san_pham')
  sp.fields.add(new BoolField({ name: 'da_xoa' }))
  app.save(sp)
  // Giá nhập lúc bán, để sau này đổi giá nhập thì lãi cũ không đổi theo
  const ct = app.findCollectionByNameOrId('hoa_don_chi_tiet')
  ct.fields.add(new NumberField({ name: 'gia_von', onlyInt: true, min: 0 }))
  app.save(ct)
  app.save(new Collection({
    type: 'base', name: 'thu_chi', listRule: DANG_NHAP, viewRule: DANG_NHAP, deleteRule: DANG_NHAP,
    createRule: DANG_NHAP + ' && @request.body.nguoi_tao = @request.auth.id',
    updateRule: DANG_NHAP + ' && @request.body.nguoi_tao:isset = false && @request.body.khoa:isset = false',
    fields: [
      { type: 'text', name: 'khoa', required: true, min: 8, max: 80 },
      { type: 'select', name: 'loai', values: ['thu', 'chi'], maxSelect: 1, required: true },
      { type: 'number', name: 'so_tien', required: true, onlyInt: true, min: 1, max: 10000000000 },
      { type: 'text', name: 'nhom', max: 60 },
      { type: 'text', name: 'ghi_chu', max: 500 },
      { type: 'text', name: 'ngay', required: true, pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      { type: 'relation', name: 'nguoi_tao', collectionId: app.findCollectionByNameOrId('users').id, maxSelect: 1 },
      { type: 'autodate', name: 'created', onCreate: true },
      { type: 'autodate', name: 'updated', onCreate: true, onUpdate: true }
    ],
    indexes: ['CREATE UNIQUE INDEX idx_thu_chi_khoa ON thu_chi (khoa)', 'CREATE INDEX idx_thu_chi_ngay ON thu_chi (ngay)']
  }))
}, (app) => {
  app.delete(app.findCollectionByNameOrId('thu_chi'))
  const ct = app.findCollectionByNameOrId('hoa_don_chi_tiet')
  ct.fields.removeByName('gia_von'); app.save(ct)
  const sp = app.findCollectionByNameOrId('san_pham')
  sp.fields.removeByName('da_xoa'); app.save(sp)
})
