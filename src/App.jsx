import { useEffect, useRef, useState } from 'react';
import { soatVanBan, LoiFile, THU_TU_NHOM } from './soat/index.js';
import { CAN_CU, NGAY_CAP_NHAT, CHUA_SOAT } from './soat/quy-tac.js';

const NHAN = { loi: 'Lỗi', xem: 'Xem lại', dat: 'Đạt' };

export default function App() {
  const [kq, setKq] = useState(null);
  const [loi, setLoi] = useState('');
  const [keoTha, setKeoTha] = useState(false);
  const [anDat, setAnDat] = useState(false);
  const oChon = useRef(null);
  const vungKetQua = useRef(null);

  // Soát xong thì cuộn xuống phần kết quả
  useEffect(() => {
    if (!kq && !loi) return;
    const giamChuyenDong = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    vungKetQua.current?.scrollIntoView({ behavior: giamChuyenDong ? 'auto' : 'smooth', block: 'start' });
  }, [kq, loi]);

  // Thả file ra ngoài ô chọn thì trình duyệt sẽ mở file đó: chặn lại
  useEffect(() => {
    const chan = (e) => e.preventDefault();
    window.addEventListener('dragover', chan);
    window.addEventListener('drop', chan);
    return () => {
      window.removeEventListener('dragover', chan);
      window.removeEventListener('drop', chan);
    };
  }, []);

  async function soat(file) {
    if (!file) return;
    setLoi('');
    setKq(null);
    try {
      const ketQua = soatVanBan(await file.arrayBuffer());
      setKq({ tenFile: file.name, luc: new Date(), ...ketQua });
    } catch (e) {
      setLoi(
        e instanceof LoiFile
          ? e.message
          : `Có lỗi khi đọc file (${e.message}). Hãy mở file bằng Word, lưu lại rồi thử lại.`,
      );
    } finally {
      if (oChon.current) oChon.current.value = '';
    }
  }

  return (
    <div className="trang">
      <header className="dau-trang">
        <h1>Soát thể thức văn bản</h1>
        <p>
          Theo {CAN_CU} · Quy tắc cập nhật ngày {NGAY_CAP_NHAT}
        </p>
      </header>

      <p className="bao-mat">
        File chỉ được đọc ngay trên máy này, không gửi đi đâu. Đây là công cụ <strong>hỗ trợ soát</strong>: người soạn
        và văn thư vẫn phải kiểm tra lại trước khi trình ký.
      </p>

      <label
        className={'o-chon' + (keoTha ? ' dang-keo' : '')}
        onDragOver={(e) => {
          e.preventDefault();
          setKeoTha(true);
        }}
        onDragLeave={() => setKeoTha(false)}
        onDrop={(e) => {
          e.preventDefault();
          setKeoTha(false);
          soat(e.dataTransfer.files[0]);
        }}
      >
        <input
          ref={oChon}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => soat(e.target.files[0])}
        />
        <span className="o-chon-chinh">Chọn file Word (.docx)</span>
        <span className="o-chon-phu">hoặc kéo thả file vào đây</span>
      </label>

      <div aria-live="polite" ref={vungKetQua} className="vung-ket-qua">
        {loi && (
          <p className="thong-bao-loi" role="alert">
            {loi}
          </p>
        )}
        {kq && <KetQua kq={kq} anDat={anDat} setAnDat={setAnDat} />}
      </div>

      <footer className="chan-trang">
        <h2>Công cụ chưa soát các mục sau</h2>
        <ul>
          {CHUA_SOAT.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </footer>
    </div>
  );
}

function KetQua({ kq, anDat, setAnDat }) {
  const dem = { loi: 0, xem: 0, dat: 0 };
  for (const k of kq.ketQua) dem[k.muc]++;
  const nhom = THU_TU_NHOM.map((ten) => ({
    ten,
    ds: kq.ketQua.filter((k) => k.nhom === ten && !(anDat && k.muc === 'dat')),
  })).filter((n) => n.ds.length);
  const gio = kq.luc.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  return (
    <section className="ket-qua" aria-labelledby="ten-file">
      <div className="tom-tat">
        <div>
          <h2 id="ten-file">{kq.tenFile}</h2>
          <p className="phu">
            Soát lúc {gio}
            {kq.soTrang ? ` · ${kq.soTrang} trang` : ''} · {kq.soDoan} đoạn có chữ
          </p>
        </div>
        <ul className="dem">
          <li className="the loi">{dem.loi} lỗi</li>
          <li className="the xem">{dem.xem} cần xem lại</li>
          <li className="the dat">{dem.dat} mục đạt</li>
        </ul>
      </div>

      {dem.loi === 0 && dem.xem === 0 && <p className="khen">Không thấy lỗi nào trong các mục đã soát.</p>}

      <label className="an-dat">
        <input type="checkbox" checked={anDat} onChange={(e) => setAnDat(e.target.checked)} /> Chỉ hiện lỗi và mục cần
        xem lại
      </label>

      {nhom.map((n) => (
        <div className="nhom" key={n.ten}>
          <h3>{n.ten}</h3>
          <ul>
            {n.ds.map((k, i) => (
              <Muc key={k.ma + i} k={k} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function Muc({ k }) {
  const dat = k.muc === 'dat';
  return (
    <li className={'muc ' + k.muc}>
      <span className={'nhan ' + k.muc}>{NHAN[k.muc]}</span>
      <div className="than">
        <p className="ten-muc">{k.ten}</p>
        <p>{k.noiDung}</p>
        {!dat && k.quyDinh && (
          <p className="chi-tiet">
            <span>Quy định:</span> {k.quyDinh}
          </p>
        )}
        {!dat && k.cachSua && (
          <p className="chi-tiet">
            <span>Cách sửa:</span> {k.cachSua}
          </p>
        )}
        {k.viTri && (
          <div className={dat ? 'vi-tri mo' : 'vi-tri'}>
            <span>{dat ? 'Đã nhận ra:' : 'Ở đoạn:'}</span>
            <ul>
              {k.viTri.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
              {k.conNua > 0 && <li className="con-nua">và {k.conNua} đoạn khác</li>}
            </ul>
          </div>
        )}
      </div>
    </li>
  );
}
