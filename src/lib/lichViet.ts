/**
 * Lịch âm Việt Nam: hiệu chỉnh lệch ngày VN–CN + bộ phân giải múi giờ lịch sử.
 *
 * Engine gốc (`lunar-lite`, mà cả `iztro` lẫn `amlich.ts` dùng) tính âm lịch
 * theo giờ Bắc Kinh (UTC+8). Việt Nam dùng UTC+7 kể từ Quyết định 121-CP
 * (hiệu lực 01/01/1968), nên có những khoảng ngày trăng mới rơi vào trước
 * nửa đêm ở Hà Nội nhưng đã sang ngày mới ở Bắc Kinh: lịch Việt bước sang
 * tháng mới sớm hơn 1 ngày dương lịch. Trong các khoảng lệch đó:
 *
 *   âm lịch VN(ngày D) = âm lịch CN(ngày D + 1)
 *
 * nên chỉ cần tra cứu `KHOANG_LECH_VN_CN` (88 khoảng, 1900–2100, trích từ
 * sovana — MIT, dữ liệu thiên văn NASA JPL DE440s) rồi cộng 1 ngày dương
 * lịch trước khi gọi engine CN. Cách này tự xử lý cả ranh giới tháng/năm
 * nhuận vì chính engine CN làm phần cuộn tháng.
 *
 * Giới hạn còn lại: khi user nhập trực tiếp ngày ÂM (byLunar), 6 năm có
 * tháng nhuận lệch VN–CN chưa được xử lý — trường hợp rất hiếm, ghi nhận
 * ở đây thay vì âm thầm sai.
 */
import { solar2lunar } from 'lunar-lite';
import { KHOANG_LECH_VN_CN } from './lichVietData';

/** Chuẩn hoá "yyyy-m-d" / "yyyy-mm-dd" thành "yyyy-mm-dd". */
export function chuanHoaNgay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** Cộng `n` ngày dương lịch cho chuỗi yyyy-mm-dd (không phụ thuộc múi giờ máy). */
export function congNgay(iso: string, n: number): string {
  const [y, m, d] = chuanHoaNgay(iso).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

/** Ngày dương lịch này có nằm trong khoảng lệch lịch VN–CN không? */
export function laNgayLechVN_CN(iso: string): boolean {
  const ngay = chuanHoaNgay(iso);
  for (const [batDau, ketThuc] of KHOANG_LECH_VN_CN) {
    if (ngay >= batDau && ngay <= ketThuc) return true;
    if (batDau > ngay) break; // khoảng đã sắp xếp tăng dần
  }
  return false;
}

/**
 * Ngày dương lịch cần đưa vào engine CN (iztro/lunar-lite) để ra âm lịch VN.
 * Ngoài khoảng lệch: giữ nguyên. Trong khoảng lệch: cộng 1 ngày.
 */
export function ngayDuongChoEngineCN(iso: string): string {
  const ngay = chuanHoaNgay(iso);
  return laNgayLechVN_CN(ngay) ? congNgay(ngay, 1) : ngay;
}

export interface AmLichThuan {
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  isLeap: boolean;
}

/** Chuyển dương → âm theo lịch VIỆT (đã hiệu chỉnh lệch VN–CN). */
export function vnSolar2Lunar(iso: string): AmLichThuan {
  const r = solar2lunar(ngayDuongChoEngineCN(iso)) as unknown as AmLichThuan;
  return {
    lunarDay: r.lunarDay,
    lunarMonth: r.lunarMonth,
    lunarYear: r.lunarYear,
    isLeap: !!r.isLeap,
  };
}

export type VungSinh = 'bac' | 'nam' | 'khong-ro';

/**
 * Offset UTC (phút) tại Việt Nam theo ngày sinh + vùng, theo các chế độ
 * lịch sử đã luật định hoá trong vn_tz_regimes của sovana (MIT):
 *  - 1943-01-01 → 1945-03-14: +8 (toàn cõi)
 *  - 1945-03-15 → 1945-09-02: +9 (Nhật chiếm đóng)
 *  - Miền Nam 1947-04-01 → 1955-06-30: +8; 1960-01-01 → 1975-06-12: +8 (RVN)
 *  - Còn lại (gồm miền Bắc 1955→nay và thống nhất sau 13/06/1975): +7
 * Trước 1943 giờ địa phương LMT ≈ +7:06, làm tròn +7.
 * Dùng chủ yếu để quy đổi giờ sinh địa phương → UTC khi tính Cung Mọc
 * phương Tây; Tử Vi theo giờ chi địa phương nên không cần ở lõi an sao.
 */
export function utcOffsetPhut(isoDate: string, vung: VungSinh = 'khong-ro'): number {
  const ngay = chuanHoaNgay(isoDate);
  if (ngay >= '1943-01-01' && ngay <= '1945-03-14') return 480;
  if (ngay >= '1945-03-15' && ngay <= '1945-09-02') return 540;
  if (vung === 'nam') {
    if (ngay >= '1947-04-01' && ngay <= '1955-06-30') return 480;
    if (ngay >= '1960-01-01' && ngay <= '1975-06-12') return 480;
  }
  return 420;
}
