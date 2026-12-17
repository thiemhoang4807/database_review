-- IT004 | QLRESORT | Du lieu da an danh. Tao va chon mot CSDL trong truoc khi chay.
SET DATEFORMAT ymd;
GO
CREATE TABLE PHONG (
    MaPH char(5),
    LoaiPhong varchar(50),
    GiaPhong money,
    TinhTrangPhong varchar(20),
    DienTich float,
    PRIMARY KEY (MaPH)
);

CREATE TABLE DICHVU (
    MaDV char(5),
    TenDV varchar(50),
    DonGia money,
    PRIMARY KEY (MaDV)
);

CREATE TABLE KHACHHANG (
    MaKH char(5),
    HoTen varchar(50),
    CCCD varchar(12),
    NgaySinh smalldatetime,
    GioiTinh varchar(10),
    SoDT varchar(15),
    Email varchar(50),
    DiaChi varchar(150),
    PRIMARY KEY (MaKH)
);

CREATE TABLE DATPHONG (
    MaDatPhong char(5),
    MaKH char(5),
    MaPH char(5),
    NgayDat smalldatetime,
    NgayCheckIn smalldatetime,
    NgayCheckOut smalldatetime,
    TrangThai varchar(20),
    PRIMARY KEY (MaDatPhong),
    FOREIGN KEY (MaKH) REFERENCES KHACHHANG(MaKH),
    FOREIGN KEY (MaPH) REFERENCES PHONG(MaPH)
);

CREATE TABLE THANHTOAN (
    MaThanhToan char(5),
    MaDatPhong char(5),
    SoTien money,
    PTThanhToan varchar(20),
    TTThanhToan varchar(20),
    NgayThanhToan smalldatetime,
    PRIMARY KEY (MaThanhToan),
    FOREIGN KEY (MaDatPhong) REFERENCES DATPHONG(MaDatPhong)
);

CREATE TABLE CTDICHVU (
    MaDatPhong char(5),
    MaDV char(5),
    NgaySuDung smalldatetime,
    SoLuong int,
    ThanhTien money,
    PRIMARY KEY (MaDatPhong, MaDV, NgaySuDung),
    FOREIGN KEY (MaDatPhong) REFERENCES DATPHONG(MaDatPhong),
    FOREIGN KEY (MaDV) REFERENCES DICHVU(MaDV)
);
GO
INSERT INTO PHONG VALUES
(N'PH001',N'Deluxe',5200000,N'Da dat',55.0),
(N'PH002',N'Deluxe',5000000,N'Trong',45.0),
(N'PH003',N'Suite',7000000,N'Da dat',35.0),
(N'PH004',N'Suite',7000000,N'Trong',35.0),
(N'PH005',N'Standard',1500000,N'Dang o',25.0),
(N'PH006',N'Standard',1200000,N'Dang o',22.0),
(N'PH007',N'Deluxe',5200000,N'Trong',58.0),
(N'PH008',N'Deluxe',8000000,N'Dang o',59.0),
(N'PH009',N'Suite',6500000,N'Trong',40.0),
(N'PH010',N'Standard',1800000,N'Dang bao tri',26.0),
(N'PH011',N'Superior',2500000,N'Dang o',30.0),
(N'PH012',N'Superior',3000000,N'Da dat',32.0);

INSERT INTO DICHVU VALUES
(N'DV001',N'Spa',800000),
(N'DV002',N'Massage',500000),
(N'DV003',N'An uong',300000),
(N'DV004',N'Khu vui choi',400000),
(N'DV005',N'Dua don san bay',700000),
(N'DV006',N'Giat ui',200000),
(N'DV007',N'Thue xe',900000),
(N'DV008',N'Yoga buoi sang',600000),
(N'DV009',N'Thue huong dan vien',1200000),
(N'DV010',N'Tham quan bien bang cano',1500000);

