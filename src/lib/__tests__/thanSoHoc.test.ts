/**
 * Test thần số học Pythagoras tiếng Việt.
 * Chạy: npx tsx src/lib/__tests__/thanSoHoc.test.ts
 */
import {
  chuanHoaTen,
  chuKyCaNhan,
  lapThanSoHoc,
  soDuongDoi,
  soTuTen,
} from '../thanSoHoc';

let loi = 0;
function kiemTra(dieuKien: boolean, moTa: string, chiTiet?: string) {
  if (dieuKien) console.log(`✓ ${moTa}`);
  else {
    loi++;
    console.error(`✗ ${moTa}${chiTiet ? ` - ${chiTiet}` : ''}`);
  }
}

console.log('- Chuẩn hoá tên tiếng Việt -');
kiemTra(chuanHoaTen('Nguyễn Đức') === 'NGUYEN DUC', 'Bỏ dấu + Đ→D đúng');
kiemTra(chuanHoaTen('  Trần   Văn Ăn ') === 'TRAN VAN AN', 'Gom khoảng trắng, Ă→A');

console.log('- Số từ tên -');
const an = soTuTen('An', 'day-du'); // A1 + N5 = 6
kiemTra(an.tongGoc === 6 && an.soChu === 6 && an.goc === 6, 'AN = 1+5 = 6', JSON.stringify(an));
const binhNguyenAm = soTuTen('Bình', 'nguyen-am'); // chỉ I = 9
kiemTra(binhNguyenAm.soChu === 9, 'Nguyên âm của BÌNH = I = 9', JSON.stringify(binhNguyenAm));
const binhPhuAm = soTuTen('Bình', 'phu-am'); // B2+N5+H8 = 15 → 6
kiemTra(binhPhuAm.tongGoc === 15 && binhPhuAm.soChu === 6, 'Phụ âm BÌNH = 15 → 6', JSON.stringify(binhPhuAm));

console.log('- Đường đời -');
// 1990-05-15: tháng 5, ngày 15→6, năm 1990→19→10→1 ; tổng 5+6+1=12→3
const dd1 = soDuongDoi('1990-05-15');
kiemTra(dd1.cacThanhPhan.join('/') === '5/6/1' && dd1.soChu === 3, '15/05/1990 → 3', JSON.stringify(dd1));
// 1990-01-09: 1 + 9 + 1 = 11 (số chủ)
const dd2 = soDuongDoi('1990-01-09');
kiemTra(dd2.soChu === 11 && dd2.laSoChu && dd2.goc === 2, '09/01/1990 → 11 (số chủ, gốc 2)', JSON.stringify(dd2));

console.log('- Chu kỳ cá nhân -');
// Sinh 15/05/1990, xem 10/12/2026: Năm = 5+6+1=12→3; Tháng = 3+3(12)=6; Ngày = 6+1(10)=7
const ck = chuKyCaNhan('1990-05-15', '2026-12-10');
kiemTra(ck.namCaNhan === 3 && ck.thangCaNhan === 6 && ck.ngayCaNhan === 7, 'Chu kỳ 3/6/7 đúng', JSON.stringify(ck));

console.log('- Lập trọn bộ -');
const full = lapThanSoHoc({ ten: 'Nguyễn Văn An', ngaySinh: '1990-05-15', homNay: '2026-12-10' });
kiemTra(full.duongDoi.soChu === 3, 'Trọn bộ: đường đời = 3');
kiemTra(full.suMenh.tongGoc > 0 && full.linhHon.tongGoc > 0, 'Trọn bộ: có số sứ mệnh + linh hồn');

if (loi === 0) console.log('\nTất cả kiểm tra thần số học đều đạt.');
else {
  console.error(`\n${loi} kiểm tra thất bại.`);
  process.exit(1);
}
