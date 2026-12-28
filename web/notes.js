export const notes = {
  101: [
    'Dùng ngày đặt phòng để lọc thời gian.',
    'Tính cả phòng có 0 lượt đặt.',
    'Xét năm đặt phòng. Cả hai dịch vụ phải được dùng vào ngày nhận phòng.',
    'Xếp hạng theo ngày sử dụng trong quý, sau đó so sánh tổng tiền mọi dịch vụ của các đơn có dùng dịch vụ đó trong quý.',
    'Chỉ xét đơn đã xác nhận ở cả hai bước.',
  ],
  102: [
    'Xét ngày sử dụng trong quý và các đơn đã thanh toán đủ.',
    'Xét ngày đặt phòng. Tính cả phòng có 0 lượt.',
    'Xét năm đặt phòng. Loại đơn có Massage vào bất kỳ ngày nào.',
    'Chỉ xét các đơn đặt trong quý I.',
    'Chỉ xét đơn đã xác nhận ở cả hai bước.',
  ],
  201: [
    'Lọc theo ngày đặt phòng.',
    'Tra “Đã thanh toán” ở THANHTOAN.TTThanhToan. Dùng NgayDat và tính cả phòng có 0 khách.',
    'Xét năm đặt phòng. Loại đơn có Spa vào bất kỳ ngày nào.',
    'Tìm phòng rộng nhất trong số phòng có đơn đặt trong quý III. Chỉ xét đơn của quý đó.',
    'Dùng năm của NgayDat.',
  ],
  202: [
    'Xét ngày sử dụng dịch vụ.',
    'Dùng NgayDat và tính cả phòng có 0 lượt.',
    'Giao dịch trong năm được tính theo NgayDat.',
    'Xếp hạng theo ngày sử dụng trong quý, sau đó so sánh tổng tiền mọi dịch vụ của các đơn có dùng dịch vụ đó trong quý.',
    'Chỉ xét khách có dùng dịch vụ trong đơn đã xác nhận.',
  ],
  301: [
    'Lọc quý theo NgayUngHo.',
    'Tính theo NgayUngHo, kể cả đợt có 0 giao dịch hợp lệ.',
    'So sánh 2 triệu với ThanhTien của riêng dòng Tiền mặt.',
    'Tính tổng số lượng theo vật phẩm rồi xét giá trị toàn giao dịch.',
    'Xếp hạng các đợt đã kết thúc theo tổng TongTien.',
  ],
  302: [
    'Đề ghi “người ủng hộ” nhưng yêu cầu MaNKG. Bản chấm lấy người kêu gọi, năm theo NgayBatDau.',
    'Cộng SoLuong theo vật phẩm, lọc năm theo NgayUngHo.',
    'Lọc theo năm bắt đầu. Xét điều kiện không ủng hộ tiền mặt trong nhóm đợt thỏa điều kiện.',
    'Chỉ xét người có ít nhất một giao dịch.',
    'Chỉ xét giao dịch đã xác nhận. Người đó phải ủng hộ đủ mọi đợt và không có vật phẩm khác.',
  ],
};
export function tip(code, i, db, q) {
  if (q.tip) return q.tip + ' Các cột cần trả về theo thứ tự ' + q.expected[0].columns.join(', ') + '.';
  if (q.event)
    return (
      'Bắt sự kiện ' +
      q.event +
      '. Bản web mô phỏng một UPDATE trong thân trigger. Dùng ' +
      (q.event === 'DELETE'
        ? 'deleted và tính cả khi không còn chi tiết nào.'
        : 'inserted và xử lý cả khi có nhiều dòng thay đổi.')
    );
  if (!i)
    return (
      'Tạo bảng và khai báo khóa trong vùng thực hành trống. CREATE DATABASE ' +
      db +
      ' và USE ' +
      db +
      ' trên dòng riêng được mô phỏng.'
    );
  if (i < 3) return 'Đã tạo sẵn các bảng trống. Viết ràng buộc cho riêng câu này bằng ALTER TABLE.';
  if (i === 3)
    return (
      'Các bảng đang trống. Bản web mô phỏng trigger bằng những dòng thử riêng. Dùng IF EXISTS trên inserted hoặc UPDATE cho đề 302.' +
      (code === '302' ? ' Dùng chuỗi không dấu Da dat muc tieu.' : '')
    );
  return notes[code][i - 4];
}
