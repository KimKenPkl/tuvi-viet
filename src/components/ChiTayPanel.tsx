import { useRef, useState } from 'react';
import {
  TUYEN_BO_CHI_TAY,
  luanChiTay,
  type AnhChiTayMetrics,
  type BanTay,
  type DangBan,
  type DanhGiaDuong,
  type KetQuaChiTay,
  type NgonNoiBat,
} from '../lib/chiTay';
import { Card, Field, GhiChu, inputStyle } from './dp-ui';

interface ChiTayPanelProps {
  onClose: () => void;
}

type KhoaDuong = 'sinhMenh' | 'tamDao' | 'triTue' | 'dinhMenh';

const TEN_DUONG: Record<KhoaDuong, string> = {
  sinhMenh: 'Sinh Mệnh (đường đời/sức sống)',
  tamDao: 'Tâm Đạo (đường tình cảm)',
  triTue: 'Trí Tuệ (đường đầu óc)',
  dinhMenh: 'Định Mệnh (đường sự nghiệp)',
};

const MAC_DINH: DanhGiaDuong = { doDai: 'vua', doSau: 'vua', dutDoan: false };

/** Xử lý ảnh bàn tay trong máy: đo sáng/nét + tạo ảnh tăng đường vân bằng Sobel. */
async function xuLyAnh(file: File): Promise<{
  anhGocUrl: string;
  anhVanUrl: string;
  metrics: AnhChiTayMetrics;
}> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Không đọc được ảnh'));
    img.src = url;
  });
  const scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Trình duyệt không hỗ trợ canvas');
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Grayscale + thống kê
  const gray = new Float32Array(w * h);
  let tong = 0;
  for (let i = 0; i < w * h; i++) {
    const g = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    gray[i] = g;
    tong += g;
  }
  const trungBinh = tong / (w * h);
  let phuongSai = 0;
  // Histogram để tìm ngưỡng căng tương phản 2%–98%
  const hist = new Uint32Array(256);
  for (let i = 0; i < w * h; i++) hist[Math.round(gray[i])]++;
  for (let i = 0; i < w * h; i++) phuongSai += (gray[i] - trungBinh) ** 2;
  const doTuongPhan = Math.sqrt(phuongSai / (w * h));
  let cum = 0;
  let lo = 0;
  let hi = 255;
  const nguongLo = (w * h) * 0.02;
  const nguongHi = (w * h) * 0.98;
  for (let v = 0; v < 256; v++) {
    cum += hist[v];
    if (cum <= nguongLo) lo = v;
    if (cum <= nguongHi) hi = v;
  }
  if (hi <= lo + 5) {
    lo = 0;
    hi = 255;
  }

  // Cạnh Sobel
  const canh = new Float32Array(w * h);
  let tongCanh = 0;
  let demCanhRo = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx =
        -gray[i - w - 1] - 2 * gray[i - 1] - gray[i + w - 1] +
        gray[i - w + 1] + 2 * gray[i + 1] + gray[i + w + 1];
      const gy =
        -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] +
        gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1];
      const mag = Math.min(255, Math.abs(gx) + Math.abs(gy));
      canh[i] = mag;
      tongCanh += mag;
      if (mag > 80) demCanhRo++;
    }
  }
  const metrics: AnhChiTayMetrics = {
    doSang: trungBinh,
    doTuongPhan,
    doNetKe: tongCanh / (w * h),
    matDoVan: (demCanhRo / (w * h)) * 100,
  };

  // Ảnh tăng đường vân: xám đã căng tương phản, trừ đậm ở chỗ có cạnh
  const out = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const stretched = Math.max(0, Math.min(255, ((gray[i] - lo) / (hi - lo)) * 255));
    const v = Math.max(0, stretched - canh[i] * 0.55);
    out.data[i * 4] = v;
    out.data[i * 4 + 1] = v;
    out.data[i * 4 + 2] = v;
    out.data[i * 4 + 3] = 255;
  }
  const canvasVan = document.createElement('canvas');
  canvasVan.width = w;
  canvasVan.height = h;
  canvasVan.getContext('2d')?.putImageData(out, 0, 0);
  URL.revokeObjectURL(url);
  return {
    anhGocUrl: canvas.toDataURL('image/jpeg', 0.9),
    anhVanUrl: canvasVan.toDataURL('image/jpeg', 0.9),
    metrics,
  };
}

