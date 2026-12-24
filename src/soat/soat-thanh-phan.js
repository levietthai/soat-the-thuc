// Soát các thành phần thể thức: Quốc hiệu, Tiêu ngữ, số và ký hiệu, địa danh và ngày tháng,
// tên loại, trích yếu, nơi nhận, quyền hạn người ký, số thứ tự phụ lục.
import { CO_CHU, QUOC_HIEU, TIEU_NGU, TEN_LOAI, QUYEN_HAN, PHU_LUC_LA_MA_TU } from './quy-tac.js';
import { LOI, XEM, DAT, gon, khoang, soVN, trongKhoang, trich, ketQua } from './chung.js';

const NHOM = 'Thành phần thể thức';
const PHAN_DAU = 25; // phần đầu văn bản: chỉ tìm các thành phần này trong 25 đoạn đầu

// Dòng đầu phụ lục: “Phụ lục 1”, “PHỤ LỤC II”, “Phụ lục số 3: …”
const DONG_PHU_LUC = /^phụ\s*lục(?:\s+số)?\s+(\S+?)\s*(?:[:.(–-]|$)/iu;

// 1 -> I, 4 -> IV, 12 -> XII
function laMa(n) {
  const KY_SO = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [gt, ky] of KY_SO) {
    while (n >= gt) {
      s += ky;
      n -= gt;
    }
  }
  return s;
}

// So định dạng một đoạn với yêu cầu, trả về danh sách chỗ sai
function kiemChu(d, yc) {
  const chay = d.chay.filter((c) => c.chu.trim());
  const sai = [];
  const coSai = [...new Set(chay.map((c) => c.co).filter((co) => !trongKhoang(co, yc.co)))];
  if (coSai.length) sai.push(`cỡ chữ ${coSai.map(soVN).join(', ')} pt (quy định ${khoang(yc.co, 'pt')})`);
  if (yc.dam === true && chay.some((c) => !c.dam)) sai.push('chưa in đậm');
  if (yc.dam === false && chay.some((c) => c.dam)) sai.push('không được in đậm');
  if (yc.nghieng === true && chay.some((c) => !c.nghieng)) sai.push('chưa in nghiêng');
  if (yc.nghieng === false && chay.some((c) => c.nghieng)) sai.push('không được in nghiêng');
  if (yc.giua && d.can !== 'center') sai.push('chưa canh giữa');
  return sai;
}

function baoCao(ma, ten, d, sai, quyDinh, muc = LOI) {
  const cau = sai.join('; ') + '.';
  return sai.length
    ? ketQua(ma, NHOM, ten, muc, cau[0].toUpperCase() + cau.slice(1), { viTri: [trich(d)], quyDinh })
    : ketQua(ma, NHOM, ten, DAT, 'Đúng quy định.', { viTri: [trich(d)] });
}

