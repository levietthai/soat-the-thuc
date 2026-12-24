// Soát khổ giấy, lề trang và số trang
import { KHO_GIAY, LE, SAI_SO_MM, CO_CHU } from './quy-tac.js';
import { LOI, XEM, DAT, mm, soVN, khoang, trongKhoang, laPhongChuan, ketQua } from './chung.js';

const GIAY = 'Khổ giấy và lề trang';
const SO = 'Số trang';
const TEN_CAN = { left: 'canh trái', right: 'canh phải', both: 'canh đều hai lề', distribute: 'dàn đều' };

export function soatKhoGiayVaLe(vb) {
  const kq = [];
  const ngang = []; // các phần sau phần đầu được đặt ngang (thường là phụ lục, bảng biểu)
  vb.phan.forEach((p, i) => {
    const phan = vb.phan.length > 1 ? ` (phần ${i + 1})` : '';
    if (!p.rong || !p.cao) {
      kq.push(ketQua('kho-giay', GIAY, 'Khổ giấy' + phan, XEM, 'Không đọc được khổ giấy trong file.'));
      return;
    }
    const r = mm(p.rong);
    const c = mm(p.cao);
    const laA4 =
      Math.abs(Math.min(r, c) - KHO_GIAY.rong) <= KHO_GIAY.saiSo &&
      Math.abs(Math.max(r, c) - KHO_GIAY.cao) <= KHO_GIAY.saiSo;
    if (!laA4) {
      kq.push(
        ketQua('kho-giay', GIAY, 'Khổ giấy' + phan, LOI, `Khổ giấy đang là ${soVN(r)} × ${soVN(c)} mm.`, {
          quyDinh: 'A4 (210 × 297 mm).',
          cachSua: 'Word: Layout › Size › A4.',
        }),
      );
    } else if (r > c) {
      if (i > 0) {
        ngang.push(i + 1);
        return;
      }
      kq.push(
        ketQua('kho-giay', GIAY, 'Hướng giấy' + phan, XEM, 'Trang đang đặt theo chiều ngang, nên công cụ không soát lề của phần này.', {
          quyDinh: 'Trình bày theo chiều dọc. Chỉ đặt ngang khi có bảng, biểu không làm thành phụ lục riêng.',
        }),
      );
      return;
    } else {
      kq.push(ketQua('kho-giay', GIAY, 'Khổ giấy' + phan, DAT, 'A4, trình bày theo chiều dọc.'));
    }

    const dung = [];
    for (const [k, q] of Object.entries(LE)) {
      const gt = mm(k === 'trai' ? p.le.trai + p.le.gay : p.le[k]);
      if (trongKhoang(gt, [q.tu, q.den], SAI_SO_MM)) {
        dung.push(`${q.ten.toLowerCase()} ${soVN(gt)} mm`);
      } else {
        kq.push(
          ketQua('le-' + k, GIAY, q.ten + phan, LOI, `${q.ten} đang là ${soVN(gt)} mm.`, {
            quyDinh: khoang([q.tu, q.den], 'mm') + '.',
            cachSua: 'Word: Layout › Margins › Custom Margins. Nhập theo cm, ví dụ: trên 2, dưới 2, trái 3, phải 1,5.',
          }),
        );
      }
    }
    if (dung.length) {
      const ten = (dung.length < 4 ? 'Các lề còn lại' : 'Lề trang') + phan;
      const cau = dung.join(', ') + '.';
      kq.push(ketQua('le', GIAY, ten, DAT, cau[0].toUpperCase() + cau.slice(1)));
    }
  });
  if (ngang.length) {
    kq.push(
      ketQua('kho-giay', GIAY, `Hướng giấy (phần ${ngang.join(', ')})`, DAT,
        'Đặt ngang, thường là phụ lục hoặc bảng, biểu: NĐ 30 không cấm. Công cụ không soát lề của trang ngang, vì NĐ 30 không quy định lề riêng cho trang ngang.'),
    );
  }
  return kq;
}

