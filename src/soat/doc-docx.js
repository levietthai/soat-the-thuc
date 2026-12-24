// Đọc file .docx thành dữ liệu để soát. File .docx thực chất là một file nén
// chứa nhiều file XML. Mọi việc làm ngay trong trình duyệt, file không gửi đi đâu.
import { unzipSync, strFromU8 } from 'fflate';
import { R, MC, docXml, con, cac, tatCa, tt, so, batTat, toTien, chuCuaChay } from './xml.js';
import { taoBoKieu, thuocTinhChu, thuocTinhDoan } from './kieu-chu.js';

// Lỗi đọc file: lời nhắn dành cho người dùng
export class LoiFile extends Error {}

const PKG = 'http://schemas.openxmlformats.org/package/2006/relationships';
const APP = 'http://schemas.openxmlformats.org/officeDocument/2006/extended-properties';

function kiemTraLoaiFile(b) {
  if (b[0] === 0x50 && b[1] === 0x4b) return; // "PK": file nén, đúng kiểu .docx
  if (b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0) {
    throw new LoiFile(
      'Đây là file Word kiểu cũ (.doc) hoặc file có đặt mật khẩu. Mở file bằng Word, chọn File › Save As › Word Document (*.docx), rồi soát lại file mới.',
    );
  }
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) {
    throw new LoiFile('Đây là file PDF. Công cụ chỉ soát được file Word (.docx).');
  }
  throw new LoiFile('Không nhận ra loại file. Công cụ chỉ soát được file Word (.docx).');
}

// Đọc danh sách liên kết (file .rels): id -> đường dẫn file trong gói
function lienKet(rels, coSo) {
  if (!rels) return [];
  return [...rels.getElementsByTagNameNS(PKG, 'Relationship')]
    .filter((r) => r.getAttribute('TargetMode') !== 'External')
    .map((r) => ({
      id: r.getAttribute('Id'),
      loai: (r.getAttribute('Type') || '').split('/').pop(),
      dich: giaiDuongDan(coSo, r.getAttribute('Target') || ''),
    }));
}

function giaiDuongDan(coSo, dich) {
  const kq = [];
  for (const p of (dich.startsWith('/') ? dich.slice(1) : coSo + dich).split('/')) {
    if (p === '..') kq.pop();
    else if (p && p !== '.') kq.push(p);
  }
  return kq.join('/');
}

function docCacDoan(body, boKieu) {
  const kq = [];
  const oBang = new Map(); // ô bảng -> số thứ tự, để biết đoạn nào cùng một ô
  const soBang = new Map(); // bảng -> số thứ tự, để biết đoạn nào cùng một bảng
  for (const p of tatCa(body, 'p')) {
    // Hộp văn bản được lưu hai bản; bỏ bản dự phòng để không đếm trùng
    if (toTien(p, 'Fallback', MC)) continue;
    const pPr = con(p, 'pPr');
    const kieuDoan = tt(con(pPr, 'pStyle'), 'val');
    const chay = [];
    for (const r of tatCa(p, 'r')) {
      if (toTien(r, 'p') !== p || toTien(r, 'del') || toTien(r, 'moveFrom')) continue;
      const chu = chuCuaChay(r);
      if (!chu) continue;
      const rPr = con(r, 'rPr');
      chay.push({ chu, ...boKieu.chu(kieuDoan, tt(con(rPr, 'rStyle'), 'val'), thuocTinhChu(rPr)) });
    }
    const tc = toTien(p, 'tc');
    const tbl = tc ? toTien(tc, 'tbl') : null;
    if (tc && !oBang.has(tc)) oBang.set(tc, oBang.size + 1);
    if (tbl && !soBang.has(tbl)) soBang.set(tbl, soBang.size + 1);
    kq.push({
      stt: kq.length + 1,
      chu: chay.map((c) => c.chu).join('').normalize('NFC'),
      chay,
      trongBang: !!tc,
      trongKhung: !!toTien(p, 'txbxContent'),
      o: tc ? oBang.get(tc) : null,
      bang: tbl ? soBang.get(tbl) : null,
      ...boKieu.doan(kieuDoan, thuocTinhDoan(pPr)),
    });
  }
  return kq;
}

