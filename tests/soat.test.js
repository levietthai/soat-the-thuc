import { describe, it, expect } from 'vitest';
import { soatVanBan, LoiFile } from '../src/soat/index.js';
import { mauDung, mauNhieuLoi } from '../scripts/mau.js';

const loi = (kq) => kq.ketQua.filter((k) => k.muc === 'loi');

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

describe('file không phải .docx', () => {
  it('báo rõ khi là file .doc kiểu cũ', () => {
    expect(() => soatVanBan(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 1, 2, 3, 4]))).toThrow(LoiFile);
  });
  it('báo rõ khi là file PDF', () => {
    expect(() => soatVanBan(new TextEncoder().encode('%PDF-1.7'))).toThrow(/PDF/);
  });
});