INSERT INTO KHACHHANG VALUES
(N'KH001',N'Khach hang 01',N'MAU000000001',N'1991-01-01',N'Nu',N'090XXX0001',N'mau01@example.invalid',N'Khu 01'),
(N'KH002',N'Khach hang 02',N'MAU000000002',N'1992-01-01',N'Nam',N'090XXX0002',N'mau02@example.invalid',N'Khu 02'),
(N'KH003',N'Khach hang 03',N'MAU000000003',N'1993-01-01',N'Nu',N'090XXX0003',N'mau03@example.invalid',N'Khu 03'),
(N'KH004',N'Khach hang 04',N'MAU000000004',N'1994-01-01',N'Nam',N'090XXX0004',N'mau04@example.invalid',N'Khu 04'),
(N'KH005',N'Khach hang 05',N'MAU000000005',N'1995-01-01',N'Nu',N'090XXX0005',N'mau05@example.invalid',N'Khu 05'),
(N'KH006',N'Khach hang 06',N'MAU000000006',N'1996-01-01',N'Nam',N'090XXX0006',N'mau06@example.invalid',N'Khu 06'),
(N'KH007',N'Khach hang 07',N'MAU000000007',N'1997-01-01',N'Nu',N'090XXX0007',N'mau07@example.invalid',N'Khu 07'),
(N'KH008',N'Khach hang 08',N'MAU000000008',N'1998-01-01',N'Nam',N'090XXX0008',N'mau08@example.invalid',N'Khu 08'),
(N'KH009',N'Khach hang 09',N'MAU000000009',N'1999-01-01',N'Nu',N'090XXX0009',N'mau09@example.invalid',N'Khu 09'),
(N'KH010',N'Khach hang 10',N'MAU000000010',N'1990-01-01',N'Nam',N'090XXX0010',N'mau10@example.invalid',N'Khu 10'),
(N'KH011',N'Khach hang 11',N'MAU000000011',N'1991-01-01',N'Nu',N'090XXX0011',N'mau11@example.invalid',N'Khu 11'),
(N'KH012',N'Khach hang 12',N'MAU000000012',N'1992-01-01',N'Nam',N'090XXX0012',N'mau12@example.invalid',N'Khu 12'),
(N'KH013',N'Khach hang 13',N'MAU000000013',N'1993-01-01',N'Nu',N'090XXX0013',N'mau13@example.invalid',N'Khu 13'),
(N'KH014',N'Khach hang 14',N'MAU000000014',N'1994-01-01',N'Nam',N'090XXX0014',N'mau14@example.invalid',N'Khu 14'),
(N'KH015',N'Khach hang 15',N'MAU000000015',N'1995-01-01',N'Nu',N'090XXX0015',N'mau15@example.invalid',N'Khu 15');

INSERT INTO DATPHONG VALUES
(N'DP001',N'KH002',N'PH002',N'2024-09-01',N'2024-09-10',N'2024-09-14',N'Da thanh toan'),
(N'DP002',N'KH005',N'PH009',N'2024-09-15',N'2024-09-25',N'2024-09-30',N'Da thanh toan'),
(N'DP003',N'KH003',N'PH005',N'2024-10-01',N'2024-10-10',N'2024-10-13',N'Da xac nhan'),
(N'DP004',N'KH004',N'PH001',N'2024-10-05',N'2024-10-20',N'2024-10-25',N'Da xac nhan'),
(N'DP005',N'KH006',N'PH003',N'2024-11-02',N'2024-11-15',N'2024-11-20',N'Da huy'),
(N'DP006',N'KH007',N'PH004',N'2024-12-05',N'2024-12-24',N'2024-12-28',N'Da xac nhan'),
(N'DP007',N'KH001',N'PH003',N'2025-01-02',N'2025-01-10',N'2025-01-15',N'Da xac nhan'),
(N'DP008',N'KH008',N'PH001',N'2025-01-05',N'2025-01-18',N'2025-01-22',N'Da xac nhan'),
(N'DP009',N'KH009',N'PH009',N'2025-02-01',N'2025-02-10',N'2025-02-14',N'Da xac nhan'),
(N'DP010',N'KH010',N'PH005',N'2025-02-25',N'2025-03-05',N'2025-03-10',N'Dang o'),
(N'DP011',N'KH011',N'PH007',N'2025-03-10',N'2025-03-20',N'2025-03-25',N'Da xac nhan'),
(N'DP012',N'KH012',N'PH004',N'2025-04-01',N'2025-04-10',N'2025-04-15',N'Da xac nhan'),
(N'DP013',N'KH013',N'PH008',N'2025-04-20',N'2025-05-01',N'2025-05-07',N'Dang o'),
(N'DP014',N'KH014',N'PH002',N'2025-05-25',N'2025-06-05',N'2025-06-12',N'Da xac nhan'),
(N'DP015',N'KH015',N'PH001',N'2025-06-30',N'2025-07-08',N'2025-07-15',N'Da xac nhan'),
(N'DP016',N'KH002',N'PH008',N'2025-07-20',N'2025-08-01',N'2025-08-06',N'Da xac nhan'),
(N'DP017',N'KH004',N'PH009',N'2025-08-25',N'2025-09-05',N'2025-09-10',N'Da xac nhan'),
(N'DP018',N'KH006',N'PH003',N'2025-09-30',N'2025-10-10',N'2025-10-16',N'Da xac nhan'),
(N'DP019',N'KH010',N'PH012',N'2025-10-25',N'2025-11-05',N'2025-11-12',N'Cho xac nhan'),
(N'DP020',N'KH013',N'PH007',N'2025-11-20',N'2025-12-05',N'2025-12-10',N'Da xac nhan');

