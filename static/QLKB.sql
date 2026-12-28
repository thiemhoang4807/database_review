-- IT004 | HK1 2024-2025 | QLKB | Du lieu mo phong. Chon mot CSDL trong truoc khi chay.
SET DATEFORMAT ymd;
GO
CREATE TABLE BENHNHAN (
    MaBN char(5),
    HoTenBN nvarchar(50),
    NgaySinh smalldatetime,
    CCCD nvarchar(12),
    SoBHYT nvarchar(15),
    BHYTChiTra float,
    DiaChi nvarchar(100),
    PRIMARY KEY (MaBN)
);

CREATE TABLE BACSI (
    MaBS char(5),
    HoTenBS nvarchar(50),
    NgayBDLV smalldatetime,
    ChuyenKhoa nvarchar(50),
    PRIMARY KEY (MaBS)
);

CREATE TABLE KHAMBENH (
    MaKB char(5),
    MaBN char(5),
    MaBS char(5),
    NgayKham smalldatetime,
    TrieuChung nvarchar(255),
    KetLuan nvarchar(255),
    TaiKham int,
    PRIMARY KEY (MaKB),
    FOREIGN KEY (MaBN) REFERENCES BENHNHAN(MaBN),
    FOREIGN KEY (MaBS) REFERENCES BACSI(MaBS)
);

CREATE TABLE THUOC (
    MaThuoc char(5),
    TenThuoc nvarchar(50),
    LoaiThuoc nvarchar(50),
    DVT nvarchar(20),
    DonGia money,
    PRIMARY KEY (MaThuoc)
);

CREATE TABLE DONTHUOC (
    MaDT char(5),
    MaKB char(5),
    TriGiaDT money,
    BHYTChiTra float,
    NgayCapThuoc smalldatetime,
    TongTienTT money,
    TinhTrangDT nvarchar(30),
    PRIMARY KEY (MaDT),
    FOREIGN KEY (MaKB) REFERENCES KHAMBENH(MaKB)
);

CREATE TABLE CHITIETDT (
    MaDT char(5),
    MaThuoc char(5),
    SoLuong int,
    ThanhTien money,
    PRIMARY KEY (MaDT, MaThuoc),
    FOREIGN KEY (MaDT) REFERENCES DONTHUOC(MaDT),
    FOREIGN KEY (MaThuoc) REFERENCES THUOC(MaThuoc)
);
GO
INSERT INTO BENHNHAN VALUES
(N'BN001',N'Bệnh nhân 1',N'1990-01-01',N'MAU1',N'BH1',0.2,N'Tp.HCM'),
(N'BN002',N'Bệnh nhân 2',N'1990-01-02',N'MAU2',NULL,0,N'Đà Nẵng'),
(N'BN003',N'Bệnh nhân 3',N'1990-01-03',N'MAU3',NULL,0,N'Tp.HCM'),
(N'BN004',N'Bệnh nhân 4',N'1990-01-04',N'MAU4',N'BH4',0.1,N'Đà Nẵng'),
(N'BN005',N'Bệnh nhân 5',N'1990-01-05',N'MAU5',N'BH5',0.7,N'Tp.HCM'),
(N'BN006',N'Bệnh nhân 6',N'1990-01-06',N'MAU6',NULL,0,N'Đà Nẵng'),
(N'BN007',N'Bệnh nhân 7',N'1990-01-07',N'MAU7',N'BH7',0.3,N'Tp.HCM'),
(N'BN008',N'Bệnh nhân 8',N'1990-01-08',N'MAU8',NULL,0,N'Đà Nẵng'),
(N'BN009',N'Bệnh nhân 9',N'1990-01-09',N'MAU9',N'BH9',0.5,N'Tp.HCM');

INSERT INTO BACSI VALUES
(N'BS001',N'Bác sĩ 1',N'2019-02-15',N'Tai mũi họng'),
(N'BS002',N'Bác sĩ 2',N'2019-02-15',N'Nội khoa'),
(N'BS003',N'Bác sĩ 3',N'2019-02-15',N'Nhi khoa'),
(N'BS004',N'Bác sĩ 4',N'2019-02-15',N'Tai mũi họng'),
(N'BS005',N'Bác sĩ 5',N'2019-02-15',N'Da liễu');

