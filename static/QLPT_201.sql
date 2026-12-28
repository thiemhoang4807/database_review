-- IT004 | HK1 2024-2025 | QLPT_201 | Du lieu mo phong. Chon mot CSDL trong truoc khi chay.
SET DATEFORMAT ymd;
GO
CREATE TABLE PHONGTRO (
    MaPT char(5),
    TenPT nvarchar(50),
    DienTich float,
    LoaiPT nvarchar(15),
    GiaPT money,
    TinhTrangPT nvarchar(20),
    PRIMARY KEY (MaPT)
);

CREATE TABLE CUDAN (
    MaCD char(5),
    HoTen nvarchar(50),
    CCCD nvarchar(12),
    DiaChi nvarchar(100),
    SoDT varchar(15),
    NgayThue smalldatetime,
    TrangThaiCD nvarchar(15),
    PRIMARY KEY (MaCD)
);

CREATE TABLE HOPDONG (
    MaHD char(5),
    MaCD char(5),
    MaPT char(5),
    NgayKy smalldatetime,
    NgayHetHan smalldatetime,
    TrangThaiHD nvarchar(20),
    PRIMARY KEY (MaHD),
    FOREIGN KEY (MaCD) REFERENCES CUDAN(MaCD),
    FOREIGN KEY (MaPT) REFERENCES PHONGTRO(MaPT)
);

CREATE TABLE DICHVU (
    MaDV char(5),
    TenDV nvarchar(50),
    DonGia money,
    PRIMARY KEY (MaDV)
);

CREATE TABLE PHIEUTINHTIEN (
    MaPTT char(5),
    MaHD char(5),
    SoTienDichVu money,
    SoTienThuePT money,
    TongTienTT money,
    NgayTinhTien smalldatetime,
    TinhTrangTT nvarchar(20),
    PhuongThucTT nvarchar(20),
    PRIMARY KEY (MaPTT),
    FOREIGN KEY (MaHD) REFERENCES HOPDONG(MaHD)
);

CREATE TABLE CHITIETTTDV (
    MaPTT char(5),
    MaDV char(5),
    ChiSoDV float,
    ThanhTien money,
    PRIMARY KEY (MaPTT, MaDV),
    FOREIGN KEY (MaPTT) REFERENCES PHIEUTINHTIEN(MaPTT),
    FOREIGN KEY (MaDV) REFERENCES DICHVU(MaDV)
);
GO
INSERT INTO PHONGTRO VALUES
(N'PT001',N'Phòng 1',40,N'Kiot',6500000,N'Đã cho thuê'),
(N'PT002',N'Phòng 2',40,N'Kiot',6000000,N'Đã cho thuê'),
(N'PT003',N'Phòng 3',32,N'Có gác xép',5500000,N'Đã cho thuê'),
(N'PT004',N'Phòng 4',25,N'Không gác xép',3000000,N'Đã cho thuê'),
(N'PT005',N'Phòng 5',20,N'Có gác xép',5000000,N'Đã cho thuê'),
(N'PT006',N'Phòng 6',19,N'Không gác xép',1800000,N'Trống'),
(N'PT007',N'Phòng 7',23,N'Không gác xép',4200000,N'Đã cho thuê'),
(N'PT008',N'Phòng 8',45,N'Có gác xép',7000000,N'Trống'),
(N'PT009',N'Phòng 9',40,N'Không gác xép',2500000,N'Trống');

INSERT INTO CUDAN VALUES
(N'CD001',N'Cư dân 1',N'MAU1',N'Khu 1',N'DT1',N'2024-01-01',N'Đang ở'),
(N'CD002',N'Cư dân 2',N'MAU2',N'Khu 2',N'DT2',N'2023-01-01',N'Đang ở'),
(N'CD003',N'Cư dân 3',N'MAU3',N'Khu 3',N'DT3',N'2023-01-01',N'Đang ở'),
(N'CD004',N'Cư dân 4',N'MAU4',N'Khu 4',N'DT4',N'2024-01-01',N'Đã rời đi'),
(N'CD005',N'Cư dân 5',N'MAU5',N'Khu 5',N'DT5',N'2023-01-01',N'Đã rời đi'),
(N'CD006',N'Cư dân 6',N'MAU6',N'Khu 6',N'DT6',N'2021-01-01',N'Đã rời đi'),
(N'CD007',N'Cư dân 7',N'MAU7',N'Khu 7',N'DT7',N'2023-01-01',N'Đang ở'),
(N'CD008',N'Cư dân 8',N'MAU8',N'Khu 8',N'DT8',N'2023-01-01',N'Đang ở'),
(N'CD009',N'Cư dân 9',N'MAU9',N'Khu 9',N'DT9',NULL,N'Đã rời đi');

