-- IT004 | QLTUTHIEN | Du lieu da an danh. Tao va chon mot CSDL trong truoc khi chay.
SET DATEFORMAT ymd;
GO
CREATE TABLE NGUOIKEUGOI (
    MaNKG char(5),
    HoTen varchar(50),
    CCCD varchar(12),
    SoDT varchar(15),
    Email varchar(50),
    DiaChi varchar(150),
    DonVi varchar(20),
    PRIMARY KEY (MaNKG)
);

CREATE TABLE NGUOIUNGHO (
    MaNUH char(5),
    HoTen varchar(50),
    SoDT varchar(15),
    STK varchar(15),
    GhiChu varchar(100),
    PRIMARY KEY (MaNUH)
);

CREATE TABLE VATPHAM (
    MaVP char(5),
    TenVP varchar(50),
    DonViTinh varchar(20),
    GiaTriUocTinh money,
    PRIMARY KEY (MaVP)
);

CREATE TABLE DOTKEUGOI (
    MaDot char(5),
    MaNKG char(5),
    TenDot varchar(100),
    STK varchar(15),
    NgayBatDau smalldatetime,
    NgayKetThuc smalldatetime,
    MucTieu money,
    TrangThai nvarchar(20),
    PRIMARY KEY (MaDot),
    FOREIGN KEY (MaNKG) REFERENCES NGUOIKEUGOI(MaNKG)
);

CREATE TABLE GDUNGHO (
    MaGD char(5),
    MaDot char(5),
    MaNUH char(5),
    NgayUngHo smalldatetime,
    HinhThuc varchar(20),
    TongTien money,
    NoiDung varchar(150),
    TrangThaiGD varchar(20),
    PRIMARY KEY (MaGD),
    FOREIGN KEY (MaDot) REFERENCES DOTKEUGOI(MaDot),
    FOREIGN KEY (MaNUH) REFERENCES NGUOIUNGHO(MaNUH)
);

CREATE TABLE CT_GDUNGHO (
    MaGD char(5),
    MaVP char(5),
    SoLuong int,
    ThanhTien money,
    PRIMARY KEY (MaGD, MaVP),
    FOREIGN KEY (MaGD) REFERENCES GDUNGHO(MaGD),
    FOREIGN KEY (MaVP) REFERENCES VATPHAM(MaVP)
);
GO
INSERT INTO NGUOIKEUGOI VALUES
(N'NKG01',N'Nguoi keu goi 01',N'MAU000000001',N'090XXX0001',N'mau01@example.invalid',N'Khu 01',N'Ca nhan'),
(N'NKG02',N'Nguoi keu goi 02',N'MAU000000002',N'090XXX0002',N'mau02@example.invalid',N'Khu 02',N'Ca nhan'),
(N'NKG03',N'Nguoi keu goi 03',N'MAU000000003',N'090XXX0003',N'mau03@example.invalid',N'Khu 03',N'To chuc'),
(N'NKG04',N'Nguoi keu goi 04',N'MAU000000004',N'090XXX0004',N'mau04@example.invalid',N'Khu 04',N'CLB');

INSERT INTO NGUOIUNGHO VALUES
(N'NUH01',N'Nguoi ung ho 01',N'090XXX0001',N'TK-MAU-001',N'Ca nhan'),
(N'NUH02',N'Nguoi ung ho 02',N'090XXX0002',N'TK-MAU-002',N'Ca nhan'),
(N'NUH03',N'Nguoi ung ho 03',N'090XXX0003',N'TK-MAU-003',N'To chuc'),
(N'NUH04',N'Nguoi ung ho 04',N'090XXX0004',N'TK-MAU-004',N'Ca nhan'),
(N'NUH05',N'Nguoi ung ho 05',N'090XXX0005',N'TK-MAU-005',N'To chuc'),
(N'NUH06',N'Nguoi ung ho 06',N'090XXX0006',N'TK-MAU-006',N'To chuc');

INSERT INTO VATPHAM VALUES
(N'VP01',N'Tien mat',N'VND',1),
(N'VP02',N'Mi tom',N'Thung',250000),
(N'VP03',N'Nuoc suoi',N'Thung',140000),
(N'VP04',N'Gao',N'Kg',30000),
(N'VP05',N'Thuoc men',N'Bo',1050000);

