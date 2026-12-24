// Soát phông chữ, cỡ chữ và cách trình bày các đoạn văn phần nội dung
import { PHONG_CHU, CO_CHU, DOAN_VAN, SAI_SO_MM } from './quy-tac.js';
import { LOI, XEM, DAT, mm, soVN, khoang, trongKhoang, laPhongChuan, gon, viDu, ketQua } from './chung.js';

const CHU = 'Phông và cỡ chữ';
const DOAN = 'Đoạn văn phần nội dung';

// Phông thực sự dùng để hiện chữ: chữ cái không dấu dùng phông "ascii",
// chữ có dấu tiếng Việt dùng phông "hAnsi"
function phongDung(c) {
  const ds = new Set();
  if (/[\x21-\x7e]/.test(c.chu)) ds.add(c.phong.ascii);
  if (/[\u00c0-\u024f\u1e00-\u1eff]/.test(c.chu)) ds.add(c.phong.hAnsi);
  return ds;
}

// Gom các đoạn theo một khóa (tên phông, cỡ chữ...), giữ thứ tự xuất hiện
function gom(map, khoa, doan) {
  if (!map.has(khoa)) map.set(khoa, []);
  const ds = map.get(khoa);
  if (ds[ds.length - 1] !== doan) ds.push(doan);
}

// Đoạn nội dung: nằm ngoài bảng và hộp văn bản, đủ dài, không phải thành phần thể thức
export const laDoanNoiDung = (d, daXet) =>
  !d.trongBang && !d.trongKhung && !daXet.has(d) && gon(d.chu).length >= DOAN_VAN.doDaiToiThieu;

