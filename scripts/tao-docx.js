// Tạo file .docx đơn giản từ mô tả. Dùng để làm file mẫu thử và kiểm thử tự động.
import { zipSync, strToU8 } from 'fflate';

const NS =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const DAU = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const QH = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function rPr(k) {
  const s = [
    k.phong && `<w:rFonts w:ascii="${k.phong}" w:hAnsi="${k.phong}" w:cs="${k.phong}"/>`,
    k.dam && '<w:b/>',
    k.nghieng && '<w:i/>',
    k.co && `<w:sz w:val="${k.co * 2}"/><w:szCs w:val="${k.co * 2}"/>`,
  ]
    .filter(Boolean)
    .join('');
  return s ? `<w:rPr>${s}</w:rPr>` : '';
}

// Một đoạn văn.
// d: { chu, can, dam, nghieng, co (pt), phong, luiDau (twip), truoc, sau (pt), dong (240 = dòng đơn) }
export function doan(d) {
  if (typeof d === 'string') d = { chu: d };
  const sp = [
    d.truoc !== undefined && `w:before="${d.truoc * 20}"`,
    d.sau !== undefined && `w:after="${d.sau * 20}"`,
    d.dong !== undefined && `w:line="${d.dong}" w:lineRule="auto"`,
  ]
    .filter(Boolean)
    .join(' ');
  const pPr = [
    sp && `<w:spacing ${sp}/>`,
    d.luiDau !== undefined && `<w:ind w:firstLine="${d.luiDau}"/>`,
    d.can && `<w:jc w:val="${d.can}"/>`,
  ]
    .filter(Boolean)
    .join('');
  const chay = d.chu ? `<w:r>${rPr(d)}<w:t xml:space="preserve">${esc(d.chu)}</w:t></w:r>` : '';
  return `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${chay}</w:p>`;
}

