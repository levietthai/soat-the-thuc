import { describe, it, expect } from 'vitest';
import { soatVanBan, LoiFile } from '../src/soat/index.js';
import { mauDung, mauNhieuLoi } from '../scripts/mau.js';
import { taoDocx, doan, bang, ngatPhan } from '../scripts/tao-docx.js';

const loi = (kq) => kq.ketQua.filter((k) => k.muc === 'loi');

// Văn bản ngắn dựng riêng cho từng kiểm thử (nội dung giả)
const soat = (noiDung, mo = {}) =>
  soatVanBan(taoDocx({ noiDung, soTrang: { viTri: 'dau' }, trangDauRieng: true, ...mo }));
const theoMa = (kq, ma) => kq.ketQua.filter((k) => k.ma === ma);

describe('văn bản đúng quy định', () => {
  it('không báo lỗi nào', () => {
    expect(loi(soatVanBan(mauDung()))).toEqual([]);
  });

  it('nhận ra các thành phần thể thức', () => {
    const ma = soatVanBan(mauDung()).ketQua.map((k) => k.ma);
    for (const m of ['quoc-hieu', 'tieu-ngu', 'so-ky-hieu', 'ngay-thang', 'ten-loai', 'trich-yeu', 'noi-nhan', 'quyen-han']) {
      expect(ma, m).toContain(m);
    }
    expect(ma).not.toContain('khong-thay');
  });
});

describe('văn bản sai nhiều chỗ', () => {
  const kq = soatVanBan(mauNhieuLoi());
  const ma = new Set(loi(kq).map((k) => k.ma));

  it.each([
    'le-tren', 'le-trai', 'le-phai',
    'phong-chu', 'co-chu-noi-dung',
    'can-deu', 'lui-dau-dong', 'cach-doan', 'gian-dong',
    'so-trang',
    'quoc-hieu', 'tieu-ngu', 'so-ky-hieu', 'ngay-thang', 'ten-loai', 'noi-nhan', 'quyen-han',
  ])('bắt được lỗi %s', (m) => {
    expect(ma.has(m)).toBe(true);
  });

  it('không báo lề dưới, vì lề dưới đang đúng', () => {
    expect(ma.has('le-duoi')).toBe(false);
  });

  it('nêu rõ từng chỗ sai ở dòng ngày tháng', () => {
    const nt = loi(kq).find((k) => k.ma === 'ngay-thang');
    expect(nt.noiDung).toContain('dấu phẩy');
    expect(nt.noiDung).toContain('ngày 05');
    expect(nt.noiDung).toContain('tháng 02');
    expect(nt.noiDung).toContain('nghiêng');
  });
});

describe('dòng ngày tháng', () => {
  const ngay = (chu) => soat(doan({ chu, nghieng: true }));

  it.each(['10', '11', '12'])('không nhắc gì khi viết “tháng %s”', (t) => {
    expect(theoMa(ngay(`Mẫu Thử, ngày 15 tháng ${t} năm 2026`), 'ngay-thang-0')).toEqual([]);
  });

  it('nhắc xem lại khi viết “tháng 03”', () => {
    expect(theoMa(ngay('Mẫu Thử, ngày 15 tháng 03 năm 2026'), 'ngay-thang-0')[0].muc).toBe('xem');
  });

  it('chấp nhận ngày để trống chờ ký', () => {
    const kq = ngay('Mẫu Thử, ngày      tháng 12 năm 2026');
    expect(theoMa(kq, 'ngay-thang')[0].muc).toBe('dat');
    expect(theoMa(kq, 'ngay-thang-0')).toEqual([]);
  });
});

describe('trang đặt ngang', () => {
  const NGANG = [16838, 11906];

  it('chấp nhận phụ lục đặt ngang ở phần sau', () => {
    const kq = soat(doan('Nội dung chính.') + ngatPhan({ trangDauRieng: true }) + doan('Phụ lục'), { khoGiay: NGANG });
    const giay = kq.ketQua.filter((k) => k.nhom === 'Khổ giấy và lề trang');
    expect(giay.filter((k) => k.muc !== 'dat')).toEqual([]);
    expect(giay.map((k) => k.ten)).toContain('Hướng giấy (phần 2)');
  });

  it('nhắc xem lại khi phần đầu văn bản đặt ngang', () => {
    expect(theoMa(soat(doan('Nội dung chính.'), { khoGiay: NGANG }), 'kho-giay')[0].muc).toBe('xem');
  });
});

describe('cỡ chữ trong bảng', () => {
  const o = (chu) => [doan({ chu, co: 10.5 })];

  it('không soát cỡ chữ trong bảng số liệu', () => {
    const kq = soat(bang([[o('STT'), o('Tên nhiệm vụ'), o('Ghi chú')], [o('1'), o('Nhiệm vụ mẫu'), o('')]], [800, 4000, 3000]));
    const coChu = theoMa(kq, 'co-chu');
    expect(coChu.filter((k) => k.muc === 'loi')).toEqual([]);
    expect(coChu[0].noiDung).toContain('Không xét chữ trong bảng nội dung');
  });

  it('vẫn soát cỡ chữ trong bảng phần đầu văn bản', () => {
    const kq = soat(bang([[o('ỦY BAN NHÂN DÂN'), [doan({ chu: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', co: 12, dam: true })]]]));
    expect(theoMa(kq, 'co-chu').some((k) => k.muc === 'loi')).toBe(true);
  });
});

describe('số thứ tự phụ lục', () => {
  const phuLuc = (...so) => so.map((s) => doan({ chu: `Phụ lục ${s}`, can: 'center', dam: true })).join('');

  it('báo lỗi khi có từ hai phụ lục mà đánh số 1, 2, 3', () => {
    const [k] = theoMa(soat(phuLuc(1, 2, 3)), 'phu-luc');
    expect(k.muc).toBe('loi');
    expect(k.cachSua).toContain('Phụ lục I, Phụ lục II, Phụ lục III');
  });

  it('đạt khi đánh số La Mã', () => {
    expect(theoMa(soat(phuLuc('I', 'II')), 'phu-luc')[0].muc).toBe('dat');
  });

  it('không xét khi chỉ có một phụ lục', () => {
    expect(theoMa(soat(phuLuc(1)), 'phu-luc')).toEqual([]);
  });

  it('không nhầm câu văn nhắc đến phụ lục với dòng đầu phụ lục', () => {
    const kq = soat(doan('Phụ lục 1 kèm theo công văn này.') + doan('Phụ lục 2 gồm danh mục nhiệm vụ.'));
    expect(theoMa(kq, 'phu-luc')).toEqual([]);
  });
});

describe('file không phải .docx', () => {
  it('báo rõ khi là file .doc kiểu cũ', () => {
    expect(() => soatVanBan(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 1, 2, 3, 4]))).toThrow(LoiFile);
  });
  it('báo rõ khi là file PDF', () => {
    expect(() => soatVanBan(new TextEncoder().encode('%PDF-1.7'))).toThrow(/PDF/);
  });
});
