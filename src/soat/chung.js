// Những hàm dùng chung cho các phần soát
import { PHONG_CHU } from './quy-tac.js';

// Mức kết quả
export const LOI = 'loi'; // sai quy định
export const XEM = 'xem'; // có thể sai, người soát cần xem lại
export const DAT = 'dat'; // đạt

// Word đo bằng "twip": 1 inch = 1440 twip = 25,4 mm
export const mm = (twip) => (twip / 1440) * 25.4;

// 12.7 -> "12,7"
export const soVN = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
export const khoang = ([a, b], donVi) => (a === b ? `${soVN(a)} ${donVi}` : `${soVN(a)}–${soVN(b)} ${donVi}`);
export const trongKhoang = (x, [a, b], saiSo = 0) => x >= a - saiSo && x <= b + saiSo;

export const gon = (s) => s.replace(/[\s\u00a0]+/g, ' ').trim();
export const laPhongChuan = (ten) => !!ten && ten.trim().toLowerCase() === PHONG_CHU.toLowerCase();

// Trích vài chữ đầu của đoạn để người dùng tìm lại trong Word (Ctrl+F)
export function trich(doan, dai = 70) {
  const s = gon(doan.chu);
  return '“' + (s.length > dai ? s.slice(0, dai) + '…' : s) + '”';
}

// Liệt kê tối đa 5 đoạn làm ví dụ, kèm số đoạn còn lại
export function viDu(dsDoan, toiDa = 5) {
  const ds = [...new Set(dsDoan)];
  return { viTri: ds.slice(0, toiDa).map((d) => trich(d)), conNua: Math.max(0, ds.length - toiDa) };
}

export const ketQua = (ma, nhom, ten, muc, noiDung, them = {}) => ({ ma, nhom, ten, muc, noiDung, ...them });
