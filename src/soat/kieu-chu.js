// Tính định dạng thực tế của chữ và đoạn văn.
// Word cho định dạng theo nhiều lớp: mặc định của file -> kiểu (style, có thể kế thừa nhau)
// -> định dạng gõ trực tiếp. Lớp sau đè lên lớp trước.
import { con, tatCa, tt, so, batTat, coBat } from './xml.js';

const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';

// Thuộc tính chữ trong một thẻ <w:rPr>
export function thuocTinhChu(rPr) {
  const k = {};
  if (!rPr) return k;
  const f = con(rPr, 'rFonts');
  if (f) {
    for (const loai of ['ascii', 'hAnsi']) {
      const chuDe = tt(f, loai + 'Theme');
      const ten = tt(f, loai);
      if (chuDe) k[loai] = { chuDe };
      else if (ten) k[loai] = { ten };
    }
  }
  const sz = so(tt(con(rPr, 'sz'), 'val'));
  if (sz) k.co = sz / 2;
  for (const [the, ten] of [['b', 'dam'], ['i', 'nghieng'], ['caps', 'inHoa']]) {
    const v = batTat(con(rPr, the));
    if (v !== undefined) k[ten] = v;
  }
  return k;
}

// Thuộc tính đoạn trong một thẻ <w:pPr>
export function thuocTinhDoan(pPr) {
  const k = {};
  if (!pPr) return k;
  const jc = tt(con(pPr, 'jc'), 'val');
  if (jc) k.can = { start: 'left', end: 'right' }[jc] || jc;
  const ind = con(pPr, 'ind');
  if (ind) {
    const treo = so(tt(ind, 'hanging'));
    const dau = so(tt(ind, 'firstLine'));
    if (treo !== undefined) k.luiDau = -treo; // lùi treo: ghi số âm
    else if (dau !== undefined) k.luiDau = dau;
  }
  const sp = con(pPr, 'spacing');
  if (sp) {
    const truoc = so(tt(sp, 'before'));
    const sau = so(tt(sp, 'after'));
    const dong = so(tt(sp, 'line'));
    if (truoc !== undefined) k.truoc = truoc;
    if (sau !== undefined) k.sau = sau;
    if (dong !== undefined) k.dong = dong;
    if (tt(sp, 'lineRule')) k.kieuDong = tt(sp, 'lineRule');
    if (coBat(sp, 'beforeAutospacing') || coBat(sp, 'afterAutospacing')) k.cachTuDong = true;
  }
  const numId = tt(con(con(pPr, 'numPr'), 'numId'), 'val');
  if (numId != null) k.danhSo = numId !== '0';
  return k;
}

function docPhongChuDe(theme) {
  const lay = (ten) => {
    const el = theme ? theme.getElementsByTagNameNS(A, ten)[0] : null;
    const latin = el ? [...el.children].find((c) => c.localName === 'latin') : null;
    return latin ? latin.getAttribute('typeface') : null;
  };
  return { major: lay('majorFont'), minor: lay('minorFont') };
}

export function taoBoKieu(styles, theme) {
  const kieu = new Map();
  let doanMacDinh = null;
  const dd = tatCa(styles, 'docDefaults')[0] || null;
  const chuGoc = thuocTinhChu(con(con(dd, 'rPrDefault'), 'rPr'));
  const doanGoc = thuocTinhDoan(con(con(dd, 'pPrDefault'), 'pPr'));
  for (const s of tatCa(styles, 'style')) {
    const loai = tt(s, 'type');
    kieu.set(tt(s, 'styleId'), {
      goc: tt(con(s, 'basedOn'), 'val'),
      chu: thuocTinhChu(con(s, 'rPr')),
      doan: thuocTinhDoan(con(s, 'pPr')),
    });
    if (loai === 'paragraph' && coBat(s, 'default')) doanMacDinh = tt(s, 'styleId');
  }

  const nho = new Map();
  function gop(id, daQua = new Set()) {
    if (!id || !kieu.has(id) || daQua.has(id)) return { chu: {}, doan: {} };
    if (nho.has(id)) return nho.get(id);
    daQua.add(id);
    const s = kieu.get(id);
    const cha = gop(s.goc, daQua);
    const kq = { chu: { ...cha.chu, ...s.chu }, doan: { ...cha.doan, ...s.doan } };
    nho.set(id, kq);
    return kq;
  }
  const kieuDoan = (id) => gop(kieu.has(id) ? id : doanMacDinh);

  const chuDe = docPhongChuDe(theme);
  const tenPhong = (gt) => {
    if (!gt) return null;
    if (gt.ten) return gt.ten;
    return (gt.chuDe.startsWith('major') ? chuDe.major : chuDe.minor) || null;
  };

  return {
    doan: (pStyle, rieng) => ({ ...doanGoc, ...kieuDoan(pStyle).doan, ...rieng }),
    chu: (pStyle, rStyle, rieng) => {
      const k = { ...chuGoc, ...kieuDoan(pStyle).chu, ...gop(rStyle).chu, ...rieng };
      return {
        co: k.co ?? 10, // Word mặc định 10 pt khi không ghi cỡ chữ
        dam: !!k.dam,
        nghieng: !!k.nghieng,
        inHoa: !!k.inHoa,
        phong: { ascii: tenPhong(k.ascii), hAnsi: tenPhong(k.hAnsi) },
      };
    },
  };
}