export function soatSoTrang(vb) {
  if (vb.soTrang === 1) {
    return [ketQua('so-trang', SO, 'Đánh số trang', DAT, 'Văn bản có 1 trang, không cần đánh số trang.')];
  }
  // Phần sau không khai đầu trang, chân trang riêng thì dùng lại của phần trước
  const hieuLuc = [];
  let dau = {};
  let chan = {};
  for (const p of vb.phan) {
    dau = { ...dau, ...p.dau };
    chan = { ...chan, ...p.chan };
    hieuLuc.push({ dau, chan, trangDauRieng: p.trangDauRieng });
  }
  if (!hieuLuc.length) return [];
  const coSo = (o) => !!(o && o.coSoTrang);
  const so = hieuLuc.map((h) => h.dau.default).find(coSo);
  const kq = [];

  if (!so) {
    if (hieuLuc.some((h) => Object.values(h.chan).some(coSo))) {
      kq.push(
        ketQua('so-trang', SO, 'Vị trí số trang', LOI, 'Số trang đang đặt ở chân trang.', {
          quyDinh: 'Đặt ở phần lề trên, canh giữa.',
          cachSua: 'Xóa số trang ở chân trang, rồi chọn Insert › Page Number › Top of Page › Plain Number 2.',
        }),
      );
    } else if (vb.soTrang == null) {
      kq.push(
        ketQua('so-trang', SO, 'Đánh số trang', XEM, 'Không thấy số trang, và file không ghi văn bản dài mấy trang.', {
          quyDinh: 'Văn bản từ 2 trang trở lên phải đánh số trang.',
        }),
      );
    } else {
      kq.push(
        ketQua('so-trang', SO, 'Đánh số trang', LOI, `Văn bản có ${vb.soTrang} trang nhưng chưa đánh số trang.`, {
          quyDinh: 'Đánh số từ 1, bằng chữ số Ả Rập, đặt ở lề trên, canh giữa.',
          cachSua: 'Insert › Page Number › Top of Page › Plain Number 2.',
        }),
      );
    }
    return kq;
  }

  if (so.can === 'center') {
    kq.push(ketQua('so-trang', SO, 'Vị trí số trang', DAT, 'Ở đầu trang, canh giữa.'));
  } else {
    kq.push(
      ketQua('so-trang', SO, 'Vị trí số trang', XEM, `Số trang ở đầu trang nhưng đang ${TEN_CAN[so.can] || so.can}.`, {
        quyDinh: 'Canh giữa theo chiều ngang.',
        cachSua: 'Bấm đúp vào đầu trang, bôi đen số trang, bấm Ctrl+E.',
      }),
    );
  }

  const sai = [];
  if (!trongKhoang(so.co, CO_CHU.soTrang)) sai.push(`cỡ chữ ${soVN(so.co)} pt`);
  if (so.phong.ascii && !laPhongChuan(so.phong.ascii)) sai.push(`phông ${so.phong.ascii}`);
  if (so.nghieng) sai.push('chữ nghiêng');
  kq.push(
    sai.length
      ? ketQua('so-trang-chu', SO, 'Chữ số trang', LOI, `Số trang đang dùng ${sai.join(', ')}.`, {
          quyDinh: `Times New Roman, cỡ ${khoang(CO_CHU.soTrang, 'pt')}, kiểu chữ đứng.`,
        })
      : ketQua('so-trang-chu', SO, 'Chữ số trang', DAT, `Cỡ ${soVN(so.co)} pt, kiểu chữ đứng.`),
  );

  const dauTien = hieuLuc[0];
  if (!dauTien.trangDauRieng || coSo(dauTien.dau.first)) {
    kq.push(
      ketQua('so-trang-dau', SO, 'Trang thứ nhất', LOI, 'Trang thứ nhất vẫn hiện số trang.', {
        quyDinh: 'Không hiển thị số trang ở trang thứ nhất.',
        cachSua: 'Bấm đúp vào đầu trang, đánh dấu ô Different First Page.',
      }),
    );
  } else {
    kq.push(ketQua('so-trang-dau', SO, 'Trang thứ nhất', DAT, 'Không hiện số trang ở trang thứ nhất.'));
  }
  return kq;
}
