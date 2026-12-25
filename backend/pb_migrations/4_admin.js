/// <reference path="../../pb_data/types.d.ts" />
migrate((app) => {
  const users = app.findCollectionByNameOrId('users')
  users.fields.add(new BoolField({ name: 'la_admin' }))
  users.fields.add(new BoolField({ name: 'da_khoa' }))
  users.authRule = 'da_khoa != true'
  app.save(users)
  // Việc không để lại dấu ở bảng khác: sửa hàng, thu chi, cài đặt, tài khoản, sao lưu, đăng nhập. Chỉ đọc qua /api/tiem/admin.
  app.save(new Collection({
    type: 'base', name: 'nhat_ky',
    fields: [
      { type: 'relation', name: 'nguoi', collectionId: users.id, maxSelect: 1 },
      { type: 'text', name: 'loai', required: true },
      { type: 'text', name: 'mo_ta', max: 1000 },
      { type: 'autodate', name: 'created', onCreate: true }
    ],
    indexes: ['CREATE INDEX idx_nhat_ky_created ON nhat_ky (created)']
  }))
}, (app) => {
  app.delete(app.findCollectionByNameOrId('nhat_ky'))
  const users = app.findCollectionByNameOrId('users')
  users.authRule = ''
  users.fields.removeByName('la_admin'); users.fields.removeByName('da_khoa'); app.save(users)
})
