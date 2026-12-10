/**
 * Test lõi luận chỉ tay (phần chấm đường chỉ bằng tay người dùng).
 * Chạy: npx tsx src/lib/__tests__/chiTay.test.ts
 */
import { danhGiaChatLuongAnh, luanChiTay, type DauVaoChiTay } from '../chiTay';

let loi = 0;
function kiemTra(dieuKien: boolean, moTa: string, chiTiet?: string) {
  if (dieuKien) console.log(`✓ ${moTa}`);
  else {
    loi++;
    console.error(`✗ ${moTa}${chiTiet ? ` - ${chiTiet}` : ''}`);
  }
}

const motDuong = { doDai: 'dai' as const, doSau: 'sau' as const, dutDoan: false };
const dauVaoMacDinh: DauVaoChiTay = {
  banTay: 'phai',
  sinhMenh: motDuong,
  tamDao: motDuong,
  triTue: { doDai: 'vua', doSau: 'vua', dutDoan: true },
  dinhMenh: { doDai: 'ngan', doSau: 'mo', dutDoan: false },
  dangBan: 'vuong',
  ngonNoiBat: 'giua',
};

console.log('- Luận 4 đường chỉ -');
const kq = luanChiTay(dauVaoMacDinh);
kiemTra(kq.cacDuong.length === 4, 'Đủ 4 đường: Sinh Mệnh/Tâm Đạo/Trí Tuệ/Định Mệnh');
kiemTra(
  kq.cacDuong[2].nhanXet.some((x) => x.includes('đứt')),
  'Đường Trí Tuệ đứt đoạn được nêu rõ',
);
kiemTra(
  kq.cacDuong[0].nhanXet.some((x) => x.includes('dài')),
  'Đường Sinh Mệnh dài được mô tả đúng lựa chọn',
);
kiemTra(kq.tongQuan.some((x) => x.includes('PHẢI')), 'Tổng quan nhắc đúng bàn tay phải (tay chủ đạo)');
kiemTra(kq.ngonNoiBat.length > 0, 'Có diễn giải ngón nổi bật');

console.log('- Đánh giá chất lượng ảnh chụp -');
const kinhBao = danhGiaChatLuongAnh({ doSang: 40, doTuongPhan: 20, doNetKe: 5, matDoVan: 2 });
kiemTra(
  kinhBao.length >= 2 && kinhBao.some((x) => x.includes('tối')),
  'Ảnh tối + mờ → ít nhất 2 cảnh báo, có câu về độ tối',
  kinhBao.join(' | '),
);
const tot = danhGiaChatLuongAnh({ doSang: 130, doTuongPhan: 55, doNetKe: 40, matDoVan: 18 });
kiemTra(tot.length === 1 && tot[0].includes('đạt'), 'Ảnh đạt chuẩn → 1 câu xác nhận');

if (loi === 0) console.log('\nTất cả kiểm tra chỉ tay đều đạt.');
else {
  console.error(`\n${loi} kiểm tra thất bại.`);
  process.exit(1);
}
