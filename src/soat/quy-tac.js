// =====================================================================
//  QUY TẮC SOÁT THỂ THỨC VĂN BẢN HÀNH CHÍNH
//  Căn cứ: Nghị định 30/2020/NĐ-CP về công tác văn thư, Phụ lục I.
//  Khi quy định thay đổi: sửa số liệu trong file này, rồi sửa NGAY_CAP_NHAT.
//  Đơn vị: mm cho khổ giấy, lề, lùi đầu dòng; pt (điểm) cho cỡ chữ, khoảng cách.
// =====================================================================

export const CAN_CU = 'Nghị định 30/2020/NĐ-CP, Phụ lục I';
export const NGAY_CAP_NHAT = '24/12/2026';

// Khổ giấy A4, trình bày theo chiều dọc
export const KHO_GIAY = { rong: 210, cao: 297, saiSo: 1 };

// Lề trang (mm)
export const LE = {
  tren: { ten: 'Lề trên', tu: 20, den: 25 },
  duoi: { ten: 'Lề dưới', tu: 20, den: 25 },
  trai: { ten: 'Lề trái', tu: 30, den: 35 },
  phai: { ten: 'Lề phải', tu: 15, den: 20 },
};
// Word lưu số đo theo đơn vị riêng rồi làm tròn, nên cho phép lệch một chút
export const SAI_SO_MM = 0.3;

export const PHONG_CHU = 'Times New Roman';

// Cỡ chữ (pt) cho từng thành phần: [nhỏ nhất, lớn nhất]
export const CO_CHU = {
  // Công cụ tự đặt, không phải một điều riêng của NĐ 30: các thành phần thể thức có cỡ
  // từ 11 (dòng nơi nhận) đến 14 pt, nên chữ ngoài khoảng này thường là sai.
  // Không áp dụng cho bảng nội dung (bảng số liệu, biểu mẫu): NĐ 30 không quy định cỡ chữ trong bảng.
  chung: [11, 14],
  noiDung: [13, 14],
  quocHieu: [12, 13],
  tieuNgu: [13, 14],
  soKyHieu: [13, 13],
  diaDanhNgay: [13, 14],
  tenLoai: [13, 14],
  tichYeu: [13, 14],
  tichYeuCongVan: [12, 13],
  noiNhan: [12, 12], // chữ "Nơi nhận:"
  noiNhanDong: [11, 11], // các dòng liệt kê nơi nhận
  quyenHanKy: [13, 14],
  soTrang: [13, 14],
};

// Đoạn văn phần nội dung
export const DOAN_VAN = {
  luiDauDong: [10, 12.7], // mm: lùi 1 cm hoặc 1,27 cm
  cachDoanToiThieu: 6, // pt
  gianDong: [1, 1.5], // từ dòng đơn đến 1,5 dòng
  gianDongCoDinhToiThieu: 15, // pt, khi chọn "Exactly"
  // Chỉ xét đoạn từ 90 ký tự trở lên, nằm ngoài bảng:
  // đoạn ngắn căn kiểu nào trông cũng như nhau nên dễ báo nhầm.
  doDaiToiThieu: 90,
};

export const QUOC_HIEU = ['CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 'CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM'];
export const TIEU_NGU = 'Độc lập - Tự do - Hạnh phúc';

// Tên loại văn bản hành chính (trừ công văn, vì công văn không ghi tên loại)
export const TEN_LOAI = [
  'NGHỊ QUYẾT', 'QUYẾT ĐỊNH', 'CHỈ THỊ', 'QUY CHẾ', 'QUY ĐỊNH', 'THÔNG CÁO', 'THÔNG BÁO',
  'HƯỚNG DẪN', 'CHƯƠNG TRÌNH', 'KẾ HOẠCH', 'PHƯƠNG ÁN', 'ĐỀ ÁN', 'DỰ ÁN', 'BÁO CÁO',
  'BIÊN BẢN', 'TỜ TRÌNH', 'HỢP ĐỒNG', 'CÔNG ĐIỆN', 'BẢN GHI NHỚ', 'BẢN THỎA THUẬN',
  'BẢN THOẢ THUẬN', 'GIẤY ỦY QUYỀN', 'GIẤY UỶ QUYỀN', 'GIẤY MỜI', 'GIẤY GIỚI THIỆU',
  'GIẤY NGHỈ PHÉP', 'PHIẾU GỬI', 'PHIẾU CHUYỂN', 'PHIẾU BÁO', 'THƯ CÔNG',
];

// Chữ viết tắt quyền hạn của người ký
export const QUYEN_HAN = ['TM.', 'KT.', 'TL.', 'TUQ.', 'Q.'];

// Văn bản có từ chừng này phụ lục trở lên thì đánh số phụ lục bằng chữ số La Mã (Phụ lục I, II...)
export const PHU_LUC_LA_MA_TU = 2;

// Những mục công cụ CHƯA soát: luôn hiện cho người dùng biết
export const CHUA_SOAT = [
  'Vị trí các thành phần trên trang, độ dài các đường kẻ ngang.',
  'Tên cơ quan ban hành, cơ quan chủ quản; dấu chỉ độ khẩn, độ mật.',
  'Chữ ký, con dấu, thẩm quyền ký.',
  'Nội dung, chính tả, căn cứ pháp lý còn hiệu lực hay không.',
  'Viết hoa, viết tắt theo Phụ lục II.',
  'Văn bản của Đảng và văn bản quy phạm pháp luật (áp dụng quy định khác).',
  'Định dạng đến từ kiểu bảng (table style), hộp văn bản, chú thích cuối trang.',
  'Lề của trang đặt ngang, cỡ chữ trong bảng số liệu và biểu mẫu: NĐ 30 không quy định riêng.',
  'File .doc kiểu cũ, file PDF, ảnh chụp hoặc bản scan.',
];