export function soatChu(vb, daXet) {
  const kq = [];
  if (!vb.doan.some((d) => d.chay.some((c) => c.chu.trim()))) {
    return [ketQua('trong', CHU, 'Nội dung', XEM, 'Văn bản không có chữ nào để soát.')];
  }

  // Phông chữ
  const saiPhong = new Map();
  for (const d of vb.doan) {
    for (const c of d.chay) for (const p of phongDung(c)) if (!laPhongChuan(p)) gom(saiPhong, p || '', d);
  }
  if (!saiPhong.size) kq.push(ketQua('phong-chu', CHU, 'Phông chữ', DAT, `Toàn bộ chữ dùng ${PHONG_CHU}.`));
  for (const [p, ds] of saiPhong) {
    kq.push(
      ketQua('phong-chu', CHU, 'Phông chữ', p ? LOI : XEM,
        p ? `${ds.length} đoạn dùng phông ${p}.` : `Không xác định được phông của ${ds.length} đoạn.`, {
          quyDinh: `${PHONG_CHU}, bộ mã Unicode theo TCVN 6909:2001, màu đen.`,
          cachSua: 'Bôi đen toàn bộ văn bản (Ctrl+A), chọn lại phông Times New Roman.',
          ...viDu(ds),
        }),
    );
  }

  // Cỡ chữ. Bỏ qua ở đây:
  // - các thành phần thể thức, vì đã soát riêng;
  // - bảng nội dung (bảng số liệu, biểu mẫu), vì NĐ 30 không quy định cỡ chữ trong bảng.
  // Bảng có chứa thành phần thể thức (phần đầu, phần ký tên) vẫn soát như thường.
  const bangTheThuc = new Set([...daXet].map((d) => d.bang).filter((b) => b != null));
  const laBangNoiDung = (d) => d.trongBang && !bangTheThuc.has(d.bang);
  let coBangNoiDung = false;
  const saiNoiDung = new Map();
  const saiChung = new Map();
  for (const d of vb.doan) {
    if (daXet.has(d)) continue;
    if (laBangNoiDung(d)) {
      if (d.chu.trim()) coBangNoiDung = true;
      continue;
    }
    const noiDung = laDoanNoiDung(d, daXet);
    const gioiHan = noiDung ? CO_CHU.noiDung : CO_CHU.chung;
    for (const c of d.chay) {
      if (c.chu.trim() && !trongKhoang(c.co, gioiHan)) gom(noiDung ? saiNoiDung : saiChung, c.co, d);
    }
  }
  for (const [co, ds] of saiNoiDung) {
    kq.push(
      ketQua('co-chu-noi-dung', CHU, 'Cỡ chữ phần nội dung', LOI, `${ds.length} đoạn nội dung dùng cỡ ${soVN(co)} pt.`, {
        quyDinh: `Nội dung văn bản: cỡ ${khoang(CO_CHU.noiDung, 'pt')}.`,
        ...viDu(ds),
      }),
    );
  }
  for (const [co, ds] of saiChung) {
    kq.push(
      ketQua('co-chu', CHU, 'Cỡ chữ', LOI, `${ds.length} đoạn có chữ cỡ ${soVN(co)} pt.`, {
        quyDinh: `NĐ 30 quy định cỡ chữ cho từng thành phần thể thức, trong khoảng ${khoang(CO_CHU.chung, 'pt')}. Công cụ không xét chữ trong bảng nội dung (bảng số liệu, biểu mẫu).`,
        ...viDu(ds),
      }),
    );
  }
  if (!saiNoiDung.size && !saiChung.size) {
    const boQua = coBangNoiDung ? ' Không xét chữ trong bảng nội dung (bảng số liệu, biểu mẫu).' : '';
    kq.push(ketQua('co-chu', CHU, 'Cỡ chữ', DAT, `Phần nội dung cỡ ${khoang(CO_CHU.noiDung, 'pt')}, không có chữ nào ngoài khoảng ${khoang(CO_CHU.chung, 'pt')}.${boQua}`));
  }

  // Đoạn văn phần nội dung
  const noiDung = vb.doan.filter((d) => laDoanNoiDung(d, daXet));
  if (!noiDung.length) {
    kq.push(
      ketQua('doan-van', DOAN, 'Đoạn văn', XEM,
        `Không thấy đoạn nội dung nào dài từ ${DOAN_VAN.doDaiToiThieu} ký tự trở lên nằm ngoài bảng, nên bỏ qua phần này.`),
    );
    return kq;
  }

  const khongDeu = [];
  const luiSai = new Map();
  const luiCach = [];
  const luiTreo = [];
  const cachDoan = [];
  const gianDong = new Map();
  for (const d of noiDung) {
    if (!['both', 'distribute'].includes(d.can)) khongDeu.push(d);

    if (!d.danhSo) {
      if (/^[ \u00a0]{2,}/.test(d.chu)) luiCach.push(d);
      else if (!d.chu.startsWith('\t')) {
        const lui = d.luiDau ?? 0;
        if (lui < 0) luiTreo.push(d);
        else if (!DOAN_VAN.luiDauDong.some((x) => Math.abs(mm(lui) - x) <= SAI_SO_MM)) {
          gom(luiSai, lui === 0 ? 'chưa lùi đầu dòng' : `lùi đầu dòng ${soVN(mm(lui) / 10)} cm`, d);
        }
      }
    }

    if (!d.cachTuDong && (d.truoc ?? 0) + (d.sau ?? 0) < DOAN_VAN.cachDoanToiThieu * 20) cachDoan.push(d);

    const dong = d.dong ?? 240;
    if (!d.kieuDong || d.kieuDong === 'auto') {
      const boi = dong / 240;
      if (!trongKhoang(boi, DOAN_VAN.gianDong, 0.01)) gom(gianDong, `${soVN(boi)} dòng`, d);
    } else if (d.kieuDong === 'exact' && dong / 20 < DOAN_VAN.gianDongCoDinhToiThieu) {
      gom(gianDong, `cố định ${soVN(dong / 20)} pt`, d);
    }
  }

  const tong = noiDung.length;
  kq.push(
    khongDeu.length
      ? ketQua('can-deu', DOAN, 'Canh đều hai lề', LOI, `${khongDeu.length}/${tong} đoạn chưa canh đều hai lề.`, {
          quyDinh: 'Nội dung canh đều cả hai lề.',
          cachSua: 'Bôi đen phần nội dung, bấm Ctrl+J.',
          ...viDu(khongDeu),
        })
      : ketQua('can-deu', DOAN, 'Canh đều hai lề', DAT, `${tong}/${tong} đoạn canh đều hai lề.`),
  );

  const quyDinhLui = 'Chữ đầu dòng lùi vào 1 cm hoặc 1,27 cm.';
  const suaLui = 'Home › Paragraph › Indentation › Special: First line, By: 1 cm hoặc 1,27 cm.';
  for (const [loai, ds] of luiSai) {
    kq.push(ketQua('lui-dau-dong', DOAN, 'Lùi đầu dòng', LOI, `${ds.length} đoạn ${loai}.`, { quyDinh: quyDinhLui, cachSua: suaLui, ...viDu(ds) }));
  }
  if (luiCach.length) {
    kq.push(
      ketQua('lui-dau-dong', DOAN, 'Lùi đầu dòng', LOI, `${luiCach.length} đoạn lùi đầu dòng bằng dấu cách.`, {
        quyDinh: quyDinhLui,
        cachSua: 'Xóa các dấu cách ở đầu đoạn. ' + suaLui,
        ...viDu(luiCach),
      }),
    );
  }
  if (luiTreo.length) {
    kq.push(ketQua('lui-dau-dong', DOAN, 'Lùi đầu dòng', XEM, `${luiTreo.length} đoạn dùng kiểu lùi treo (Hanging).`, { quyDinh: quyDinhLui, ...viDu(luiTreo) }));
  }
  if (!luiSai.size && !luiCach.length && !luiTreo.length) {
    kq.push(ketQua('lui-dau-dong', DOAN, 'Lùi đầu dòng', DAT, 'Các đoạn nội dung lùi đầu dòng đúng quy định.'));
  }

  kq.push(
    cachDoan.length
      ? ketQua('cach-doan', DOAN, 'Khoảng cách giữa các đoạn', LOI,
          `${cachDoan.length}/${tong} đoạn có khoảng cách với đoạn khác dưới ${DOAN_VAN.cachDoanToiThieu} pt.`, {
            quyDinh: `Tối thiểu ${DOAN_VAN.cachDoanToiThieu} pt.`,
            cachSua: 'Home › Paragraph › Spacing: Before hoặc After từ 6 pt trở lên.',
            ...viDu(cachDoan),
          })
      : ketQua('cach-doan', DOAN, 'Khoảng cách giữa các đoạn', DAT, `Các đoạn cách nhau từ ${DOAN_VAN.cachDoanToiThieu} pt trở lên.`),
  );

  for (const [loai, ds] of gianDong) {
    kq.push(
      ketQua('gian-dong', DOAN, 'Giãn dòng', LOI, `${ds.length} đoạn giãn dòng ${loai}.`, {
        quyDinh: 'Từ dòng đơn (Single) đến 1,5 dòng; nếu chọn Exactly thì từ 15 pt trở lên.',
        cachSua: 'Home › Paragraph › Line spacing: Single hoặc 1.5 lines.',
        ...viDu(ds),
      }),
    );
  }
  if (!gianDong.size) kq.push(ketQua('gian-dong', DOAN, 'Giãn dòng', DAT, 'Các đoạn giãn dòng trong khoảng cho phép.'));
  return kq;
}