INSERT INTO HOPDONG VALUES
(N'HD001',N'CD001',N'PT001',N'2024-01-01',N'2025-12-31',N'Đang thuê'),
(N'HD002',N'CD001',N'PT003',N'2024-01-01',N'2024-12-31',N'Đã hết hạn'),
(N'HD003',N'CD001',N'PT002',N'2024-01-01',N'2025-12-31',N'Đang thuê'),
(N'HD004',N'CD002',N'PT004',N'2024-01-01',N'2025-12-31',N'Đang thuê'),
(N'HD005',N'CD003',N'PT007',N'2024-01-01',N'2025-12-31',N'Đang thuê'),
(N'HD006',N'CD004',N'PT005',N'2024-01-01',N'2024-12-31',N'Đã hết hạn'),
(N'HD007',N'CD005',N'PT008',N'2023-01-01',N'2024-12-31',N'Đã hết hạn'),
(N'HD008',N'CD006',N'PT006',N'2021-01-01',N'2021-12-31',N'Đã hết hạn'),
(N'HD009',N'CD002',N'PT002',N'2023-01-01',N'2023-12-31',N'Đã hết hạn'),
(N'HD010',N'CD003',N'PT001',N'2023-01-01',N'2024-12-31',N'Đã hết hạn'),
(N'HD011',N'CD007',N'PT009',N'2024-01-01',N'2024-12-31',N'Đã hết hạn'),
(N'HD012',N'CD007',N'PT005',N'2023-01-01',N'2024-12-31',N'Đã hết hạn'),
(N'HD013',N'CD007',N'PT006',N'2024-01-01',N'2024-12-31',N'Đã hết hạn'),
(N'HD014',N'CD008',N'PT003',N'2023-01-01',N'2023-12-31',N'Đã hết hạn'),
(N'HD015',N'CD004',N'PT001',N'2024-01-01',N'2024-12-31',N'Đã hết hạn');

INSERT INTO DICHVU VALUES
(N'DV001',N'Điện',3500),
(N'DV002',N'Nước',12000),
(N'DV003',N'Internet',150000),
(N'DV004',N'Rác',50000),
(N'DV005',N'Giữ xe',200000),
(N'DV006',N'Vệ sinh',10000);