// Bảng không kẻ viền. hang = [ [ [đoạn của ô 1], [đoạn của ô 2] ], ... ]
export function bang(hang, rong = [3800, 5600]) {
  const tr = hang
    .map(
      (o) =>
        '<w:tr>' +
        o
          .map((ds, i) => `<w:tc><w:tcPr><w:tcW w:w="${rong[i]}" w:type="dxa"/></w:tcPr>${ds.length ? ds.join('') : '<w:p/>'}</w:tc>`)
          .join('') +
        '</w:tr>',
    )
    .join('');
  const luoi = rong.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblLook w:val="04A0"/></w:tblPr><w:tblGrid>${luoi}</w:tblGrid>${tr}</w:tbl>`;
}

// Đầu trang hoặc chân trang; có số trang nếu truyền k
function dauChan(the, k) {
  if (!k) return `${DAU}<w:${the} ${NS}><w:p/></w:${the}>`;
  const r = rPr({ phong: k.phong, co: k.co || 14 });
  const truong =
    `<w:r>${r}<w:fldChar w:fldCharType="begin"/></w:r>` +
    `<w:r>${r}<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>` +
    `<w:r>${r}<w:fldChar w:fldCharType="separate"/></w:r>` +
    `<w:r>${r}<w:t>2</w:t></w:r>` +
    `<w:r>${r}<w:fldChar w:fldCharType="end"/></w:r>`;
  return `${DAU}<w:${the} ${NS}><w:p><w:pPr><w:jc w:val="${k.can || 'center'}"/></w:pPr>${truong}</w:p></w:${the}>`;
}

// Thuộc tính một phần (section): khổ giấy, lề, đầu trang và chân trang
function sectPr(mo) {
  const twip = (x) => Math.round((x / 25.4) * 1440);
  const [w, h] = mo.khoGiay || [11906, 16838];
  const le = { tren: 20, duoi: 20, trai: 30, phai: 15, ...mo.le };
  return (
    '<w:sectPr>' +
    '<w:headerReference w:type="default" r:id="rId2"/>' +
    (mo.trangDauRieng ? '<w:headerReference w:type="first" r:id="rId3"/>' : '') +
    '<w:footerReference w:type="default" r:id="rId4"/>' +
    `<w:pgSz w:w="${w}" w:h="${h}"${w > h ? ' w:orient="landscape"' : ''}/>` +
    `<w:pgMar w:top="${twip(le.tren)}" w:right="${twip(le.phai)}" w:bottom="${twip(le.duoi)}" w:left="${twip(le.trai)}" w:header="567" w:footer="567" w:gutter="0"/>` +
    (mo.trangDauRieng ? '<w:titlePg/>' : '') +
    '</w:sectPr>'
  );
}

// Ngắt phần (section break): kết thúc phần đang viết. mo: { khoGiay, le, trangDauRieng }
// của phần vừa kết thúc (mặc định A4 dọc). Phần cuối dùng khổ giấy, lề truyền cho taoDocx.
export function ngatPhan(mo = {}) {
  return `<w:p><w:pPr>${sectPr(mo)}</w:pPr></w:p>`;
}

/**
 * mo: {
 *   khoGiay: [rộng, cao] tính bằng twip (mặc định A4),
 *   le: { tren, duoi, trai, phai } tính bằng mm,
 *   phong, co: phông và cỡ chữ mặc định của file,
 *   noiDung: chuỗi XML ghép từ doan() và bang(),
 *   soTrang: { viTri: 'dau' | 'chan', can, co, phong } hoặc null nếu không đánh số,
 *   trangDauRieng: ẩn số trang ở trang đầu,
 *   tongSoTrang: số trang ghi trong file,
 * }
 */
export function taoDocx(mo) {
  const phong = mo.phong || 'Times New Roman';
  const co = (mo.co || 14) * 2;
  const st = mo.soTrang || null;

  const kieuNoiDung = (ten, loai) =>
    `<Override PartName="/word/${ten}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${loai}+xml"/>`;
  const lk = (id, loai, dich) => `<Relationship Id="${id}" Type="${QH}${loai}" Target="${dich}"/>`;

  const tep = {
    '[Content_Types].xml':
      `${DAU}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      kieuNoiDung('document.xml', 'document.main') +
      kieuNoiDung('styles.xml', 'styles') +
      kieuNoiDung('header1.xml', 'header') +
      kieuNoiDung('header2.xml', 'header') +
      kieuNoiDung('footer1.xml', 'footer') +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      '</Types>',
    '_rels/.rels':
      `${DAU}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      lk('rId1', 'officeDocument', 'word/document.xml') +
      lk('rId2', 'extended-properties', 'docProps/app.xml') +
      '</Relationships>',
    'docProps/app.xml':
      `${DAU}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">` +
      `<Application>Mẫu thử soát thể thức</Application><Pages>${mo.tongSoTrang ?? 2}</Pages></Properties>`,
    'word/_rels/document.xml.rels':
      `${DAU}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      lk('rId1', 'styles', 'styles.xml') +
      lk('rId2', 'header', 'header1.xml') +
      lk('rId3', 'header', 'header2.xml') +
      lk('rId4', 'footer', 'footer1.xml') +
      '</Relationships>',
    'word/styles.xml':
      `${DAU}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr>` +
      `<w:rFonts w:ascii="${phong}" w:hAnsi="${phong}" w:eastAsia="${phong}" w:cs="${phong}"/>` +
      `<w:sz w:val="${co}"/><w:szCs w:val="${co}"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault>` +
      '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '</w:styles>',
    'word/header1.xml': dauChan('hdr', st && st.viTri !== 'chan' ? st : null),
    'word/header2.xml': dauChan('hdr', null),
    'word/footer1.xml': dauChan('ftr', st && st.viTri === 'chan' ? st : null),
    'word/document.xml':
      `${DAU}<w:document ${NS}><w:body>${mo.noiDung}<w:p/>${sectPr(mo)}</w:body></w:document>`,
  };
  return zipSync(Object.fromEntries(Object.entries(tep).map(([k, v]) => [k, strToU8(v)])));
}
