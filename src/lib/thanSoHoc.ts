/**
 * Thần số học Pythagoras (phiên bản tiếng Việt).
 *
 * Quy tắc chuẩn quốc tế hay dùng: mỗi chữ cái quy về số 1–9 theo bảng
 * Pythagoras, tên được bỏ dấu tiếng Việt trước khi tính (Đ→D, Ă→A…).
 * Số được rút gọn bằng cộng dồn chữ số, giữ lại 11 / 22 / 33 làm "số chủ".
 *
 * Các số chính:
 *  - Đường đời (Life Path): từ ngày sinh — rút gọn tháng, ngày, năm
 *    riêng rồi mới cộng lại (cách tính Pythagoras chuẩn).
 *  - Số sứ mệnh (Destiny/Expression): toàn bộ họ tên khai sinh.
 *  - Số linh hồn (Soul Urge): chỉ nguyên âm — động lực bên trong.
 *  - Số nhân cách (Personality): chỉ phụ âm — cách người khác nhìn vào.
 *  - Chu kỳ cá nhân: năm/tháng/ngày cá nhân cho ngày đang xem.
 *
 * Nội dung luận giải dưới đây là diễn giải văn hoá đại chúng để tham
 * khảo, không phải khẳng định khoa học về tính cách hay số phận.
 */

export interface KetQuaSo {
  /** Tổng gốc trước rút gọn (nguyên âm/phụ âm/toàn tên) */
  tongGoc: number;
  /** Số sau rút gọn, có thể là 11/22/33 nếu giữ số chủ */
  soChu: number;
  /** Gốc 1–9 (11→2, 22→4, 33→6) */
  goc: number;
  laSoChu: boolean;
}

export interface ChuKyCaNhan {
  namCaNhan: number;
  thangCaNhan: number;
  ngayCaNhan: number;
}

export interface ThanSoHocDayDu {
  duongDoi: KetQuaSo & { cacThanhPhan: [number, number, number] };
  suMenh: KetQuaSo;
  linhHon: KetQuaSo;
  nhanCach: KetQuaSo;
  ngaySinh: KetQuaSo;
  chuKy: ChuKyCaNhan;
}

const BANG_PYTHAGORE: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const NGUYEN_AM = new Set(['A', 'E', 'I', 'O', 'U']);
const SO_CHU = new Set([11, 22, 33]);

