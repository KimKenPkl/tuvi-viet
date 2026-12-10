/**
 * Cung Hoàng Đạo phương Tây (hệ nhiệt đới / tropical zodiac):
 * dấu hiệu Mặt Trời theo ngày sinh, pha Trăng và Cung Mọc xấp xỉ.
 *
 * Đây là hệ hoàng đạo phổ thông dùng trong lịch/tử vi phương Tây đại
 * chúng — khác với Tử Vi Đẩu Số ở cùng dự án. Nội dung tính chất là
 * diễn giải văn hoá để tham khảo, không phải mô tả khoa học về con người.
 *
 * Cung Mọc được tính từ giờ sinh địa phương + kinh/vĩ độ bằng công thức
 * thời gian thiên văn treo sao (sidereal time) — sai số vài độ tuỳ độ
 * chính xác của giờ sinh, đủ để xếp đúng cung trừ ca sát ranh giới.
 */

export type NguyenTo = 'Lửa' | 'Đất' | 'Khí' | 'Nước';
export type PhamChat = 'Mở đầu' | 'Cố định' | 'Linh hoạt';

export interface TinhCung {
  ten: string;
  kyHieu: string;
  /** Chỉ số hoàng đạo 0–11, Bạch Dương = 0 (dùng cho Cung Mọc). */
  chiSo: number;
  batDau: [number, number]; // [tháng, ngày] bắt đầu
  nguyenTo: NguyenTo;
  phamChat: PhamChat;
  hanhTinh: string;
  diemManh: string;
  diemYeu: string;
  mauMay: string;
  daMay: string;
  soMay: number;
  ngheHop: string;
}