export function soatThanhPhan(vb) {
  const kq = [];
  const daXet = new Set(); // các đoạn đã soát riêng ở đây; phần soát cỡ chữ chung sẽ bỏ qua
  const ds = vb.doan.map((d) => ({ d, t: gon(d.chu) })).filter((x) => x.t);
  const dau = ds.slice(0, PHAN_DAU);
  const hoa = (x) => x.t === x.t.toUpperCase() || x.d.chay.every((c) => c.inHoa || !c.chu.trim());
  const khongThay = [];

  // Quốc hiệu
  const qh = dau.find((x) => QUOC_HIEU.includes(x.t.toUpperCase()));
  if (qh) {
    daXet.add(qh.d);
    const sai = kiemChu(qh.d, { co: CO_CHU.quocHieu, dam: true, nghieng: false });
    if (!hoa(qh)) sai.unshift('chưa viết in hoa');
    kq.push(baoCao('quoc-hieu', 'Quốc hiệu', qh.d, sai, 'Chữ in hoa, cỡ 12–13 pt, đứng, đậm.'));
  } else khongThay.push('Quốc hiệu');

  // Tiêu ngữ
  const tn = dau.find((x) => /độc\s*lập/i.test(x.t) && /hạnh\s*phúc/i.test(x.t));
  if (tn) {
    daXet.add(tn.d);
    const sai = [];
    if (tn.t !== TIEU_NGU) {
      sai.push(`đang viết “${tn.t}”, đúng là “${TIEU_NGU}”`);
      if (/[–—]/.test(tn.t)) sai.push('dùng gạch nối ngắn (-), không dùng gạch dài (–)');
      if (/\S[-–—]|[-–—]\S/.test(tn.t)) sai.push('hai bên gạch nối phải có dấu cách');
    }
    if (tn.d.chay.some((c) => c.inHoa)) sai.push('không viết in hoa cả dòng');
    sai.push(...kiemChu(tn.d, { co: CO_CHU.tieuNgu, dam: true, nghieng: false }));
    kq.push(baoCao('tieu-ngu', 'Tiêu ngữ', tn.d, sai, 'Chữ in thường, viết hoa chữ cái đầu mỗi cụm, cỡ 13–14 pt, đứng, đậm.'));
  } else khongThay.push('Tiêu ngữ');

  // Số, ký hiệu
  const sk = dau.find((x) => /^Số\s*:/.test(x.t));
  if (sk) {
    daXet.add(sk.d);
    const sai = kiemChu(sk.d, { co: CO_CHU.soKyHieu, dam: false, nghieng: false });
    const m = sk.t.match(/^Số\s*:\s*(\d+)/);
    if (m && Number(m[1]) < 10 && !m[1].startsWith('0')) sai.unshift(`số nhỏ hơn 10 phải thêm số 0 phía trước (viết 0${m[1]})`);
    const kyHieu = sk.t.replace(/^Số\s*:\s*\d*/, '').trim();
    if (/\s[/-]|[/-]\s/.test(kyHieu)) sai.push('ký hiệu viết liền, không có dấu cách (ví dụ: 05/QĐ-UBND)');
    kq.push(baoCao('so-ky-hieu', 'Số, ký hiệu', sk.d, sai, 'Chữ “Số” in thường, cỡ 13 pt, đứng; số nhỏ hơn 10 thêm số 0 phía trước.'));
  } else khongThay.push('Số, ký hiệu');

  // Địa danh và ngày tháng năm
  const nt = dau.find((x) => /ngày[\s\d.…_]*tháng[\s\d.…_]*năm\s*\d{4}/i.test(x.t));
  if (nt) {
    daXet.add(nt.d);
    const sai = [];
    const [, ngay, thang] = nt.t.match(/ngày\s*(\d{1,2})?[\s.…_]*tháng\s*(\d{1,2})?/i);
    const diaDanh = nt.t.slice(0, nt.t.toLowerCase().indexOf('ngày')).trim();
    if (diaDanh && !diaDanh.endsWith(',')) sai.push('sau địa danh phải có dấu phẩy (,)');
    if (ngay && ngay.length === 1) sai.push(`ngày nhỏ hơn 10 phải thêm số 0 phía trước (ngày 0${ngay})`);
    if (thang && thang.length === 1 && Number(thang) <= 2) sai.push(`tháng 1, 2 phải viết thêm số 0 (tháng 0${thang})`);
    sai.push(...kiemChu(nt.d, { co: CO_CHU.diaDanhNgay, dam: false, nghieng: true }));
    kq.push(baoCao('ngay-thang', 'Địa danh, ngày tháng', nt.d, sai, 'Chữ in thường, cỡ 13–14 pt, nghiêng; sau địa danh có dấu phẩy; ngày dưới 10 và tháng 1, 2 thêm số 0.'));
    if (thang && thang.startsWith('0') && Number(thang) >= 3) {
      kq.push(
        ketQua('ngay-thang-0', NHOM, 'Tháng có số 0 phía trước', XEM, `Đang viết “tháng ${thang}”.`, {
          viTri: [trich(nt.d)],
          quyDinh: 'Chỉ tháng 1, 2 mới thêm số 0. Từ tháng 3 trở đi viết “tháng 3”, “tháng 12”.',
        }),
      );
    }
  } else khongThay.push('Địa danh, ngày tháng');

  // Tên loại và trích yếu
  const tl = dau.find((x) => TEN_LOAI.includes(x.t.toUpperCase()) && hoa(x));
  if (tl) {
    daXet.add(tl.d);
    const sai = kiemChu(tl.d, { co: CO_CHU.tenLoai, dam: true, nghieng: false, giua: true });
    kq.push(baoCao('ten-loai', 'Tên loại văn bản', tl.d, sai, 'Chữ in hoa, cỡ 13–14 pt, đứng, đậm, canh giữa.'));
    const sau = ds[ds.indexOf(tl) + 1];
    if (sau && !hoa(sau)) {
      daXet.add(sau.d); // dòng chữ thường ngay dưới tên loại: thường là trích yếu
      const sai2 = kiemChu(sau.d, { co: CO_CHU.tichYeu, dam: true, nghieng: false, giua: true });
      kq.push(baoCao('trich-yeu', 'Trích yếu', sau.d, sai2, 'Ngay dưới tên loại; chữ in thường, cỡ 13–14 pt, đứng, đậm, canh giữa.', XEM));
    }
  }
  const vv = dau.find((x) => /^V\/v\s/.test(x.t));
  if (vv) {
    daXet.add(vv.d);
    const sai = kiemChu(vv.d, { co: CO_CHU.tichYeuCongVan, nghieng: false });
    kq.push(baoCao('trich-yeu', 'Trích yếu công văn', vv.d, sai, 'Sau chữ “V/v”; chữ in thường, cỡ 12–13 pt, đứng.'));
  }

  // Nơi nhận
  const nn = ds.find((x) => /^Nơi nhận\s*:/i.test(x.t));
  if (nn) {
    daXet.add(nn.d);
    const sai = kiemChu(nn.d, { co: CO_CHU.noiNhan, dam: true, nghieng: true }).map((s) => `chữ “Nơi nhận:” ${s}`);
    const dong = [];
    for (const x of ds.slice(ds.indexOf(nn) + 1)) {
      const cungNhom = nn.d.o != null ? x.d.o === nn.d.o : /^[-–+•]/.test(x.t);
      if (!cungNhom) break;
      dong.push(x);
      daXet.add(x.d);
    }
    const saiChu = dong.filter((x) => kiemChu(x.d, { co: CO_CHU.noiNhanDong, nghieng: false }).length);
    if (saiChu.length) sai.push(`${saiChu.length} dòng nơi nhận chưa đúng cỡ chữ 11 pt, kiểu chữ đứng`);
    const thieuGach = dong.filter((x) => !x.d.danhSo && !/^[-–]/.test(x.t));
    if (thieuGach.length) sai.push(`${thieuGach.length} dòng chưa có gạch ngang (-) ở đầu`);
    const thieuChamPhay = dong.slice(0, -1).filter((x) => !x.t.endsWith(';'));
    if (thieuChamPhay.length) sai.push(`${thieuChamPhay.length} dòng chưa kết thúc bằng dấu chấm phẩy (;)`);
    const cuoi = dong[dong.length - 1];
    if (!cuoi || !/^[-–]?\s*Lưu\s*:/i.test(cuoi.t)) sai.push('dòng cuối phải là “- Lưu: VT, …”');
    else if (!cuoi.t.endsWith('.')) sai.push('dòng “Lưu” phải kết thúc bằng dấu chấm (.)');
    kq.push(
      baoCao('noi-nhan', 'Nơi nhận', nn.d, sai,
        '“Nơi nhận:” cỡ 12 pt, nghiêng, đậm. Mỗi nơi nhận một dòng, cỡ 11 pt, đứng, đầu dòng có gạch ngang, cuối dòng có dấu chấm phẩy; dòng cuối “- Lưu: VT, …” kết thúc bằng dấu chấm.'),
    );
  } else khongThay.push('Nơi nhận');

  // Quyền hạn người ký: TM., KT., TL., TUQ., Q.
  for (const x of ds) {
    if (!hoa(x)) continue;
    if (/^(TM|KT|TL|TUQ|Q)\.\s/.test(x.t)) {
      daXet.add(x.d);
      const sai = kiemChu(x.d, { co: CO_CHU.quyenHanKy, dam: true, nghieng: false });
      kq.push(baoCao('quyen-han', 'Quyền hạn người ký', x.d, sai, 'Chữ in hoa, cỡ 13–14 pt, đứng, đậm.'));
      continue;
    }
    const m = x.t.match(/^(T\/M|K\/T|T\/L|TM|KT|TL|TUQ)(?![\p{L}.])/u);
    if (m) {
      daXet.add(x.d);
      kq.push(
        ketQua('quyen-han', NHOM, 'Quyền hạn người ký', LOI, `Đang viết “${m[1]}”, chưa đúng cách viết tắt.`, {
          viTri: [trich(x.d)],
          quyDinh: `Viết tắt đúng là: ${QUYEN_HAN.join(', ')} (có dấu chấm, không dùng gạch chéo).`,
        }),
      );
    }
  }

  // Số thứ tự phụ lục: từ hai phụ lục trở lên thì đánh số bằng chữ số La Mã
  const phuLuc = [];
  for (const x of ds) {
    const m = x.t.length <= 150 && x.t.match(DONG_PHU_LUC);
    if (!m || !/^(\d+|[IVXLCDM]+)$/.test(m[1])) continue;
    if (!phuLuc.some((p) => p.so === m[1])) phuLuc.push({ so: m[1], d: x.d });
  }
  if (phuLuc.length >= PHU_LUC_LA_MA_TU) {
    const dsSo = phuLuc.map((p) => p.so).join(', ');
    const viTri = phuLuc.map((p) => trich(p.d));
    const laSo = (p) => /^\d+$/.test(p.so);
    if (phuLuc.some(laSo)) {
      const dung = phuLuc.map((p) => 'Phụ lục ' + (laSo(p) && Number(p.so) > 0 ? laMa(Number(p.so)) : p.so));
      kq.push(
        ketQua('phu-luc', NHOM, 'Số thứ tự phụ lục', LOI, `Văn bản có ${phuLuc.length} phụ lục, đang đánh số ${dsSo}.`, {
          viTri,
          quyDinh: 'Văn bản có từ hai phụ lục trở lên thì các phụ lục được đánh số thứ tự bằng chữ số La Mã.',
          cachSua: `Sửa thành ${dung.join(', ')}; sửa cả những chỗ nhắc đến phụ lục trong văn bản.`,
        }),
      );
    } else {
      kq.push(ketQua('phu-luc', NHOM, 'Số thứ tự phụ lục', DAT, `${phuLuc.length} phụ lục đánh số La Mã (${dsSo}).`, { viTri }));
    }
  }

  if (khongThay.length) {
    kq.push(
      ketQua('khong-thay', NHOM, 'Không tìm thấy', XEM, khongThay.join(', ') + '.', {
        quyDinh: 'Nếu văn bản có các thành phần này, hãy xem bằng mắt: có thể chúng nằm trong hộp văn bản, là hình ảnh, hoặc viết khác mẫu.',
      }),
    );
  }
  return { ketQua: kq, daXet };
}