INSERT INTO THANHTOAN VALUES
(N'TT001',N'DP001',4800000,N'Chuyen khoan',N'Da thanh toan',N'2024-09-14'),
(N'TT002',N'DP002',7200000,N'Tien mat',N'Da thanh toan',N'2024-09-30'),
(N'TT003',N'DP003',2000000,N'Chuyen khoan',N'Da thanh toan',N'2024-10-13'),
(N'TT004',N'DP004',3500000,N'Voucher',N'Da thanh toan',N'2024-10-25'),
(N'TT005',N'DP005',0,N'Tien mat',N'Chua thanh toan',NULL),
(N'TT006',N'DP006',5600000,N'Chuyen khoan',N'Da thanh toan',N'2024-12-28'),
(N'TT007',N'DP007',6500000,N'Chuyen khoan',N'Da thanh toan',N'2025-01-15'),
(N'TT008',N'DP008',8200000,N'Tien mat',N'Da thanh toan',N'2025-01-22'),
(N'TT009',N'DP009',5000000,N'Chuyen khoan',N'Da thanh toan',N'2025-02-14'),
(N'TT010',N'DP010',3000000,N'Tien mat',N'Thanh toan mot phan',N'2025-03-08'),
(N'TT011',N'DP011',6200000,N'Tien mat',N'Da thanh toan',N'2025-03-25'),
(N'TT012',N'DP012',7100000,N'Chuyen khoan',N'Da thanh toan',N'2025-04-15'),
(N'TT013',N'DP013',0,N'Tien mat',N'Chua thanh toan',NULL),
(N'TT014',N'DP014',5400000,N'Chuyen khoan',N'Da thanh toan',N'2025-06-12'),
(N'TT015',N'DP015',5100000,N'Tien mat',N'Da thanh toan',N'2025-07-15'),
(N'TT016',N'DP016',6000000,N'Chuyen khoan',N'Da thanh toan',N'2025-08-06'),
(N'TT017',N'DP017',5800000,N'Tien mat',N'Da thanh toan',N'2025-09-10'),
(N'TT018',N'DP018',6600000,N'Chuyen khoan',N'Da thanh toan',N'2025-10-16'),
(N'TT019',N'DP019',0,N'Chuyen khoan',N'Chua thanh toan',NULL),
(N'TT020',N'DP020',5900000,N'Tien mat',N'Da thanh toan',N'2025-12-10');

INSERT INTO CTDICHVU VALUES
(N'DP002',N'DV003',N'2024-09-26',2,600000),
(N'DP002',N'DV001',N'2024-09-27',1,800000),
(N'DP002',N'DV002',N'2024-09-28',1,500000),
(N'DP003',N'DV002',N'2024-10-06',1,500000),
(N'DP003',N'DV006',N'2024-10-07',2,400000),
(N'DP004',N'DV001',N'2024-10-20',1,800000),
(N'DP004',N'DV003',N'2024-10-21',1,300000),
(N'DP005',N'DV004',N'2024-11-17',1,400000),
(N'DP005',N'DV003',N'2024-11-18',2,600000),
(N'DP006',N'DV001',N'2024-12-24',1,800000),
(N'DP006',N'DV008',N'2024-12-26',1,600000),
(N'DP008',N'DV001',N'2025-01-18',1,800000),
(N'DP008',N'DV002',N'2025-01-18',1,500000),
(N'DP007',N'DV002',N'2025-01-10',1,500000),
(N'DP009',N'DV001',N'2025-02-10',1,800000),
(N'DP010',N'DV002',N'2025-03-06',1,500000),
(N'DP011',N'DV004',N'2025-03-20',1,400000),
(N'DP011',N'DV007',N'2025-03-22',1,900000),
(N'DP011',N'DV001',N'2025-03-20',1,800000),
(N'DP011',N'DV002',N'2025-03-21',1,500000),
(N'DP012',N'DV001',N'2025-04-10',1,800000),
(N'DP012',N'DV002',N'2025-04-10',1,500000),
(N'DP012',N'DV003',N'2025-04-12',2,600000),
(N'DP013',N'DV003',N'2025-05-03',1,300000),
(N'DP014',N'DV003',N'2025-06-05',1,300000),
(N'DP014',N'DV002',N'2025-06-05',1,500000),
(N'DP015',N'DV002',N'2025-07-08',1,500000),
(N'DP015',N'DV001',N'2025-07-08',1,800000),
(N'DP015',N'DV003',N'2025-07-09',2,600000),
(N'DP016',N'DV002',N'2025-08-01',1,500000),
(N'DP016',N'DV003',N'2025-08-03',1,300000),
(N'DP017',N'DV010',N'2025-09-05',1,1500000),
(N'DP017',N'DV003',N'2025-09-08',1,300000),
(N'DP018',N'DV004',N'2025-10-10',1,400000),
(N'DP018',N'DV009',N'2025-10-12',1,1200000),
(N'DP020',N'DV001',N'2025-12-06',1,800000),
(N'DP020',N'DV002',N'2025-12-07',1,500000),
(N'DP020',N'DV003',N'2025-12-08',2,600000);
GO