INSERT INTO DOTKEUGOI VALUES
(N'DUH01',N'NKG01',N'Dot keu goi 01',N'TK-MAU-001',N'2024-09-29',N'2024-11-20',2000000000,N'Ket thuc'),
(N'DUH02',N'NKG02',N'Dot keu goi 02',N'TK-MAU-002',N'2024-11-15',N'2024-12-15',2500000000,N'Ket thuc'),
(N'DUH03',N'NKG03',N'Dot keu goi 03',N'TK-MAU-003',N'2025-03-20',N'2025-04-05',1500000000,N'Ket thuc'),
(N'DUH04',N'NKG02',N'Dot keu goi 04',N'TK-MAU-004',N'2025-04-10',N'2025-07-10',1500000000,N'Dang keu goi'),
(N'DUH05',N'NKG04',N'Dot keu goi 05',N'TK-MAU-005',N'2025-05-15',N'2025-07-05',2100000000,N'Dang keu goi');

INSERT INTO GDUNGHO VALUES
(N'GD01',N'DUH01',N'NUH01',N'2024-06-05',N'Chuyen khoan',155000000,N'Ung ho DUH01',N'Da xac nhan'),
(N'GD02',N'DUH01',N'NUH02',N'2024-06-10',N'Tien mat',15000000,N'Ung ho DUH01',N'Da xac nhan'),
(N'GD03',N'DUH02',N'NUH03',N'2024-06-13',N'Chuyen khoan',25000000,N'Ung ho DUH02',N'Da xac nhan'),
(N'GD04',N'DUH02',N'NUH03',N'2024-06-14',N'Chuyen khoan',112500000,N'Ung ho DUH02',N'Da xac nhan'),
(N'GD05',N'DUH03',N'NUH04',N'2024-06-21',N'Chuyen khoan',300000000,N'Ung ho DUH03',N'Da xac nhan'),
(N'GD06',N'DUH03',N'NUH03',N'2024-06-23',N'Tien mat',39500000,N'Ung ho DUH03',N'Da xac nhan'),
(N'GD07',N'DUH01',N'NUH02',N'2024-06-24',N'Tien mat',17000000,N'Ung ho DUH01',N'Da xac nhan'),
(N'GD08',N'DUH01',N'NUH04',N'2024-06-25',N'Chuyen khoan',2000000,N'Ung ho DUH01',N'Da xac nhan'),
(N'GD09',N'DUH02',N'NUH04',N'2024-06-25',N'Chuyen khoan',300000000,N'Ung ho DUH02',N'Da xac nhan'),
(N'GD010',N'DUH04',N'NUH03',N'2025-04-15',N'Tien mat',28000000,N'Ung ho DUH04',N'Da xac nhan'),
(N'GD011',N'DUH05',N'NUH04',N'2025-05-20',N'Tien mat',1000000,N'Ung ho DUH05',N'Da xac nhan'),
(N'GD012',N'DUH04',N'NUH04',N'2025-05-25',N'Chuyen khoan',2000000,N'Ung ho DUH04',N'Da xac nhan'),
(N'GD013',N'DUH05',N'NUH05',N'2025-05-26',N'Chuyen khoan',1050000,N'Ung ho DUH05',N'Chua xac nhan'),
(N'GD014',N'DUH04',N'NUH06',N'2025-05-27',N'Chuyen khoan',40500000,N'Ung ho DUH04',N'Chua xac nhan');

INSERT INTO CT_GDUNGHO VALUES
(N'GD01',N'VP01',100000000,100000000),
(N'GD07',N'VP01',10000000,10000000),
(N'GD010',N'VP01',3000000,3000000),
(N'GD011',N'VP01',1000000,1000000),
(N'GD02',N'VP01',1000000,1000000),
(N'GD04',N'VP01',1000000,1000000),
(N'GD06',N'VP01',2000000,2000000),
(N'GD05',N'VP01',300000000,300000000),
(N'GD08',N'VP01',2000000,2000000),
(N'GD09',N'VP01',300000000,300000000),
(N'GD012',N'VP01',2000000,2000000),
(N'GD01',N'VP02',100,25000000),
(N'GD03',N'VP02',100,25000000),
(N'GD06',N'VP02',150,37500000),
(N'GD010',N'VP02',100,25000000),
(N'GD04',N'VP02',150,37500000),
(N'GD02',N'VP03',100,14000000),
(N'GD04',N'VP03',100,14000000),
(N'GD07',N'VP03',50,7000000),
(N'GD01',N'VP04',1000,30000000),
(N'GD04',N'VP04',2000,60000000),
(N'GD013',N'VP04',1000,30000000),
(N'GD013',N'VP05',10,10500000),
(N'GD014',N'VP05',1,10500000);
GO
