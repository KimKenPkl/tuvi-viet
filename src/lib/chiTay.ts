/**
 * Xem chỉ tay (đọc bàn tay theo văn hoá tướng số Á Đông) — bản giải trí.
 *
 * Thiết kế trung thực cho tính năng chụp ảnh:
 *  - Ảnh được xử lý NGAY TRONG MÁY (canvas): tăng tương phản, lọc cạnh
 *    Sobel để lộ đường vân, đo độ sáng/tương phản/độ nét. Các chỉ số này
 *    chỉ đánh giá CHẤT LƯỢNG ẢNH, không tự "đọc số phận" từ ảnh.
 *  - Luận giải chạy trên các đường chỉ mà NGƯỜI DÙNG tự quan sát và
 *    chấm trên ảnh đã tăng rõ (độ dài/độ sâu/đứt đoạn của 4 đường chính),
 *    cộng hình dạng bàn tay và ngón tay nổi bật.
 *  - Toàn bộ diễn giải là khuôn mẫu văn hoá tướng số để tham khảo/giải
 *    trí, không phải khoa học, chẩn đoán y tế hay dự đoán chắc chắn.
 */

export type BanTay = 'trai' | 'phai';
export type DoDai = 'ngan' | 'vua' | 'dai';
export type DoSau = 'mo' | 'vua' | 'sau';
export type DangBan = 'vuong' | 'dai' | 'tron';
export type NgonNoiBat = 'tro' | 'giua' | 'nhan' | 'ut' | null;

export interface DanhGiaDuong {
  doDai: DoDai;
  doSau: DoSau;
  dutDoan: boolean;
}

export interface AnhChiTayMetrics {
  doSang: number; // trung bình 0–255
  doTuongPhan: number; // độ lệch chuẩn 0–~130
  doNetKe: number; // trung bình độ lớn cạnh Sobel 0–255
  matDoVan: number; // % pixel có cạnh rõ 0–100
}

export interface DauVaoChiTay {
  banTay: BanTay;
  sinhMenh: DanhGiaDuong;
  tamDao: DanhGiaDuong;
  triTue: DanhGiaDuong;
  dinhMenh: DanhGiaDuong;
  dangBan: DangBan;
  ngonNoiBat: NgonNoiBat;
  anh?: AnhChiTayMetrics;
}

export interface KetQuaDuong {
  ten: string;
  nhanXet: string[];
}

export interface KetQuaChiTay {
  cacDuong: KetQuaDuong[];
  dangBan: string;
  ngonNoiBat: string;
  tongQuan: string[];
  canhBaoAnh: string[];
}

export const TUYEN_BO_CHI_TAY =
  'Xem chỉ tay là nét văn hoá tướng số để tham khảo và giải trí — không phải khoa học, không chẩn đoán bệnh, không khẳng định tương lai. Đừng dùng để quyết định việc lớn; hãy quyết bằng dữ kiện thật. Ảnh chỉ xử lý trong máy bạn, không gửi đi đâu cả.';

const MOTA_DO_DAI: Record<string, Record<DoDai, string>> = {
  'Sinh Mệnh': {
    ngan: 'đường Sinh Mệnh ngắn — theo lối đọc truyền thống, người này đi nhanh vào trọng tâm, hâm nóng nhanh nhưng cần tự nhắc nghỉ ngơi đúng lúc',
    vua: 'đường Sinh Mệnh độ dài vừa — nhịp sống đều, thiên về bền bỉ hơn là bùng nổ',
    dai: 'đường Sinh Mệnh dài — truyền thống xem là dấu hiệu sức bền, càng về sau càng vững',
  },
  'Tâm Đạo': {
    ngan: 'đường Tâm Đạo ngắn — cảm xúc rõ ràng, thẳng thắn trong tình cảm, ít vòng vo',
    vua: 'đường Tâm Đạo vừa — tình cảm cân bằng giữa lý trí và cảm xúc',
    dai: 'đường Tâm Đạo dài — sâu sắc, trọng tình, dễ đặt cảm xúc của người thương lên cao',
  },
  'Trí Tuệ': {
    ngan: 'đường Trí Tuệ ngắn — suy nghĩ nhanh, quyết đoán, hợp việc cần phản ứng kịp thời',
    vua: 'đường Trí Tuệ vừa — cân bằng giữa trực giác và lập luận',
    dai: 'đường Trí Tuệ dài — thiên về suy ngẫm sâu, hợp nghiên cứu, phân tích dài hơi',
  },
  'Định Mệnh': {
    ngan: 'đường Định Mệnh ngắn hoặc mờ ở đầu — sự nghiệp thường mở đường chậm hơn bạn bè cùng trang lứa, càng có tuổi càng rõ hướng',
    vua: 'đường Định Mệnh vừa — đường nghề nghiệp hình thành dần qua va chạm thực tế',
    dai: 'đường Định Mệnh dài và rõ — truyền thống xem là dấu hiệu tự lập nghề nghiệp sớm, có chí hướng riêng',
  },
};