/** 12 cung theo thứ tự lịch (Bảo Bình 20/1 → Ma Kết 22/12). */
export const TINH_CUNG: TinhCung[] = [
  { ten: 'Bảo Bình', kyHieu: '♒', chiSo: 10, batDau: [1, 20], nguyenTo: 'Khí', phamChat: 'Cố định', hanhTinh: 'Thiên Vương tinh', diemManh: 'Độc lập, nhân ái, nhìn xa', diemYeu: 'Cứng đầu, xa cách khi mệt', mauMay: 'Xanh ngọc', daMay: 'Thạch anh hồng', soMay: 4, ngheHop: 'Công nghệ, cộng đồng, truyền thông' },
  { ten: 'Song Ngư', kyHieu: '♓', chiSo: 11, batDau: [2, 19], nguyenTo: 'Nước', phamChat: 'Linh hoạt', hanhTinh: 'Hải Vương tinh', diemManh: 'Giàu cảm xúc, nghệ thuật, đồng cảm', diemYeu: 'Mơ hồ, dễ mệt vì chuyện người khác', mauMay: 'Tím oải hương', daMay: 'Ngọc biển', soMay: 7, ngheHop: 'Nghệ thuật, chăm sóc, sáng tạo nội dung' },
  { ten: 'Bạch Dương', kyHieu: '♈', chiSo: 0, batDau: [3, 21], nguyenTo: 'Lửa', phamChat: 'Mở đầu', hanhTinh: 'Hỏa tinh', diemManh: 'Quyết đoán, năng lượng, tiên phong', diemYeu: 'Vội vàng, thẳng quá mức', mauMay: 'Đỏ', daMay: 'Hồng ngọc', soMay: 9, ngheHop: 'Thể thao, khởi nghiệp, thi đấu' },
  { ten: 'Kim Ngưu', kyHieu: '♉', chiSo: 1, batDau: [4, 20], nguyenTo: 'Đất', phamChat: 'Cố định', hanhTinh: 'Kim tinh', diemManh: 'Kiên trì, thực tế, đáng tin', diemYeu: 'Chậm thay đổi, giữ của quá', mauMay: 'Xanh lá', daMay: 'Ngọc lục bảo', soMay: 6, ngheHop: 'Tài chính, ẩm thực, bất động sản' },
  { ten: 'Song Tử', kyHieu: '♊', chiSo: 2, batDau: [5, 21], nguyenTo: 'Khí', phamChat: 'Linh hoạt', hanhTinh: 'Thủy tinh', diemManh: 'Linh hoạt, giao tiếp, tò mò', diemYeu: 'Thiếu tập trung , hay đổi ý', mauMay: 'Vàng nhạt', daMay: 'Citrine', soMay: 5, ngheHop: 'Báo chí, giáo dục, truyền thông' },
  { ten: 'Cự Giải', kyHieu: '♋', chiSo: 3, batDau: [6, 21], nguyenTo: 'Nước', phamChat: 'Mở đầu', hanhTinh: 'Mặt Trăng', diemManh: 'Bao bọc, trực giác, trọng gia đình', diemYeu: 'Dễ tổn thương, ôm việc vào lòng', mauMay: 'Bạc, xanh dương nhạt', daMay: 'Ngọc trai', soMay: 2, ngheHop: 'Gia đình, nội thất, chăm sóc' },
  { ten: 'Sư Tử', kyHieu: '♌', chiSo: 4, batDau: [7, 23], nguyenTo: 'Lửa', phamChat: 'Cố định', hanhTinh: 'Mặt Trời', diemManh: 'Tự tin, ấm áp, lãnh đạo tự nhiên', diemYeu: 'Cần được ghi nhận, kiêu hãnh', mauMay: 'Vàng cam', daMay: 'Hổ phách', soMay: 1, ngheHop: 'Giải trí, giáo dục, quản lý' },
  { ten: 'Xử Nữ', kyHieu: '♍', chiSo: 5, batDau: [8, 23], nguyenTo: 'Đất', phamChat: 'Linh hoạt', hanhTinh: 'Thủy tinh', diemManh: 'Cẩn thận, phân tích, tận tâm', diemYeu: 'Lo lắng quá, cầu toàn', mauMay: 'Xanh đất', daMay: 'Sapphire', soMay: 3, ngheHop: 'Y tế, phân tích, quản lý chất lượng' },
  { ten: 'Thiên Bình', kyHieu: '♎', chiSo: 6, batDau: [9, 23], nguyenTo: 'Khí', phamChat: 'Mở đầu', hanhTinh: 'Kim tinh', diemManh: 'Hài hoà, ngoại giao, thẩm mỹ', diemYeu: 'Khó quyết, sợ mất lòng', mauMay: 'Hồng phấn', daMay: 'Opal', soMay: 6, ngheHop: 'Thiết kế, luật, quan hệ công chúng' },
  { ten: 'Bọ Cạp', kyHieu: '♏', chiSo: 7, batDau: [10, 23], nguyenTo: 'Nước', phamChat: 'Cố định', hanhTinh: 'Diêm Vương tinh', diemManh: 'Sâu sắc, bền chí, trực giác mạnh', diemYeu: 'Hay ngờ, khó buông quá khứ', mauMay: 'Đỏ rượu', daMay: 'Topaz', soMay: 8, ngheHop: 'Nghiên cứu, tài chính, tâm lý' },
  { ten: 'Nhân Mã', kyHieu: '♐', chiSo: 8, batDau: [11, 22], nguyenTo: 'Lửa', phamChat: 'Linh hoạt', hanhTinh: 'Mộc tinh', diemManh: 'Hào sảng, ham học, lạc quan', diemYeu: 'Thẳng ruột ngựa, thiếu kiên nhẫn', mauMay: 'Tím', daMay: 'Thạch anh tím', soMay: 3, ngheHop: 'Du lịch, giáo dục, xuất bản' },
  { ten: 'Ma Kết', kyHieu: '♑', chiSo: 9, batDau: [12, 22], nguyenTo: 'Đất', phamChat: 'Mở đầu', hanhTinh: 'Thổ tinh', diemManh: 'Kiên trì, kỷ luật, có trách nhiệm', diemYeu: 'Nghiêm khắc với mình, khó thư giãn', mauMay: 'Nâu, xám', daMay: 'Onyx', soMay: 10, ngheHop: 'Quản lý, luật, xây dựng hệ thống' },
];

/** Cung Mặt Trời theo ngày sinh dương lịch. */
export function layCungHoangDao(ngay: number, thang: number): TinhCung {
  const md = thang * 100 + ngay;
  let chon = TINH_CUNG[TINH_CUNG.length - 1]; // Ma Kết (quanh năm mới)
  for (const c of TINH_CUNG) {
    if (md >= c.batDau[0] * 100 + c.batDau[1]) chon = c;
  }
  return chon;
}

export interface PhaTrang {
  tuoiTrang: number; // ngày tuổi trăng 0–29.53
  doSang: number; // 0–1
  tenPha: string;
}