// Tìm số trang (trường PAGE) trong một file đầu trang hoặc chân trang
function docDauChan(xml, boKieu) {
  if (!xml) return null;
  for (const p of tatCa(xml.documentElement, 'p')) {
    const ma = tatCa(p, 'instrText').map((i) => i.textContent).join('');
    const coTruong =
      /\bPAGE\b/.test(ma) || tatCa(p, 'fldSimple').some((f) => /\bPAGE\b/.test(tt(f, 'instr') || ''));
    if (!coTruong) continue;
    const pPr = con(p, 'pPr');
    const kieuDoan = tt(con(pPr, 'pStyle'), 'val');
    // Lấy định dạng của chữ số trang; không thấy thì lấy theo kiểu của đoạn
    const r = tatCa(p, 'r').find((x) => /\d/.test(chuCuaChay(x))) || null;
    const rPr = con(r, 'rPr');
    const chu = boKieu.chu(kieuDoan, tt(con(rPr, 'rStyle'), 'val'), thuocTinhChu(rPr));
    return { coSoTrang: true, can: boKieu.doan(kieuDoan, thuocTinhDoan(pPr)).can || 'left', ...chu };
  }
  return { coSoTrang: false };
}

function docCacPhan(body, theoId, doc, boKieu) {
  return tatCa(body, 'sectPr')
    .filter((s) => s.parentElement.localName !== 'sectPrChange')
    .map((s) => {
      const pgSz = con(s, 'pgSz');
      const pgMar = con(s, 'pgMar');
      const dauChan = (the) => {
        const kq = {};
        for (const h of cac(s, the)) {
          kq[tt(h, 'type') || 'default'] = docDauChan(doc(theoId.get(h.getAttributeNS(R, 'id'))), boKieu);
        }
        return kq;
      };
      const le = (k) => Math.abs(so(tt(pgMar, k)) ?? 0);
      return {
        rong: so(tt(pgSz, 'w')),
        cao: so(tt(pgSz, 'h')),
        le: { tren: le('top'), duoi: le('bottom'), trai: le('left'), phai: le('right'), gay: le('gutter') },
        trangDauRieng: batTat(con(s, 'titlePg')) === true,
        dau: dauChan('headerReference'),
        chan: dauChan('footerReference'),
      };
    });
}

export function docDocx(duLieu) {
  const byte = new Uint8Array(duLieu);
  kiemTraLoaiFile(byte);
  let tep;
  try {
    tep = unzipSync(byte);
  } catch {
    throw new LoiFile('Không mở được file. File có thể bị hỏng, hoặc không phải file Word (.docx).');
  }
  const doc = (duong) => (duong && tep[duong] ? docXml(strFromU8(tep[duong])) : null);

  const chinh = lienKet(doc('_rels/.rels'), '').find((l) => l.loai === 'officeDocument')?.dich || 'word/document.xml';
  const vb = doc(chinh);
  const body = vb ? tatCa(vb, 'body')[0] : null;
  if (!body) throw new LoiFile('Không tìm thấy nội dung văn bản trong file. Có thể đây không phải file Word (.docx).');

  const thuMuc = chinh.slice(0, chinh.lastIndexOf('/') + 1);
  const lk = lienKet(doc(thuMuc + '_rels/' + chinh.slice(thuMuc.length) + '.rels'), thuMuc);
  const theoLoai = (loai) => lk.find((l) => l.loai === loai)?.dich;
  const boKieu = taoBoKieu(doc(theoLoai('styles')), doc(theoLoai('theme')));

  const app = doc('docProps/app.xml');
  const trang = Number(app?.getElementsByTagNameNS(APP, 'Pages')[0]?.textContent);

  return {
    doan: docCacDoan(body, boKieu),
    phan: docCacPhan(body, new Map(lk.map((l) => [l.id, l.dich])), doc, boKieu),
    soTrang: trang > 0 ? trang : null,
  };
}