/** Bỏ dấu tiếng Việt, Đ→D, chuyển hoa, giữ chữ/số/khoảng trắng. */
export function chuanHoaTen(ten: string): string {
  return ten
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tongChuSo(n: number): number {
  let s = 0;
  let x = Math.abs(n);
  while (x > 0) {
    s += x % 10;
    x = Math.floor(x / 10);
  }
  return s;
}

/** Gốc 1–9 của một số (0 giữ nguyên 0). */
export function gocSo(n: number): number {
  let x = n;
  while (x > 9) x = tongChuSo(x);
  return x;
}

/** Rút gọn giữ số chủ 11/22/33. */
export function rutGon(n: number): KetQuaSo {
  let x = n;
  while (x > 9 && !SO_CHU.has(x)) x = tongChuSo(x);
  return { tongGoc: n, soChu: x, goc: gocSo(x), laSoChu: SO_CHU.has(x) };
}

export type LoaiTen = 'day-du' | 'nguyen-am' | 'phu-am';

/** Tính số từ họ tên theo từng loại chữ. */
export function soTuTen(ten: string, loai: LoaiTen): KetQuaSo {
  const chuan = chuanHoaTen(ten);
  let tong = 0;
  for (const ch of chuan) {
    const giaTri = BANG_PYTHAGORE[ch];
    if (giaTri === undefined) continue;
    const laNguyenAm = NGUYEN_AM.has(ch);
    if (loai === 'nguyen-am' && !laNguyenAm) continue;
    if (loai === 'phu-am' && laNguyenAm) continue;
    tong += giaTri;
  }
  return rutGon(tong);
}

function tachNgay(iso: string): [number, number, number] {
  const [y, m, d] = iso.split('-').map(Number);
  return [y, m, d];
}

/**
 * Số đường đời: rút từng thành phần (tháng / ngày / năm) về gốc 1–9,
 * cộng lại, rồi rút gọn lần cuối (giữ 11/22/33).
 */
export function soDuongDoi(isoNgaySinh: string): KetQuaSo & { cacThanhPhan: [number, number, number] } {
  const [y, m, d] = tachNgay(isoNgaySinh);
  const thanhPhan: [number, number, number] = [
    gocSo(m),
    gocSo(d),
    gocSo(tongChuSo(tongChuSo(y))),
  ];
  const tong = thanhPhan[0] + thanhPhan[1] + thanhPhan[2];
  return { ...rutGon(tong), cacThanhPhan: thanhPhan };
}

/** Số ngày sinh (ngày trong tháng rút gọn, giữ số chủ). */
export function soNgaySinh(isoNgaySinh: string): KetQuaSo {
  const [, , d] = tachNgay(isoNgaySinh);
  return rutGon(d);
}

/** Chu kỳ cá nhân cho một ngày xem (mặc định hôm nay). */
export function chuKyCaNhan(
  isoNgaySinh: string,
  isoHomNay: string = new Date().toISOString().slice(0, 10),
): ChuKyCaNhan {
  const [, ms, ds] = tachNgay(isoNgaySinh);
  const gocThangSinh = gocSo(ms);
  const gocNgaySinh = gocSo(ds);
  const [yNay, mNay, dNay] = tachNgay(isoHomNay);
  const nam = gocSo(gocThangSinh + gocNgaySinh + gocSo(tongChuSo(yNay)));
  const thang = gocSo(nam + gocSo(mNay));
  const ngay = gocSo(thang + gocSo(dNay));
  return { namCaNhan: nam, thangCaNhan: thang, ngayCaNhan: ngay };
}

/** Lập trọn bộ thần số học từ họ tên + ngày sinh dương lịch. */
export function lapThanSoHoc(dauVao: {
  ten: string;
  ngaySinh: string;
  homNay?: string;
}): ThanSoHocDayDu {
  return {
    duongDoi: soDuongDoi(dauVao.ngaySinh),
    suMenh: soTuTen(dauVao.ten, 'day-du'),
    linhHon: soTuTen(dauVao.ten, 'nguyen-am'),
    nhanCach: soTuTen(dauVao.ten, 'phu-am'),
    ngaySinh: soNgaySinh(dauVao.ngaySinh),
    chuKy: chuKyCaNhan(dauVao.ngaySinh, dauVao.homNay),
  };
}

export interface YNghiaSo {
  ten: string;
  tuKhoa: string;
  moTa: string;
}

/** Diễn giải ngắn gọn gốc theo trường phái Pythagoras đại chúng. */
export const Y_NGHIA_SO: Record<number, YNghiaSo> = {
  1: {
    ten: 'Số 1',
    tuKhoa: 'Tiên phong · độc lập · dẫn đầu',
    moTa: 'Thiên về tự lập và mở đường. Hợp việc cần quyết đoán, đứng mũi chịu sào; cần tránh khép mình quá lâu và để thắng thua chi phối giá trị bản thân.',
  },
  2: {
    ten: 'Số 2',
    tuKhoa: 'Hòa hợp · nhạy cảm · hợp tác',
    moTa: 'Thiên về kết nối và dung hoà. Mạnh ở khả năng lắng nghe và làm việc nhóm; cần tránh ôm hết cảm xúc vào mình và tuỳ thuộc quá nhiều vào người khác.',
  },
  3: {
    ten: 'Số 3',
    tuKhoa: 'Sáng tạo · giao tiếp · biểu cảm',
    moTa: 'Thiên về ngôn ngữ, nghệ thuật và lan toả năng lượng. Hợp công việc sáng tạo; cần tránh nói nhiều làm ít và thiếu kiên trì khi cảm hứng qua đi.',
  },
  4: {
    ten: 'Số 4',
    tuKhoa: 'Ổn định · kỷ luật · thực tế',
    moTa: 'Thiên về nền móng, quy trình và độtin cậy. Hợp việc cần bền bỉ, tổ chức; cần tránh cứng nhắc và ngại thay đổi khi tình huống đã khác.',
  },
  5: {
    ten: 'Số 5',
    tuKhoa: 'Tự do · trải nghiệm · linh hoạt',
    moTa: 'Thiên về khám phá và thay đổi. Năng lượng mạnh khi được di chuyển, học điều mới; cần tránh chạy theo mới lạ mà thiếu điểm dừng và cam kết.',
  },
  6: {
    ten: 'Số 6',
    tuKhoa: 'Trách nhiệm · chăm sóc · hài hòa',
    moTa: 'Thiên về gia đình, cộng đồng và cái đẹp có trật tự. Hợp vai trò gánh vác; cần tránh ôm đồm việc của người khác và ôm kỳ vọng hoàn hảo.',
  },
  7: {
    ten: 'Số 7',
    tuKhoa: 'Phân tích · trực giác · chiều sâu',
    moTa: 'Thiên về nghiên cứu, suy ngẫm và khám phá bản chất. Hợp học thuật, công nghệ; cần tránh khép kín quá lâu và đa nghi với điều chưa biết.',
  },
  8: {
    ten: 'Số 8',
    tuKhoa: 'Thành tựu · vật chất · quản trị',
    moTa: 'Thiên về kết quả đo đếm được, tài chính và điều hành. Cần cân bằng tham vọng với sức khoẻ, gia đình để thành tựu không đổi bằng kiệt sức.',
  },
  9: {
    ten: 'Số 9',
    tuKhoa: 'Nhân ái · tầm nhìn · buông bỏ',
    moTa: 'Thiên về chia sẻ, bao dung và góc nhìn lớn. Hợp giáo dục, cộng đồng, nghệ thuật; cần học đóng lại chu kỳ cũ thay vì ôm mãi quá khứ.',
  },
  11: {
    ten: 'Số 11 (số chủ)',
    tuKhoa: 'Trực giác · truyền cảm hứng',
    moTa: 'Gốc của số 2 nhưng rung động mạnh hơn: nhạy bén, dễ truyền lửa cho người khác. Áp lực là phải biến trực giác thành hành động cụ thể, tránh lo âu thừa.',
  },
  22: {
    ten: 'Số 22 (số chủ)',
    tuKhoa: 'Kiến tạo lớn · tầm nhìn thực tế',
    moTa: 'Gốc của số 4 với quy mô lớn: biến ý tưởng thành công trình. Cần chia nhỏ mục tiêu và xây hệ thống, tránh tham đồ lớn mà nôn nóng.',
  },
  33: {
    ten: 'Số 33 (số chủ)',
    tuKhoa: 'Phụng sự · nâng đỡ',
    moTa: 'Gốc của số 6 ở mức sâu nhất: năng lượng chăm sóc, dạy dỗ và nâng đỡ tập thể. Cần giữ ranh giới lành mạnh để không kiệt sức vì người khác.',
  },
};

/** Tra cứu ý nghĩa theo số chủ hiện tại (ưu tiên 11/22/33, không thì gốc). */
export function yNghiaCuaSo(kq: KetQuaSo): YNghiaSo {
  return Y_NGHIA_SO[kq.soChu] ?? Y_NGHIA_SO[kq.goc];
}
