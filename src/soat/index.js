// Điểm vào: nhận nội dung file .docx, trả về danh sách kết quả soát
import { docDocx, LoiFile } from './doc-docx.js';
import { soatKhoGiayVaLe, soatSoTrang } from './soat-trang.js';
import { soatChu } from './soat-chu.js';
import { soatThanhPhan } from './soat-thanh-phan.js';

export { LoiFile };

// Thứ tự các nhóm khi hiển thị
export const THU_TU_NHOM = [
  'Khổ giấy và lề trang',
  'Phông và cỡ chữ',
  'Đoạn văn phần nội dung',
  'Số trang',
  'Thành phần thể thức',
];

export function soatVanBan(duLieu) {
  const vb = docDocx(duLieu);
  const tp = soatThanhPhan(vb);
  const ketQua = [...soatKhoGiayVaLe(vb), ...soatChu(vb, tp.daXet), ...soatSoTrang(vb), ...tp.ketQua];
  return { ketQua, soTrang: vb.soTrang, soDoan: vb.doan.filter((d) => d.chu.trim()).length };
}