const TEN_PHA = [
  'Trăng mới',
  'Trăng lưỡi liềm đầu',
  'Bán nguyệt đầu',
  'Trăng khuyết đầu',
  'Trăng tròn',
  'Trăng khuyết cuối',
  'Bán nguyệt cuối',
  'Trăng lưỡi liềm cuối',
] as const;

const SYNODIC = 29.530588853;
const MOC_TRANG_MOI = Date.UTC(2000, 0, 6, 18, 14); // trăng mới chuẩn tham chiếu

/** Pha Trăng tại một thời điểm (xấp xỉ thiên văn, sai khác phút–giờ). */
export function phaTrang(taiThoiDiem: Date): PhaTrang {
  const tuoi =
    (((taiThoiDiem.getTime() - MOC_TRANG_MOI) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
  const goc = (2 * Math.PI * tuoi) / SYNODIC;
  const doSang = (1 - Math.cos(goc)) / 2;
  const idx = Math.round((tuoi / SYNODIC) * 8) % 8;
  return { tuoiTrang: tuoi, doSang, tenPha: TEN_PHA[idx] };
}

export interface MocLen {
  kinhDoHoangDao: number;
  cung: TinhCung;
  doTrongCung: number;
}

const DO_RAD = Math.PI / 180;
const RAD_DO = 180 / Math.PI;

function jdTuNgayUtc(d: Date): number {
  return d.getTime() / 86400000 + 2440587.5;
}

/**
 * Cung Mọc (Ascendant) xấp xỉ từ ngày sinh + giờ sinh địa phương +
 * kinh/vĩ độ nơi sinh. `utcOffsetPhut` lấy theo chế độ lịch sử nếu biết.
 */
export function tinhMocLen(dauVao: {
  ngayISO: string;
  gioPhut: string; // HH:MM giờ địa phương nơi sinh
  kinhDo: number;
  viDo: number;
  utcOffsetPhut?: number;
}): MocLen {
  const [y, m, dd] = dauVao.ngayISO.split('-').map(Number);
  const [hh, mm] = dauVao.gioPhut.split(':').map(Number);
  const offset = dauVao.utcOffsetPhut ?? 420;
  const utc = new Date(Date.UTC(y, m - 1, dd, hh, mm) - offset * 60000);
  const jd = jdTuNgayUtc(utc);
  // Giờ sao địa phương (GMST + kinh độ)
  let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0);
  gmst = ((gmst % 360) + 360) % 360;
  const lst = (((gmst + dauVao.kinhDo) % 360) + 360) % 360;
  const eps = 23.4393 * DO_RAD;
  const theta = lst * DO_RAD;
  const phi = dauVao.viDo * DO_RAD;
  // λ_mọc = atan2(cosθ, −(sinθ·cosε + tanφ·sinε)) — góc phần tư kiểu này
  // mới cho điểm mọc ở chân trời phía đông (kiểm chứng: lúc bình minh
  // λ_mọc ≈ kinh độ Mặt Trời; lúc trưa ≈ kinh độ Mặt Trời + 90°).
  const ascRad = Math.atan2(
    Math.cos(theta),
    -(Math.sin(theta) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)),
  );
  const kinhDo = (((ascRad * RAD_DO) % 360) + 360) % 360;
  const chiSo = Math.floor(kinhDo / 30) % 12;
  const cung = TINH_CUNG.find((c) => c.chiSo === chiSo) ?? TINH_CUNG[2];
  return { kinhDoHoangDao: kinhDo, cung, doTrongCung: kinhDo % 30 };
}

const CON_GIAP = [
  'Tý (Chuột)',
  'Sửu (Trâu)',
  'Dần (Hổ)',
  'Mão (Mèo/Thỏ)',
  'Thìn (Rồng)',
  'Tỵ (Rắn)',
  'Ngọ (Ngựa)',
  'Mùi (Dê)',
  'Thân (Khỉ)',
  'Dậu (Gà)',
  'Tuất (Chó)',
  'Hợi (Heo)',
] as const;

/** Con giáp theo NĂM ÂM (nên truyền năm âm đã quy đổi từ lichViet). */
export function conGiapTuNamAm(namAm: number): string {
  const idx = (((namAm - 4) % 12) + 12) % 12;
  return CON_GIAP[idx];
}