INSERT INTO KHAMBENH VALUES
(N'KB001',N'BN001',N'BS001',N'2024-12-01',N'Mẫu 1',N'Mẫu 1',7),
(N'KB002',N'BN001',N'BS002',N'2024-11-18',N'Mẫu 2',N'Mẫu 2',7),
(N'KB003',N'BN001',N'BS001',N'2024-09-11',N'Mẫu 3',N'Mẫu 3',7),
(N'KB004',N'BN002',N'BS001',N'2024-12-01',N'Mẫu 4',N'Mẫu 4',7),
(N'KB005',N'BN003',N'BS004',N'2024-12-01',N'Mẫu 5',N'Mẫu 5',7),
(N'KB006',N'BN003',N'BS002',N'2024-11-30',N'Mẫu 6',N'Mẫu 6',7),
(N'KB007',N'BN004',N'BS002',N'2024-04-01',N'Mẫu 7',N'Mẫu 7',7),
(N'KB008',N'BN004',N'BS004',N'2024-05-13',N'Mẫu 8',N'Mẫu 8',7),
(N'KB009',N'BN005',N'BS001',N'2023-11-30',N'Mẫu 9',N'Mẫu 9',7),
(N'KB010',N'BN005',N'BS002',N'2024-04-01',N'Mẫu 10',N'Mẫu 10',7),
(N'KB011',N'BN005',N'BS002',N'2024-07-01',N'Mẫu 11',N'Mẫu 11',7),
(N'KB012',N'BN006',N'BS003',N'2024-02-01',N'Mẫu 12',N'Mẫu 12',7),
(N'KB013',N'BN007',N'BS001',N'2023-12-31',N'Mẫu 13',N'Mẫu 13',7),
(N'KB014',N'BN009',N'BS004',N'2024-08-10',N'Mẫu 14',N'Mẫu 14',7);

INSERT INTO THUOC VALUES
(N'TH001',N'Thuốc 1',N'Thuốc dị ứng',N'viên',50000),
(N'TH002',N'Thuốc 2',N'Thuốc dị ứng',N'hộp',25000),
(N'TH003',N'Thuốc 3',N'Thuốc giảm đau',N'vỉ',12000),
(N'TH004',N'Thuốc 4',N'Thuốc giảm đau',N'lọ',18000),
(N'TH005',N'Thuốc 5',N'Thuốc khác',N'hộp',100000);

INSERT INTO DONTHUOC VALUES
(N'DT001',N'KB001',217000,0.2,N'2024-12-01',173600,N'Đã thanh toán'),
(N'DT002',N'KB002',300000,0.2,N'2024-11-18',240000,N'Đã thanh toán'),
(N'DT003',N'KB003',99000,0.2,N'2024-09-11',79200,N'Chưa thanh toán'),
(N'DT004',N'KB004',62000,0,N'2024-12-01',62000,N'Đã thanh toán'),
(N'DT005',N'KB005',100000,0,N'2024-12-01',100000,N'Chưa thanh toán'),
(N'DT006',N'KB006',100000,0,N'2024-11-30',100000,N'Đã thanh toán'),
(N'DT007',N'KB007',125000,0.1,N'2024-04-01',112500,N'Đã thanh toán'),
(N'DT008',N'KB008',135000,0.1,N'2024-05-13',121500,N'Đã thanh toán'),
(N'DT009',N'KB009',150000,0.7,N'2023-11-30',45000,N'Đã thanh toán'),
(N'DT010',N'KB010',125000,0.7,N'2024-04-01',37500,N'Đã thanh toán'),
(N'DT011',N'KB011',141000,0.7,N'2024-07-01',42300,N'Đã thanh toán'),
(N'DT013',N'KB013',100000,0.3,N'2024-01-01',70000,N'Đã thanh toán'),
(N'DT014',N'KB014',149000,0.5,N'2024-08-10',74500,N'Chưa thanh toán');

INSERT INTO CHITIETDT VALUES
(N'DT001',N'TH001',2,100000),
(N'DT001',N'TH002',3,75000),
(N'DT001',N'TH003',2,24000),
(N'DT001',N'TH004',1,18000),
(N'DT002',N'TH005',3,300000),
(N'DT003',N'TH001',1,50000),
(N'DT003',N'TH002',1,25000),
(N'DT003',N'TH003',2,24000),
(N'DT004',N'TH001',1,50000),
(N'DT004',N'TH003',1,12000),
(N'DT005',N'TH001',1,50000),
(N'DT005',N'TH002',2,50000),
(N'DT006',N'TH001',2,100000),
(N'DT007',N'TH001',2,100000),
(N'DT007',N'TH002',1,25000),
(N'DT008',N'TH001',1,50000),
(N'DT008',N'TH002',1,25000),
(N'DT008',N'TH003',2,24000),
(N'DT008',N'TH004',2,36000),
(N'DT009',N'TH001',2,100000),
(N'DT009',N'TH002',2,50000),
(N'DT010',N'TH001',1,50000),
(N'DT010',N'TH002',3,75000),
(N'DT011',N'TH001',1,50000),
(N'DT011',N'TH002',1,25000),
(N'DT011',N'TH003',1,12000),
(N'DT011',N'TH004',3,54000),
(N'DT013',N'TH001',1,50000),
(N'DT013',N'TH002',2,50000),
(N'DT014',N'TH001',2,100000),
(N'DT014',N'TH002',1,25000),
(N'DT014',N'TH003',2,24000);
GO
