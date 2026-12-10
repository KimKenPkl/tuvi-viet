/**
 * Test hiệu chỉnh lịch VN-CN + múi giờ lịch sử.
 * Chạy: npx tsx src/lib/__tests__/lichViet.test.ts
 */
import { laNgayLechVN_CN, utcOffsetPhut, vnSolar2Lunar } from '../lichViet';

let loi = 0;
function kiemTra(dieuKien: boolean, moTa: string, chiTiet?: string) {
  if (dieuKien) console.log(`✓ ${moTa}`);
  else {
    loi++;
    console.error(`✗ ${moTa}${chiTiet ? ` - ${chiTiet}` : ''}`);
  }
}

console.log('- Khoảng lệch VN-CN -');
kiemTra(laNgayLechVN_CN('1903-01-28') === true, '1903-01-28 nằm trong khoảng lệch (Tết VN sớm 1 ngày)');
kiemTra(laNgayLechVN_CN('1903-01-27') === false, '1903-01-27 không lệch');
kiemTra(laNgayLechVN_CN('2024-02-10') === false, '2024-02-10 (Tết Giáp Thìn trùng VN-CN) không lệch');

console.log('- Dương → Âm theo lịch Việt -');
const tet1903 = vnSolar2Lunar('1903-01-28');
kiemTra(
  tet1903.lunarYear === 1903 && tet1903.lunarMonth === 1 && tet1903.lunarDay === 1,
  '28/01/1903 dương = mùng 1 Tết VN (lịch CN vẫn 30/12 năm trước)',
  JSON.stringify(tet1903),
);
const tet1968 = vnSolar2Lunar('1968-01-29');
kiemTra(
  tet1968.lunarYear === 1968 && tet1968.lunarMonth === 1 && tet1968.lunarDay === 1,
  '29/01/1968 dương = mùng 1 Tết VN (CN mùng 1 vào 30/01)',
  JSON.stringify(tet1968),
);
const tet2024 = vnSolar2Lunar('2024-02-10');
kiemTra(
  tet2024.lunarYear === 2024 && tet2024.lunarMonth === 1 && tet2024.lunarDay === 1,
  '10/02/2024 vẫn đúng mùng 1 (không lệch)',
  JSON.stringify(tet2024),
);

console.log('- Múi giờ lịch sử -');
kiemTra(utcOffsetPhut('1970-06-01', 'nam') === 480, 'Miền Nam 1970: UTC+8');
kiemTra(utcOffsetPhut('1970-06-01', 'bac') === 420, 'Miền Bắc 1970: UTC+7');
kiemTra(utcOffsetPhut('1945-06-01', 'bac') === 540, '1945 (giữa 15/03–02/09): UTC+9');
kiemTra(utcOffsetPhut('1980-01-01', 'nam') === 420, 'Sau thống nhất: UTC+7');

if (loi === 0) console.log('\nTất cả kiểm tra lịch Việt đều đạt.');
else {
  console.error(`\n${loi} kiểm tra thất bại.`);
  process.exit(1);
}
