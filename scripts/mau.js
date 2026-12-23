// Hai văn bản mẫu, nội dung hoàn toàn giả: một bản đúng quy định, một bản cố ý sai nhiều chỗ.
import { taoDocx, doan, bang } from './tao-docx.js';

const DIEU = [
  'Điều 1. Thành lập Tổ hỗ trợ soát thể thức văn bản của Ủy ban nhân dân xã, gồm các thành viên có tên trong danh sách kèm theo Quyết định này.',
  'Điều 2. Tổ hỗ trợ có nhiệm vụ soát thể thức các văn bản trước khi trình ký, hướng dẫn cán bộ, công chức trình bày văn bản đúng quy định tại Nghị định số 30/2020/NĐ-CP.',
  'Điều 3. Quyết định này có hiệu lực kể từ ngày ký. Văn phòng Hội đồng nhân dân và Ủy ban nhân dân xã, các thành viên có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này.',
];
const CAN_CU = 'Căn cứ Nghị định số 30/2020/NĐ-CP ngày 05 tháng 3 năm 2020 của Chính phủ về công tác văn thư;';
const DE_NGHI = 'Theo đề nghị của Văn phòng Hội đồng nhân dân và Ủy ban nhân dân xã.';

export function mauDung() {
  const nd = (chu, them = {}) => doan({ chu, can: 'both', luiDau: 720, sau: 6, co: 14, ...them });
  const noiDung =
    bang([
      [
        [
          doan({ chu: 'ỦY BAN NHÂN DÂN', can: 'center', dam: true, co: 13 }),
          doan({ chu: 'XÃ MẪU THỬ', can: 'center', dam: true, co: 13 }),
          doan({ chu: 'Số: 05/QĐ-UBND', can: 'center', co: 13, truoc: 6 }),
        ],
        [
          doan({ chu: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', can: 'center', dam: true, co: 12 }),
          doan({ chu: 'Độc lập - Tự do - Hạnh phúc', can: 'center', dam: true, co: 13 }),
          doan({ chu: 'Mẫu Thử, ngày 05 tháng 02 năm 2027', can: 'center', nghieng: true, co: 14, truoc: 6 }),
        ],
      ],
    ]) +
    doan({ chu: 'QUYẾT ĐỊNH', can: 'center', dam: true, co: 14, truoc: 12 }) +
    doan({ chu: 'Về việc thành lập Tổ hỗ trợ soát thể thức văn bản', can: 'center', dam: true, co: 14 }) +
    doan({ chu: 'CHỦ TỊCH ỦY BAN NHÂN DÂN XÃ MẪU THỬ', can: 'center', dam: true, co: 14, truoc: 12, sau: 6 }) +
    nd(CAN_CU, { nghieng: true }) +
    nd(DE_NGHI, { nghieng: true }) +
    doan({ chu: 'QUYẾT ĐỊNH:', can: 'center', dam: true, co: 14, truoc: 6, sau: 6 }) +
    DIEU.map((d) => nd(d)).join('') +
    bang([
      [
        [
          doan({ chu: 'Nơi nhận:', dam: true, nghieng: true, co: 12, truoc: 12 }),
          doan({ chu: '- Như Điều 3;', co: 11 }),
          doan({ chu: '- Chủ tịch, các PCT UBND xã;', co: 11 }),
          doan({ chu: '- Lưu: VT, VP.', co: 11 }),
        ],
        [
          doan({ chu: 'TM. ỦY BAN NHÂN DÂN', can: 'center', dam: true, co: 14, truoc: 12 }),
          doan({ chu: 'CHỦ TỊCH', can: 'center', dam: true, co: 14 }),
          doan(''),
          doan(''),
          doan({ chu: 'Nguyễn Văn A', can: 'center', dam: true, co: 14 }),
        ],
      ],
    ]);
  return taoDocx({
    noiDung,
    soTrang: { viTri: 'dau', can: 'center', co: 14 },
    trangDauRieng: true,
    tongSoTrang: 2,
  });
}

export function mauNhieuLoi() {
  const nd = (chu) => doan({ chu, can: 'left', dong: 480, co: 12 });
  const noiDung =
    bang([
      [
        [
          doan({ chu: 'UBND XÃ MẪU THỬ', can: 'center', dam: true, co: 13 }),
          doan({ chu: 'Số: 5/QĐ-UBND', can: 'center', co: 13 }),
        ],
        [
          doan({ chu: 'Cộng hòa xã hội chủ nghĩa Việt Nam', can: 'center', dam: true, co: 13 }),
          doan({ chu: 'Độc lập – Tự do – Hạnh phúc', can: 'center', dam: true, co: 13 }),
          doan({ chu: 'Mẫu Thử ngày 5 tháng 2 năm 2027', can: 'center', co: 13 }),
        ],
      ],
    ]) +
    doan({ chu: 'QUYẾT ĐỊNH', can: 'center', co: 14 }) +
    doan({ chu: 'Về việc thành lập Tổ hỗ trợ soát thể thức văn bản', can: 'center', co: 14 }) +
    nd(CAN_CU) +
    nd(DIEU[0]) +
    nd('      ' + DIEU[1]) +
    nd(DIEU[2]) +
    bang([
      [
        [
          doan({ chu: 'Nơi nhận:', dam: true, co: 12 }),
          doan({ chu: '- Như Điều 3', co: 12 }),
          doan({ chu: '- Lưu VT', co: 12 }),
        ],
        [
          doan({ chu: 'T/M ỦY BAN NHÂN DÂN', can: 'center', dam: true, co: 14 }),
          doan({ chu: 'CHỦ TỊCH', can: 'center', dam: true, co: 14 }),
          doan({ chu: 'Nguyễn Văn A', can: 'center', dam: true, co: 14 }),
        ],
      ],
    ]);
  return taoDocx({
    le: { tren: 15, duoi: 20, trai: 25, phai: 25 },
    phong: 'Arial',
    co: 12,
    noiDung,
    soTrang: { viTri: 'chan', can: 'right', co: 12 },
    trangDauRieng: false,
    tongSoTrang: 2,
  });
}