INSERT INTO PHIEUTINHTIEN VALUES
(N'TT001',N'HD001',374000,6500000,6874000,N'2024-03-05',N'Đã thanh toán',N'Chuyển khoản'),
(N'TT002',N'HD001',175000,6500000,6675000,N'2024-05-10',N'Đã thanh toán',N'Tiền mặt'),
(N'TT003',N'HD002',312000,5500000,5812000,N'2024-11-15',N'Đã thanh toán',N'Chuyển khoản'),
(N'TT004',N'HD002',439500,5500000,5939500,N'2024-12-15',N'Đã thanh toán',N'Tiền mặt'),
(N'TT005',N'HD002',50000,5500000,5550000,N'2024-12-21',N'Chưa thanh toán',NULL),
(N'TT006',N'HD003',117000,6000000,6117000,N'2024-12-15',N'Đã thanh toán',N'Tiền mặt'),
(N'TT007',N'HD004',249500,3000000,3249500,N'2024-02-11',N'Đã thanh toán',N'Chuyển khoản'),
(N'TT008',N'HD004',19000,3000000,3019000,N'2024-04-11',N'Đã thanh toán',N'Tiền mặt'),
(N'TT009',N'HD005',191500,4200000,4391500,N'2024-07-12',N'Đã thanh toán',N'Chuyển khoản'),
(N'TT010',N'HD005',19000,4200000,4219000,N'2024-08-15',N'Đã thanh toán',N'Tiền mặt'),
(N'TT011',N'HD006',212000,5000000,5212000,N'2024-03-15',N'Đã thanh toán',N'Chuyển khoản'),
(N'TT012',N'HD007',52000,7000000,7052000,N'2023-10-01',N'Đã thanh toán',N'Chuyển khoản'),
(N'TT013',N'HD007',210500,7000000,7210500,N'2024-03-11',N'Đã thanh toán',N'Tiền mặt'),
(N'TT014',N'HD008',74000,1800000,1874000,N'2021-02-15',N'Đã thanh toán',N'Chuyển khoản'),
(N'TT015',N'HD010',186500,6500000,6686500,N'2024-02-12',N'Chưa thanh toán',NULL),
(N'TT016',N'HD011',176000,2500000,2676000,N'2024-02-11',N'Đã thanh toán',N'Tiền mặt'),
(N'TT017',N'HD013',196500,1800000,1996500,N'2024-05-12',N'Chưa thanh toán',NULL),
(N'TT018',N'HD014',82500,5500000,5582500,N'2023-05-12',N'Đã thanh toán',N'Chuyển khoản');

INSERT INTO CHITIETTTDV VALUES
(N'TT001',N'DV001',40,140000),
(N'TT001',N'DV002',2,24000),
(N'TT001',N'DV003',1,150000),
(N'TT001',N'DV004',1,50000),
(N'TT001',N'DV006',1,10000),
(N'TT002',N'DV001',22,77000),
(N'TT002',N'DV002',4,48000),
(N'TT002',N'DV004',1,50000),
(N'TT003',N'DV001',12,42000),
(N'TT003',N'DV002',5,60000),
(N'TT003',N'DV003',1,150000),
(N'TT003',N'DV004',1,50000),
(N'TT003',N'DV006',1,10000),
(N'TT004',N'DV001',9,31500),
(N'TT004',N'DV002',4,48000),
(N'TT004',N'DV003',1,150000),
(N'TT004',N'DV005',1,200000),
(N'TT004',N'DV006',1,10000),
(N'TT005',N'DV004',1,50000),
(N'TT006',N'DV001',6,21000),
(N'TT006',N'DV002',3,36000),
(N'TT006',N'DV004',1,50000),
(N'TT006',N'DV006',1,10000),
(N'TT007',N'DV001',1,3500),
(N'TT007',N'DV002',3,36000),
(N'TT007',N'DV003',1,150000),
(N'TT007',N'DV004',1,50000),
(N'TT007',N'DV006',1,10000),
(N'TT008',N'DV001',2,7000),
(N'TT008',N'DV002',1,12000),
(N'TT009',N'DV001',5,17500),
(N'TT009',N'DV002',2,24000),
(N'TT009',N'DV003',1,150000),
(N'TT010',N'DV001',2,7000),
(N'TT010',N'DV002',1,12000),
(N'TT011',N'DV001',4,14000),
(N'TT011',N'DV002',4,48000),
(N'TT011',N'DV003',1,150000),
(N'TT012',N'DV001',8,28000),
(N'TT012',N'DV002',2,24000),
(N'TT013',N'DV001',7,24500),
(N'TT013',N'DV002',3,36000),
(N'TT013',N'DV003',1,150000),
(N'TT014',N'DV001',4,14000),
(N'TT014',N'DV002',5,60000),
(N'TT015',N'DV001',7,24500),
(N'TT015',N'DV002',1,12000),
(N'TT015',N'DV003',1,150000),
(N'TT016',N'DV001',4,14000),
(N'TT016',N'DV002',1,12000),
(N'TT016',N'DV003',1,150000),
(N'TT017',N'DV001',3,10500),
(N'TT017',N'DV002',3,36000),
(N'TT017',N'DV003',1,150000),
(N'TT018',N'DV001',3,10500),
(N'TT018',N'DV002',6,72000);
GO
