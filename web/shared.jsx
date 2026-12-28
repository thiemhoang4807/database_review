import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Sun,
  Moon,
  ChevronDown,
  KeyRound,
  Link2,
  Database,
  Table2,
  FolderOpen,
  Braces,
} from 'lucide-react';
import { zipSync, strToU8 } from 'fflate';
export const $ = (id) => document.getElementById(id);
export { api } from './browser';
const storage = location.search === '?demo=1' ? sessionStorage : localStorage;
export function get(key, fallback) {
  try {
    return JSON.parse(storage.getItem('cq.web.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    storage.setItem('cq.web.' + key, JSON.stringify(value));
    return true;
  } catch {
    toast('Bộ nhớ trình duyệt đầy. Hãy tải bài làm ngay.');
    return false;
  }
}
export function toast(text) {
  const el = $('toast');
  if (!el) return;
  el.textContent = text;
  el.className = 'show';
  clearTimeout(toast.timeout);
  toast.timeout = setTimeout(() => (el.className = ''), 3000);
}
export function Theme({ dark, toggle }) {
  return (
    <button className="icon" title={dark ? 'Giao diện sáng' : 'Giao diện tối'} onClick={toggle}>
      {dark ? <Moon /> : <Sun />}
    </button>
  );
}
export function Modal({ title, close, children, wide = false, css = '' }) {
  const node = useRef();
  useEffect(() => {
    const d = node.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={node}
      className={(wide ? 'wide ' : '') + css}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onMouseDown={(e) => {
        if (e.target === node.current) close?.();
      }}
    >
      <div className="modal-body">
        {title && <h2>{title}</h2>}
        {close && (
          <button onClick={close} className="icon close" title="Đóng">
            <X />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
}
export function Grid({ data, indexed = false }) {
  if (!data) return null;
  const { columns, rows, more } = data;
  return (
    <div className="grid-wrap">
      <table className={indexed ? 'mono' : ''}>
        <thead>
          <tr>
            {indexed && <th />}
            {columns.map((c, i) => (
              <th key={i}>{c || '(Không tên)'}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {indexed && <td className="row-num">{i + 1}</td>}
              {row.map((v, j) => (
                <td key={j}>{v === null ? <i>NULL</i> : String(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>Không có dữ liệu trả về.</p>}
      {more && <p>Chỉ hiển thị 300 dòng đầu.</p>}
    </div>
  );
}
export function DatasetStatus({ source, i }) {
  return (
    <div className="data-caption">
      <Database size={16} />
      {i === 0
        ? 'Phần 1 · Chưa có bảng hoặc dữ liệu. Tự tạo bảng và khóa theo đề.'
        : i < 4
          ? 'Phần 2 · Có sẵn 6 bảng và khóa, 0 dòng dữ liệu. Tự viết ràng buộc cho câu này.'
          : 'Phần 3 · ' +
            source.label +
            ' · Đã nạp ' +
            source.count +
            (source.name ? ' dòng. Dữ liệu có dấu.' : ' dòng. Dữ liệu không dấu.')}
    </div>
  );
}
export function Schema({ db, source, i }) {
  return (
    <>
      <h4>
        {i === 0 ? 'Lược đồ cần tạo' : 'Lược đồ có sẵn'} <span className="muted">·</span>{' '}
        <span className="purple">{db}</span>
      </h4>
      <DatasetStatus {...{ source, i }} />
      {Object.entries(source.tables).map(([name, t]) => (
        <details className="table-card" key={name}>
          <summary>
            <ChevronDown size={15} />
            {name}
            <span className="chip push">{t.columns.length}</span>
          </summary>
          <Columns table={t} />
        </details>
      ))}
      {i >= 4 && <Samples db={db} source={source} />}
    </>
  );
}
function Samples({ db, source }) {
  return (
    <>
      <h4 className="sample-title">Dữ liệu {source.label}</h4>
      <p className="dataset-hint">
        Ngày theo dạng YYYY-MM-DD. Mở từng bảng bên dưới để xem thêm các dòng dữ liệu.
      </p>
      <a className="secondary dataset-link" href={'/' + (source.file || db) + '.sql'} download>
        Tải lược đồ và dữ liệu .sql
      </a>
      {Object.entries(source.sample).map(([name, rows]) => (
        <div key={name} className="sample">
          <div className="row">
            <Table2 className="purple" size={14} />
            {name}
            <small className="push">{rows.length} dòng</small>
          </div>
          <Grid data={{ columns: source.tables[name].columns.map((c) => c.name), rows: rows.slice(0, 3) }} />
          {rows.length > 3 && (
            <details className="more-data">
              <summary>
                <ChevronDown size={14} />
                Xem thêm {rows.length - 3} dòng
              </summary>
              <Grid data={{ columns: source.tables[name].columns.map((c) => c.name), rows: rows.slice(3) }} />
            </details>
          )}
        </div>
      ))}
      <small>Dữ liệu từ ScriptData đã thay các trường nhận dạng cá nhân.</small>
    </>
  );
}
function Columns({ table }) {
  return table.columns.map((c, i) => (
    <div className="col" key={i}>
      {c.pk && <KeyRound size={13} color="#f59e0b" aria-label="Khóa chính" />}
      {c.name}
      {c.fk && (
        <span className="fk">
          <Link2 size={12} /> {c.fk}.{c.ref || c.name}
        </span>
      )}
      <code>{c.type}</code>
    </div>
  ));
}
export function Mine({ tables, close }) {
  const [item, pick] = useState(null);
  return (
    <Modal
      wide
      title={
        <>
          <Database /> Lược đồ lần chạy gần nhất của câu này
        </>
      }
      close={close}
    >
      {!!tables && Object.keys(tables).length ? (
        <div className="tree">
          <section>
            <h4>
              <FolderOpen color="#f59e0b" /> Tables{' '}
              <span className="push chip">{Object.keys(tables).length}</span>
            </h4>
            {Object.entries(tables).map(([name, t]) => (
              <details className="table-card" key={name}>
                <summary>
                  <ChevronDown />
                  <Table2 size={15} className="purple" />
                  {name}
                  <span className="push chip">{t.columns.length}</span>
                </summary>
                <Columns table={t} />
                {t.objects.map((o, j) => (
                  <button className="object" key={j} onClick={() => pick(o)}>
                    <Braces />
                    {o.name}
                    <small>{o.kind.replaceAll('_', ' ')}</small>
                  </button>
                ))}
              </details>
            ))}
          </section>
          <section>
            {item ? (
              <>
                <strong>{item.name}</strong>
                <pre>{item.body || item.kind.replaceAll('_', ' ')}</pre>
              </>
            ) : (
              <div className="center">
                <Braces size={40} />
                <p>Chọn một ràng buộc hoặc trigger để xem định nghĩa.</p>
              </div>
            )}
          </section>
        </div>
      ) : (
        <p>
          {tables
            ? 'Lần chạy này chưa tạo bảng nào.'
            : 'Hãy thực thi SQL trong câu này để xem lược đồ sau khi chạy.'}
        </p>
      )}
    </Modal>
  );
}
export const when = (ts) =>
  new Date(ts).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
export const score = (a) =>
  Object.values(a?.submitted || {}).reduce((s, t) => s + (t.pass ? t.points : 0), 0);
export const count = (a) => Object.keys(a?.submitted || {}).length;
export function download(a, exam, zip = false, draft = false) {
  const files = {},
    parts = [];
  exam.questions.forEach((q, i) => {
    const sql = draft ? a.drafts[i] : a.submitted[i]?.sql;
    if (!sql?.trim()) return;
    const s =
      '-- Đề ' +
      a.code +
      ' · Câu ' +
      q.num +
      ' (' +
      q.points +
      ' điểm)\r\n-- ' +
      q.body +
      '\r\n' +
      sql.trim() +
      '\r\n';
    files['Cau_' + q.num + '.sql'] = strToU8('\ufeff' + s);
    parts.push(s);
  });
  if (!parts.length) return toast('Chưa có câu nào để tải.');
  const bytes = zip ? zipSync(files) : strToU8('\ufeff' + parts.join('\r\nGO\r\n\r\n'));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([bytes], { type: zip ? 'application/zip' : 'application/sql' }));
  link.download = 'IT004_De_' + a.code + (draft ? '_nhap' : '') + (zip ? '.zip' : '.sql');
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
export function Downloads({ a, exam }) {
  return (
    <div className="row wrap">
      <button className="secondary" onClick={() => download(a, exam)}>
        Tải file .sql
      </button>
      <button className="secondary" onClick={() => download(a, exam, true)}>
        Tải file .zip
      </button>
    </div>
  );
}
export const names = [
  'Tạo schema',
  'Ràng buộc toàn vẹn',
  'Ràng buộc toàn vẹn',
  'Viết trigger',
  'Truy vấn có điều kiện',
  'Thống kê và sắp xếp',
  'Truy vấn kết hợp',
  'Tìm giá trị cực trị',
  'Phép chia quan hệ',
];
export const timeLabel = (sec) =>
  [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