const MOTA_DO_SAU: Record<string, Record<DoSau, string>> = {
  'Sinh Mệnh': {
    mo: 'nét mờ cho thấy giai đoạn này dễ mệt mỏi, nên chăm giấc ngủ và vận động',
    vua: 'độ sâu vừa phải — thể trạng và tinh thần ở mức ổn định',
    sau: 'đường khắc sâu — sung sức, ý chí mạnh, khó bỏ ngang việc đã chọn',
  },
  'Tâm Đạo': {
    mo: 'nét mờ — tình cảm đang ở giai đoạn thăm dò, chưa đặt hết',
    vua: 'độ sâu vừa — cảm xúc ổn định, tin cậy được',
    sau: 'đường sâu — tình cảm mãnh liệt, một khi đã thương là hết lòng',
  },
  'Trí Tuệ': {
    mo: 'nét mờ — đầu óc dễ phân tâm, nên ghi việc ra giấy thay vì nhớ trong đầu',
    vua: 'độ sâu vừa — tập trung tốt khi có mục tiêu rõ',
    sau: 'khắc sâu — tập trung cao, nhớ lâu, hợp đào sâu chuyên môn',
  },
  'Định Mệnh': {
    mo: 'nét còn mờ — hướng nghề nghiệp chưa thật rõ, là chuyện bình thường của giai đoạn khám phá',
    vua: 'nét vừa — đã định hình hướng đi, cần thêm thời gian thực chứng',
    sau: 'đường rõ nét — định hướng nghề nghiệp vững, ít lung lay bởi lời ra tiếng vào',
  },
};

const NHAN_XET_DUT_DOAN: Record<string, string> = {
  'Sinh Mệnh': 'Có đoạn đứt/nhòe: truyền thống đọc là quãng chuyển đổi sức khoẻ — lưu ý sinh hoạt đều đặn, khám sức khoẻ định kỳ thay vì đoán bệnh qua tay.',
  'Tâm Đạo': 'Có đoạn đứt: quãng tình cảm dễ hiểu lầm, nên nói rõ điều mình cần thay vì chờ đối phương tự hiểu.',
  'Trí Tuệ': 'Có đoạn đứt: giai đoạn đổi cách nghĩ, học lại từ đầu — xem đó là cơ hội làm mới kiến thức.',
  'Định Mệnh': 'Có đoạn đứt: nghề nghiệp dễ có bước ngoặt giữa chừng — chuẩn bị kỹ năng dự phòng luôn hữu ích.',
};

function nhanXetDuong(ten: string, dg: DanhGiaDuong): KetQuaDuong {
  const nhanXet: string[] = [
    `Độ dài: ${MOTA_DO_DAI[ten][dg.doDai]}.`,
    `Độ sâu: ${MOTA_DO_SAU[ten][dg.doSau]}.`,
  ];
  if (dg.dutDoan) nhanXet.push(NHAN_XET_DUT_DOAN[ten]);
  return { ten, nhanXet };
}

const DIEN_GIAI_DANG_BAN: Record<DangBan, string> = {
  vuong:
    'Lòng bàn tay vuông (rộng ngang, góc rõ): truyền thống xếp vào nhóm thực tế, làm việc có hệ thống, hợp nghề cần độ chính xác và cam kết lâu dài.',
  dai: 'Lòng bàn tay dài (dài hơn rộng): nhóm thiên về cảm nhận và trực giác, nhạy với bầu không khí, hợp việc sáng tạo và con người.',
  tron:
    'Lòng bàn tay tròn đầy, thịt chắc: nhóm cân bằng, hoà hợp, khả năng thích ứng tốt trong môi trường mới.',
};

const DIEN_GIAI_NGON: Record<Exclude<NgonNoiBat, null>, string> = {
  tro: 'Ngón trỏ nổi bật nhất: tính chủ động và tham vọng dẫn đầu cao, thích tự quyết định.',
  giua: 'Ngón giữa nổi bật nhất: tập trung, trách nhiệm, thường là người có kỷ luật nhất nhóm.',
  nhan: 'Ngón áp út nổi bật nhất: thiên nghệ thuật, thẩm mỹ và cảm xúc, trọng tình cảm.',
  ut: 'Ngón út nổi bật nhất: giao tiếp khéo, hoạt ngôn, hợp thương lượng và ngoại giao.',
};

