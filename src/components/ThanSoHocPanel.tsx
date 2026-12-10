import { useMemo, useState } from 'react';
import { lapThanSoHoc, yNghiaCuaSo, type KetQuaSo } from '../lib/thanSoHoc';
import { Card, Field, GhiChu, Pill, inputStyle } from './dp-ui';

interface ThanSoHocPanelProps {
  macDinh?: { ten: string; ngayISO: string };
  onClose: () => void;
}

function TheSo({ tieuDe, kq, lon }: { tieuDe: string; kq: KetQuaSo; lon?: boolean }) {
  const yn = yNghiaCuaSo(kq);
  return (
    <Card style={lon ? { borderColor: 'var(--line-strong)', background: 'var(--gold-mo)' } : undefined}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <strong style={{ color: 'var(--cream)', fontSize: 14 }}>{tieuDe}</strong>
        <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {kq.laSoChu && <Pill tone="gold">Số chủ</Pill>}
          <span style={{ color: 'var(--gold)', fontWeight: 700, fontSize: lon ? 30 : 22 }}>{kq.soChu}</span>
        </span>
      </div>
      {yn && (
        <>
          <p style={{ margin: '6px 0 2px', color: 'var(--gold-2)', fontSize: 12.5, fontWeight: 600 }}>
            {yn.tuKhoa}
          </p>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13, lineHeight: 1.65 }}>{yn.moTa}</p>
        </>
      )}
      <p style={{ margin: '6px 0 0', color: 'var(--muted-2)', fontSize: 11.5 }}>
        Tổng gốc: {kq.tongGoc} · Gốc: {kq.goc}
      </p>
    </Card>
  );
}

export default function ThanSoHocPanel({ macDinh, onClose }: ThanSoHocPanelProps) {
  const [ten, setTen] = useState(macDinh?.ten ?? '');
  const [ngay, setNgay] = useState(macDinh?.ngayISO ?? '');
  const hopLe = /^\d{4}-\d{2}-\d{2}$/.test(ngay) && !Number.isNaN(Date.parse(ngay));
  const coTen = /[A-Za-zÀ-ỹĐđ]/.test(ten);
  const kq = useMemo(
    () => (hopLe ? lapThanSoHoc({ ten, ngaySinh: ngay }) : null),
    [ten, ngay, hopLe],
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <div>
            <h2>Thần số học</h2>
            <p>Đường đời, sứ mệnh, linh hồn và chu kỳ cá nhân theo trường phái Pythagoras</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Đóng">✕</button>
        </header>

        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <Field label="Họ và tên đầy đủ" hint="Tên khai sinh cho số sứ mệnh chính xác nhất">
              <input value={ten} onChange={(e) => setTen(e.target.value)} placeholder="Ví dụ: Nguyễn Văn An" style={inputStyle} />
            </Field>
            <Field label="Ngày sinh dương lịch">
              <input type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} style={inputStyle} />
            </Field>
          </div>

          {!kq && (
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13.5 }}>
              Chọn ngày sinh dương lịch để lập bộ số — tính ngay trên máy, không gửi dữ liệu đi đâu.
            </p>
          )}

          {kq && (
            <>
              <TheSo tieuDe="Số đường đời — bài học lớn của đời" kq={kq.duongDoi} lon />
              <p style={{ margin: 0, color: 'var(--muted-2)', fontSize: 12 }}>
                Cách tính: tháng {kq.duongDoi.cacThanhPhan[0]} + ngày {kq.duongDoi.cacThanhPhan[1]} +
                năm {kq.duongDoi.cacThanhPhan[2]} = {kq.duongDoi.tongGoc}, rút gọn còn {kq.duongDoi.soChu}.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                <TheSo tieuDe="Số ngày sinh — năng khiếu sẵn có" kq={kq.ngaySinh} />
                {coTen && <TheSo tieuDe="Số sứ mệnh (toàn tên)" kq={kq.suMenh} />}
                {coTen && <TheSo tieuDe="Số linh hồn (nguyên âm)" kq={kq.linhHon} />}
                {coTen && <TheSo tieuDe="Số nhân cách (phụ âm)" kq={kq.nhanCach} />}
              </div>

              <section>
                <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>Chu kỳ cá nhân hôm nay</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                  {(
                    [
                      ['Năm cá nhân', kq.chuKy.namCaNhan],
                      ['Tháng cá nhân', kq.chuKy.thangCaNhan],
                      ['Ngày cá nhân', kq.chuKy.ngayCaNhan],
                    ] as const
                  ).map(([nhan, so]) => (
                    <Card key={nhan}>
                      <div style={{ color: 'var(--muted)', fontSize: 12 }}>{nhan}</div>
                      <div style={{ color: 'var(--gold)', fontSize: 28, fontWeight: 700 }}>{so}</div>
                      <div style={{ color: 'var(--muted)', fontSize: 12 }}>{yNghiaCuaSo({ tongGoc: so, soChu: so, goc: so, laSoChu: false })?.tuKhoa}</div>
                    </Card>
                  ))}
                </div>
              </section>
            </>
          )}

          <GhiChu>
            Thần số học là hệ diễn giải văn hoá đại chúng theo bảng chữ Pythagoras (tên tiếng Việt được bỏ dấu trước khi tính).
            Hãy dùng như một góc nhìn để tự suy ngẫm — không phải lời khuyên tài chính, nghề nghiệp hay y tế.
          </GhiChu>
        </div>
      </div>
    </div>
  );
}
