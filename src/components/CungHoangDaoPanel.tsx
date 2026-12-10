import { useMemo, useState } from 'react';
import {
  conGiapTuNamAm,
  layCungHoangDao,
  phaTrang,
  tinhMocLen,
  TINH_CUNG,
} from '../lib/cungHoangDao';
import { utcOffsetPhut, vnSolar2Lunar } from '../lib/lichViet';
import { Card, Field, GhiChu, Pill, inputStyle } from './dp-ui';

interface CungHoangDaoPanelProps {
  macDinh?: { ngayISO: string; gioChi?: number; kinhDo?: number | null };
  onClose: () => void;
}

/** Giữa canh giờ địa chi (0=Tý…11=Hợi) → giờ đồng hồ xấp xỉ cho Cung Mọc. */
const GIO_GIUA_CANH = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

function fmtGio(gioChi: number): string {
  const g = GIO_GIUA_CANH[gioChi] ?? 6;
  return `${String(g).padStart(2, '0')}:00`;
}

export default function CungHoangDaoPanel({ macDinh, onClose }: CungHoangDaoPanelProps) {
  const [ngay, setNgay] = useState(macDinh?.ngayISO ?? '');
  const [gioPhut, setGioPhut] = useState(() =>
    macDinh?.gioChi !== undefined ? fmtGio(macDinh.gioChi) : '06:00',
  );
  const [kinhDo, setKinhDo] = useState(String(macDinh?.kinhDo ?? 105.85));
  const [viDo, setViDo] = useState('21.03');

  const hopLe = /^\d{4}-\d{2}-\d{2}$/.test(ngay) && !Number.isNaN(Date.parse(ngay));
  const kq = useMemo(() => {
    if (!hopLe) return null;
    const [y, m, d] = ngay.split('-').map(Number);
    const cung = layCungHoangDao(d, m);
    const trangSinh = phaTrang(new Date(y, m - 1, d, 12));
    const trangNay = phaTrang(new Date());
    let conGiap = '';
    try {
      conGiap = conGiapTuNamAm(vnSolar2Lunar(ngay).lunarYear);
    } catch {
      conGiap = '';
    }
    const lon = Number(kinhDo);
    const lat = Number(viDo);
    const moc =
      gioPhut && Number.isFinite(lon) && Number.isFinite(lat)
        ? tinhMocLen({
            ngayISO: ngay,
            gioPhut,
            kinhDo: lon,
            viDo: lat,
            utcOffsetPhut: utcOffsetPhut(ngay, 'khong-ro'),
          })
        : null;
    return { cung, trangSinh, trangNay, conGiap, moc };
  }, [ngay, gioPhut, kinhDo, viDo, hopLe]);

  const keTiep = kq ? TINH_CUNG[(TINH_CUNG.indexOf(kq.cung) + 1) % 12] : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <div>
            <h2>Cung Hoàng Đạo</h2>
            <p>Cung Mặt Trời, Cung Mọc, pha Trăng ngày sinh và con giáp âm lịch</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Đóng">✕</button>
        </header>

        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14 }}>
            <Field label="Ngày sinh dương lịch">
              <input type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Giờ sinh địa phương" hint="Để tính Cung Mọc (xấp xỉ)">
              <input type="time" value={gioPhut} onChange={(e) => setGioPhut(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Kinh độ nơi sinh">
              <input inputMode="decimal" value={kinhDo} onChange={(e) => setKinhDo(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Vĩ độ nơi sinh">
              <input inputMode="decimal" value={viDo} onChange={(e) => setViDo(e.target.value)} style={inputStyle} />
            </Field>
          </div>

          {!kq && (
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13.5 }}>
              Chọn ngày sinh để xem cung Hoàng Đạo. Nếu đã lập lá số Tử Vi, ngày sinh được điền sẵn từ lá số.
            </p>
          )}

          {kq && (
            <>
              <Card style={{ borderColor: 'var(--line-strong)', background: 'var(--gold-mo)', padding: 20 }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 52, lineHeight: 1, color: 'var(--gold)' }}>{kq.cung.kyHieu}</span>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--cream)', fontSize: 24 }}>{kq.cung.ten}</strong>
                      <Pill tone="gold">{kq.cung.nguyenTo} · {kq.cung.phamChat}</Pill>
                      {kq.conGiap && <Pill tone="blue">Con giáp: {kq.conGiap}</Pill>}
                    </div>
                    <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 13 }}>
                      Từ {kq.cung.batDau[1]}/{kq.cung.batDau[0]} đến trước {keTiep?.batDau[1]}/{keTiep?.batDau[0]} ·
                      Sao chiếu: {kq.cung.hanhTinh}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10, marginTop: 14 }}>
                  <p style={{ margin: 0, color: 'var(--text)', fontSize: 13.5, lineHeight: 1.65 }}>
                    <b style={{ color: 'var(--gold-2)' }}>Điểm mạnh:</b> {kq.cung.diemManh}
                  </p>
                  <p style={{ margin: 0, color: 'var(--text)', fontSize: 13.5, lineHeight: 1.65 }}>
                    <b style={{ color: 'var(--gold-2)' }}>Điểm yếu:</b> {kq.cung.diemYeu}
                  </p>
                  <p style={{ margin: 0, color: 'var(--text)', fontSize: 13.5, lineHeight: 1.65 }}>
                    <b style={{ color: 'var(--gold-2)' }}>Nghề hợp:</b> {kq.cung.ngheHop}
                  </p>
                  <p style={{ margin: 0, color: 'var(--text)', fontSize: 13.5, lineHeight: 1.65 }}>
                    <b style={{ color: 'var(--gold-2)' }}>Màu/Đá/Số may:</b> {kq.cung.mauMay} · {kq.cung.daMay} · {kq.cung.soMay}
                  </p>
                </div>
              </Card>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                <Card>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <strong style={{ color: 'var(--cream)', fontSize: 14 }}>Cung Mọc (Rising)</strong>
                    {kq.moc && <span style={{ color: 'var(--gold)', fontSize: 15 }}>{kq.moc.cung.kyHieu} {kq.moc.cung.ten}</span>}
                  </div>
                  {kq.moc ? (
                    <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 13, lineHeight: 1.65 }}>
                      Khoảng {kq.moc.kinhDoHoangDao.toFixed(0)}° hoàng đạo ({kq.moc.doTrongCung.toFixed(0)}° trong cung {kq.moc.cung.ten}).
                      Cung Mọc đổi cung mỗi ~2 giờ nên chỉ chính xác khi giờ sinh đúng — dùng để tham khảo, đừng xem là cố định nếu giờ sinh chỉ nhớ theo canh.
                    </p>
                  ) : (
                    <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 13 }}>Điền giờ sinh + toạ độ để tính.</p>
                  )}
                </Card>
                <Card>
                  <strong style={{ color: 'var(--cream)', fontSize: 14 }}>Pha Trăng</strong>
                  <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 13, lineHeight: 1.7 }}>
                    Ngày sinh: <b style={{ color: 'var(--text)' }}>{kq.trangSinh.tenPha}</b> (tuổi trăng {kq.trangSinh.tuoiTrang.toFixed(1)} ngày, sáng {Math.round(kq.trangSinh.doSang * 100)}%).
                    <br />
                    Hôm nay: <b style={{ color: 'var(--text)' }}>{kq.trangNay.tenPha}</b> ({Math.round(kq.trangNay.doSang * 100)}% sáng).
                  </p>
                </Card>
              </div>
            </>
          )}

          <GhiChu>
            Hệ nhiệt đới (tropical) phổ thông của phương Tây — khác hệ hằng tinh sidereal và khác Tử Vi Đẩu Số.
            Tính chất cung là khuôn mẫu văn hoá để tham khảo, không thay thế nhận xét cá nhân hay dữ liệu thật.
          </GhiChu>
        </div>
      </div>
    </div>
  );
}