function ChonBaMuc({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
        <option value="ngan">Ngắn</option>
        <option value="vua">Vừa</option>
        <option value="dai">Dài</option>
      </select>
    </Field>
  );
}

export default function ChiTayPanel({ onClose }: ChiTayPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [anhGocUrl, setAnhGocUrl] = useState('');
  const [anhVanUrl, setAnhVanUrl] = useState('');
  const [metrics, setMetrics] = useState<AnhChiTayMetrics | null>(null);
  const [xemVan, setXemVan] = useState(true);
  const [loiAnh, setLoiAnh] = useState('');
  const [dangXuLy, setDangXuLy] = useState(false);

  const [banTay, setBanTay] = useState<BanTay>('phai');
  const [dangBan, setDangBan] = useState<DangBan>('vuong');
  const [ngonNoiBat, setNgonNoiBat] = useState<Exclude<NgonNoiBat, null> | ''>('giua');
  const [cacDuong, setCacDuong] = useState<Record<KhoaDuong, DanhGiaDuong>>({
    sinhMenh: { ...MAC_DINH },
    tamDao: { ...MAC_DINH },
    triTue: { ...MAC_DINH },
    dinhMenh: { ...MAC_DINH },
  });
  const [kq, setKq] = useState<KetQuaChiTay | null>(null);

  const datDuong = (khoa: KhoaDuong) => (phan: Partial<DanhGiaDuong>) => {
    setCacDuong((truoc) => ({ ...truoc, [khoa]: { ...truoc[khoa], ...phan } }));
    setKq(null);
  };

  async function khiChonAnh(file: File | undefined) {
    if (!file) return;
    setLoiAnh('');
    setKq(null);
    setDangXuLy(true);
    try {
      const r = await xuLyAnh(file);
      setAnhGocUrl(r.anhGocUrl);
      setAnhVanUrl(r.anhVanUrl);
      setMetrics(r.metrics);
      setXemVan(true);
    } catch {
      setLoiAnh('Không xử lý được ảnh này. Hãy thử ảnh JPG/PNG chụp rõ lòng bàn tay.');
    } finally {
      setDangXuLy(false);
    }
  }

  function xemLuan() {
    setKq(
      luanChiTay({
        banTay,
        sinhMenh: cacDuong.sinhMenh,
        tamDao: cacDuong.tamDao,
        triTue: cacDuong.triTue,
        dinhMenh: cacDuong.dinhMenh,
        dangBan,
        ngonNoiBat: ngonNoiBat || null,
        anh: metrics ?? undefined,
      }),
    );
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <div>
            <h2>Xem chỉ tay</h2>
            <p>Chụp lòng bàn tay — tăng rõ đường vân ngay trên máy, rồi tự chấm 4 đường chính</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Đóng">✕</button>
        </header>

        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            style={{ display: 'none' }}
            onChange={(e) => void khiChonAnh(e.target.files?.[0])}
          />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn-primary" onClick={() => inputRef.current?.click()}>
              📷 Chụp / chọn ảnh lòng bàn tay
            </button>
            {anhVanUrl && (
              <>
                <button type="button" className={xemVan ? 'btn-primary' : 'btn-ghost'} onClick={() => setXemVan(true)}>
                  Tăng đường vân
                </button>
                <button type="button" className={!xemVan ? 'btn-primary' : 'btn-ghost'} onClick={() => setXemVan(false)}>
                  Ảnh gốc
                </button>
              </>
            )}
          </div>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 12.5, lineHeight: 1.6 }}>
            Mẹo chụp: đặt lòng bàn tay dưới ánh sáng vừa, xòe căng các ngón, dùng camera sau (ảnh camera trước có thể bị lật gương).
            Ảnh chỉ ở trong máy bạn — không tải lên máy chủ nào.
          </p>
          {dangXuLy && <p style={{ margin: 0, color: 'var(--muted)' }}>Đang tăng độ nét đường vân…</p>}
          {loiAnh && <p style={{ margin: 0, color: 'var(--red)', fontSize: 13 }}>{loiAnh}</p>}

          {(anhVanUrl || anhGocUrl) && (
            <div>
              <img
                src={xemVan ? anhVanUrl : anhGocUrl}
                alt="Ảnh lòng bàn tay đã xử lý"
                style={{ width: '100%', maxHeight: 420, objectFit: 'contain', borderRadius: 12, border: '1px solid var(--line)', background: '#000' }}
              />
              {metrics && (
                <p style={{ margin: '8px 0 0', color: 'var(--muted-2)', fontSize: 12 }}>
                  Độ sáng TB {metrics.doSang.toFixed(0)}/255 · Tương phản {metrics.doTuongPhan.toFixed(0)} · Độ nét cạnh {metrics.doNetKe.toFixed(1)} · Mật độ vân {metrics.matDoVan.toFixed(1)}%
                </p>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
            <Field label="Bàn tay xem">
              <select value={banTay} onChange={(e) => setBanTay(e.target.value as BanTay)} style={inputStyle}>
                <option value="phai">Phải (tay chủ đạo)</option>
                <option value="trai">Trái</option>
              </select>
            </Field>
            <Field label="Dạng lòng bàn tay">
              <select value={dangBan} onChange={(e) => setDangBan(e.target.value as DangBan)} style={inputStyle}>
                <option value="vuong">Vuông — bề ngang rõ</option>
                <option value="dai">Dài — dài hơn rộng</option>
                <option value="tron">Tròn đầy, cân đối</option>
              </select>
            </Field>
            <Field label="Ngón nổi bật nhất">
              <select value={ngonNoiBat} onChange={(e) => setNgonNoiBat(e.target.value as typeof ngonNoiBat)} style={inputStyle}>
                <option value="">Không rõ</option>
                <option value="tro">Ngón trỏ</option>
                <option value="giua">Ngón giữa</option>
                <option value="nhan">Ngón áp út</option>
                <option value="ut">Ngón út</option>
              </select>
            </Field>
          </div>

          {(Object.keys(TEN_DUONG) as KhoaDuong[]).map((khoa) => (
            <Card key={khoa}>
              <strong style={{ color: 'var(--cream)', fontSize: 14 }}>{TEN_DUONG[khoa]}</strong>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginTop: 10 }}>
                <ChonBaMuc
                  label="Độ dài"
                  value={cacDuong[khoa].doDai}
                  onChange={(v) => datDuong(khoa)({ doDai: v as DanhGiaDuong['doDai'] })}
                />
                <Field label="Độ sâu / đậm nét">
                  <select
                    value={cacDuong[khoa].doSau}
                    onChange={(e) => datDuong(khoa)({ doSau: e.target.value as DanhGiaDuong['doSau'] })}
                    style={inputStyle}
                  >
                    <option value="mo">Mờ</option>
                    <option value="vua">Vừa</option>
                    <option value="sau">Sâu, rõ</option>
                  </select>
                </Field>
                <Field label="Đứt đoạn / nhòe giữa đường?">
                  <select
                    value={cacDuong[khoa].dutDoan ? 'co' : 'khong'}
                    onChange={(e) => datDuong(khoa)({ dutDoan: e.target.value === 'co' })}
                    style={inputStyle}
                  >
                    <option value="khong">Không — liền mạch</option>
                    <option value="co">Có đứt/nhòe</option>
                  </select>
                </Field>
              </div>
            </Card>
          ))}

          <button type="button" className="btn-primary" onClick={xemLuan} style={{ alignSelf: 'flex-start' }}>
            ✋ Xem luận chỉ tay
          </button>

          {kq && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {kq.canhBaoAnh.length > 0 && (
                <Card>
                  <strong style={{ color: 'var(--cream)', fontSize: 14 }}>Về ảnh vừa chụp</strong>
                  {kq.canhBaoAnh.map((c) => (
                    <p key={c} style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 13, lineHeight: 1.65 }}>• {c}</p>
                  ))}
                </Card>
              )}
              <Card>
                <strong style={{ color: 'var(--gold-2)', fontSize: 15 }}>Tổng quan</strong>
                {kq.tongQuan.map((c) => (
                  <p key={c} style={{ margin: '6px 0 0', color: 'var(--text)', fontSize: 13.5, lineHeight: 1.7 }}>{c}</p>
                ))}
              </Card>
              {kq.cacDuong.map((d) => (
                <Card key={d.ten}>
                  <strong style={{ color: 'var(--cream)', fontSize: 14 }}>Đường {d.ten}</strong>
                  {d.nhanXet.map((c) => (
                    <p key={c} style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 13.5, lineHeight: 1.7 }}>• {c}</p>
                  ))}
                </Card>
              ))}
            </div>
          )}

          <GhiChu>{TUYEN_BO_CHI_TAY}</GhiChu>
        </div>
      </div>
    </div>
  );
}