export function danhGiaChatLuongAnh(m: AnhChiTayMetrics): string[] {
  const canhBao: string[] = [];
  if (m.doSang < 60) {
    canhBao.push(
      'Ảnh khá tối (độ sáng trung bình thấp) — hãy chụp nơi đủ sáng, tránh ngược sáng để đường chỉ không bị chìm.',
    );
  }
  if (m.doSang > 200) {
    canhBao.push(
      'Ảnh hơi cháy sáng — giảm sáng màn hình/camera hoặc chụp chỗ dịu sáng hơn để vân tay không bị xoá trắng.',
    );
  }
  if (m.doNetKe < 12) {
    canhBao.push(
      'Độ nét cạnh thấp — có thể do ảnh mờ/rung tay. Hãy đặt máy vững, chụp gần lòng bàn tay và lau ống kính.',
    );
  }
  if (m.matDoVan < 4) {
    canhBao.push(
      'Mật độ đường vân phát hiện được rất thấp — thử xòe căng lòng bàn tay hướng về camera và bật chế độ "Tăng đường vân".',
    );
  }
  if (canhBao.length === 0) {
    canhBao.push(
      'Chất lượng ảnh đạt: sáng vừa, nét cạnh rõ. Bạn cứ yên tâm chấm 4 đường chỉ trên ảnh đã tăng rõ bên dưới.',
    );
  }
  return canhBao;
}

export function luanChiTay(dauVao: DauVaoChiTay): KetQuaChiTay {
  const cacDuong: KetQuaDuong[] = [
    nhanXetDuong('Sinh Mệnh', dauVao.sinhMenh),
    nhanXetDuong('Tâm Đạo', dauVao.tamDao),
    nhanXetDuong('Trí Tuệ', dauVao.triTue),
    nhanXetDuong('Định Mệnh', dauVao.dinhMenh),
  ];

  const tongQuan: string[] = [];
  tongQuan.push(
    dauVao.banTay === 'phai'
      ? 'Bạn đang xem BÀN TAY PHẢI — tay chủ đạo, truyền thống đọc là năng lực biểu hiện ra ngoài và những gì đã được rèn luyện.'
      : 'Bạn đang xem BÀN TAY TRÁI — tay còn lại, truyền thống đọc là tiềm năng sẵn có và nội lực bên trong, nhất là khi nó thuận tay.',
  );
  tongQuan.push(DIEN_GIAI_DANG_BAN[dauVao.dangBan]);
  if (dauVao.ngonNoiBat) tongQuan.push(DIEN_GIAI_NGON[dauVao.ngonNoiBat]);

  const soDuongSau =
    [dauVao.sinhMenh, dauVao.tamDao, dauVao.triTue, dauVao.dinhMenh].filter(
      (d) => d.doSau === 'sau',
    ).length;
  const soDut =
    [dauVao.sinhMenh, dauVao.tamDao, dauVao.triTue, dauVao.dinhMenh].filter(
      (d) => d.dutDoan,
    ).length;
  if (soDuongSau >= 3) {
    tongQuan.push(
      'Tổng thể nhiều đường khắc sâu: theo lối đọc này, bạn thuộc nhóm đã chạm và làm thật hơn là nói suông — việc gì đã quyết thường đi tới cùng.',
    );
  }
  if (soDut >= 2) {
    tongQuan.push(
      'Nhiều đường có đoạn đứt: đời dễ có vài bước ngoặt lớn — điểm mạnh là khả năng làm lại từ đầu, điểm cần giữ là tài chính dự phòng lúc chuyển hướng.',
    );
  }
  if (soDuongSau === 0 && soDut === 0) {
    tongQuan.push(
      'Các đường đều nét vừa và liền mạch: bức tranh điềm tĩnh, ít sóng gió lớn — trọng tâm là duy trì thói quen tốt thay vì tìm bước ngoặt.',
    );
  }

  return {
    cacDuong,
    dangBan: DIEN_GIAI_DANG_BAN[dauVao.dangBan],
    ngonNoiBat: dauVao.ngonNoiBat ? DIEN_GIAI_NGON[dauVao.ngonNoiBat] : '',
    tongQuan,
    canhBaoAnh: dauVao.anh ? danhGiaChatLuongAnh(dauVao.anh) : [],
  };
}
