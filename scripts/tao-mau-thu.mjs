// Chạy: npm run mau-thu
// Tạo lại các file Word mẫu (nội dung giả) trong thư mục mau-thu/ để thử công cụ.
import { mkdirSync, writeFileSync } from 'node:fs';
import { mauDung, mauNhieuLoi } from './mau.js';

const thuMuc = new URL('../mau-thu/', import.meta.url);
mkdirSync(thuMuc, { recursive: true });
writeFileSync(new URL('dung-quy-dinh.docx', thuMuc), mauDung());
writeFileSync(new URL('nhieu-loi.docx', thuMuc), mauNhieuLoi());
console.log('Đã tạo mau-thu/dung-quy-dinh.docx và mau-thu/nhieu-loi.docx');
