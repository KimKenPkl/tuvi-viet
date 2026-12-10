/**
 * Test cung hoàng đạo + pha trăng + cung mọc.
 * Chạy: npx tsx src/lib/__tests__/cungHoangDao.test.ts
 */
import { conGiapTuNamAm, layCungHoangDao, phaTrang, tinhMocLen } from '../cungHoangDao';

let loi = 0;
function kiemTra(dieuKien: boolean, moTa: string, chiTiet?: string) {
  if (dieuKien) console.log(`✓ ${moTa}`);
  else {
    loi++;
    console.error(`✗ ${moTa}${chiTiet ? ` - ${chiTiet}` : ''}`);
  }
}

console.log('- Cung Mặt Trời theo ngày sinh -');
kiemTra(layCungHoangDao(22, 9).ten === 'Xử Nữ', '22/09 → Xử Nữ (sát ranh Thiên Bình)');
kiemTra(layCungHoangDao(23, 9).ten === 'Thiên Bình', '23/09 → Thiên Bình');
kiemTra(layCungHoangDao(15, 5).ten === 'Kim Ngưu', '15/05 → Kim Ngưu');
kiemTra(layCungHoangDao(1, 1).ten === 'Ma Kết', '01/01 → Ma Kết (vòng quanh năm)');
kiemTra(layCungHoangDao(20, 1).ten === 'Bảo Bình', '20/01 → Bảo Bình');
kiemTra(layCungHoangDao(21, 3).ten === 'Bạch Dương', '21/03 → Bạch Dương (điểm xuân phân)');

console.log('- Pha Trăng -');
const moi = phaTrang(new Date('2000-01-06T18:14:00Z'));
kiemTra(moi.tuoiTrang < 0.05 && moi.doSang < 0.01 && moi.tenPha === 'Trăng mới', 'Đúng mốc trăng mới 06/01/2000', JSON.stringify(moi));
const tron = phaTrang(new Date('2000-01-21T05:00:00Z'));
kiemTra(tron.doSang > 0.95, '≈21/01/2000 gần trăng tròn (độ sáng > 0.95)', JSON.stringify(tron));
const batKy = phaTrang(new Date('2026-12-10T12:00:00Z'));
kiemTra(batKy.tuoiTrang >= 0 && batKy.tuoiTrang < 29.53 && batKy.doSang >= 0 && batKy.doSang <= 1, 'Tuổi trăng luôn trong [0, 29.53)');

console.log('- Cung Mọc xấp xỉ lúc bình minh -');
// Bình minh tháng 5 ở Hà Nội ~05:20; lúc 06:00 cung mọc phải quanh Kim Ngưu/Song Tử
const moc = tinhMocLen({ ngayISO: '1990-05-15', gioPhut: '06:00', kinhDo: 105.85, viDo: 21.03 });
kiemTra(
  moc.cung.ten === 'Kim Ngưu' || moc.cung.ten === 'Song Tử',
  '06:00 ngày 15/05 tại Hà Nội → Mọc Kim Ngưu/Song Tử',
  `${moc.cung.ten} @${moc.kinhDoHoangDao.toFixed(1)}°`,
);
kiemTra(moc.kinhDoHoangDao >= 30 && moc.kinhDoHoangDao < 90, 'Kinh độ hoàng đạo của cung mọc trong vùng đúng');

console.log('- Con giáp theo năm âm -');
kiemTra(conGiapTuNamAm(2024).includes('Thìn'), '2024 → Thìn');
kiemTra(conGiapTuNamAm(1990).includes('Ngọ'), '1990 → Ngọ');
kiemTra(conGiapTuNamAm(1998).includes('Dần'), '1998 → Dần');

if (loi === 0) console.log('\nTất cả kiểm tra cung hoàng đạo đều đạt.');
else {
  console.error(`\n${loi} kiểm tra thất bại.`);
  process.exit(1);
}
