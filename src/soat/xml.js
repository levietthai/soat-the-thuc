// Công cụ nhỏ để đọc XML bên trong file .docx
export const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
export const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
export const MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006';

export function docXml(chuoi) {
  const doc = new DOMParser().parseFromString(chuoi, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('Nội dung XML trong file bị hỏng.');
  return doc;
}

// Các thẻ con trực tiếp <w:ten> của một thẻ
export const cac = (el, ten) =>
  el ? [...el.children].filter((c) => c.namespaceURI === W && c.localName === ten) : [];
export const con = (el, ten) => cac(el, ten)[0] || null;

// Mọi thẻ <w:ten> nằm bên trong, ở mọi cấp
export const tatCa = (el, ten) => (el ? [...el.getElementsByTagNameNS(W, ten)] : []);

// Đọc thuộc tính w:ten
export const tt = (el, ten) => (el && el.hasAttributeNS(W, ten) ? el.getAttributeNS(W, ten) : null);

export const so = (v) => (v == null || v === '' ? undefined : Number(v));

const TAT = ['0', 'false', 'off'];
// Thẻ bật/tắt như <w:b/> (bật) hoặc <w:b w:val="0"/> (tắt); không có thẻ thì undefined
export function batTat(el) {
  if (!el) return undefined;
  const v = tt(el, 'val');
  return v == null || !TAT.includes(v);
}
// Thuộc tính bật/tắt như w:beforeAutospacing="1"
export const coBat = (el, ten) => {
  const v = tt(el, ten);
  return v != null && !TAT.includes(v);
};

// Thẻ tổ tiên gần nhất có tên cho trước
export function toTien(el, ten, ns = W) {
  for (let n = el.parentElement; n; n = n.parentElement) {
    if (n.localName === ten && n.namespaceURI === ns) return n;
  }
  return null;
}

// Chữ hiển thị của một đoạn chạy <w:r> (bỏ mã trường, chữ đã xóa)
export function chuCuaChay(r) {
  let s = '';
  if (!r) return s;
  for (const c of r.children) {
    if (c.namespaceURI !== W) continue;
    if (c.localName === 't') s += c.textContent;
    else if (c.localName === 'tab') s += '\t';
    else if (c.localName === 'br' || c.localName === 'cr') s += '\n';
    else if (c.localName === 'noBreakHyphen') s += '-';
  }
  return s;
}
