import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Gauge,
  GraduationCap,
  Wifi,
  BookOpen,
  ClipboardList,
  CircleCheck,
  Send,
  ArrowRight,
  ChevronRight,
  ChevronUp,
  ChevronLeft,
  ChevronDown,
  Clock,
  Calendar,
  Database,
  Play,
  FileText,
  PanelLeft,
  Timer,
  Check,
} from 'lucide-react';
import { api, save, get, toast, Modal, Theme, Downloads, when, count, score } from './shared';
import { Workspace } from './workspace';
import './style.css';

const pages = [
  ['home', Gauge, 'Tổng quan'],
  ['class', GraduationCap, 'Lớp học'],
  ['network', Wifi, 'Kiểm tra mạng'],
];
function route() {
  return location.hash.slice(1).split('/');
}
function go(path) {
  location.hash = path;
}
function Brand() {
  return (
    <a className="brand" href="#home">
      <img src="/coffee.svg" alt="" />
      Coffee Query
    </a>
  );
}
function Shell({ page, theme, online, children }) {
  const [fold, setFold] = useState(false);
  return (
    <div className={'shell' + (fold ? ' fold' : '')}>
      <header className="top">
        <Brand />
        <button className="icon" onClick={() => setFold(!fold)} title="Thu gọn hoặc mở thanh bên">
          <PanelLeft size={18} />
        </button>
        <span className="tag local">Bản ôn tập</span>
        <a className={'health push ' + (online ? '' : 'bad')} href="#network">
          <i />
          {online ? 'Trực tuyến' : 'Ngoại tuyến'}
        </a>
        <Theme {...theme} />
        <span className="sep" />
        <span className="avatar">SV</span>
        <b>Sinh viên</b>
      </header>
      <aside>
        <small>HỌC TẬP</small>
        {pages.map(([id, Icon, name]) => (
          <a
            key={id}
            className={'nav ' + (page === id || (page === 'exam' && id === 'class') ? 'active' : '')}
            href={'#' + id}
            onClick={() => setFold(false)}
          >
            <Icon size={17} />
            {name}
          </a>
        ))}
        <footer>
          <Database size={16} />
          <div>
            IT004 · Cơ sở dữ liệu<small>Ôn tập cá nhân</small>
          </div>
        </footer>
      </aside>
      <main>
        <div className="content">{children}</div>
      </main>
      {fold && <button className="backdrop" title="Đóng thanh bên" onClick={() => setFold(false)} />}
    </div>
  );
}
function Dashboard({ home, course, all }) {
  const [expanded, setExpanded] = useState(true);
  const [filter, setFilter] = useState('all');
  const entries = Object.entries(course.exams);
  const [year, setYear] = useState(() => get('examYear', 'all'));
  const years = [...new Set(entries.map(([, exam]) => exam.year || '2025–2026'))];
  const done = entries.filter(([id]) => all.some((a) => a.code === id && a.finished)).length;
  const total = all.reduce((n, a) => n + (a.submits || 0), 0);
  const stats = [
    [BookOpen, 'Lớp đã đăng ký', 1, 'blue'],
    [ClipboardList, 'Tổng bài tập', entries.length, 'green'],
    [CircleCheck, 'Bài tập hoàn thành', done, 'purple'],
    [Send, 'Tổng bài nộp', total, 'orange'],
  ];
  const active = all.find((a) => !a.finished);
  return (
    <>
      <h1>{home ? 'Tổng quan' : 'Lớp học'}</h1>
      <div className="subtitle">
        {home ? 'Tổng quan hoạt động học tập của bạn' : 'Các lớp học bạn đã đăng ký'}
      </div>
      {home && (
        <div className="stats">
          {stats.map(([Icon, label, n, tint]) => (
            <section className="card" key={label}>
              <div className="row">
                <span className={'tint ' + tint}>
                  <Icon size={15} />
                </span>
                {label}
              </div>
              <strong>{n}</strong>
            </section>
          ))}
        </div>
      )}
      {home && active && (
        <a className="resume row" href={'#work/' + active.id}>
          <Play size={17} />
          <b>Tiếp tục đề {active.code}</b>
          <span>
            {active.focus ? 'Chỉ phần 3' : 'Đủ đề'} · {count(active)}/{active.focus ? 5 : 9} câu đã nộp
          </span>
        </a>
      )}
      <div className="row section-head">
        <h2>{home ? 'Lớp học của bạn' : 'Danh sách lớp học'}</h2>
        <label className="filter push">
          <select
            aria-label="Lọc bài tập"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setExpanded(true);
            }}
          >
            <option value="all">Tất cả bài tập</option>
            <option value="active">Đang làm</option>
            <option value="new">Chưa làm</option>
            <option value="done">Đã hoàn thành</option>
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className="card classroom">
        <button className="course" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          <span className="bar" />
          <div>
            <div className="row">
              <strong>IT004</strong>
              <span className="chip">Học kỳ 1</span>
            </div>
            <div className="muted">Cơ sở dữ liệu</div>
          </div>
          <span className="circle push">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>
        {expanded && (
          <>
            <div className="year-filter" role="group" aria-label="Chọn năm học">
              {['all', ...years].map((y) => (
                <button
                  key={y}
                  aria-pressed={year === y}
                  onClick={() => {
                    setYear(y);
                    save('examYear', y);
                  }}
                >
                  {y === 'all' ? 'Tất cả' : y}
                </button>
              ))}
            </div>
            <div className="assignments">
              {entries.map(([code, { db, number, year: term = '2025–2026' }]) => {
                if (year !== 'all' && term !== year) return null;
                const a = all.find((t) => t.code === code);
                const status = !a ? 'new' : a.finished ? 'done' : 'active';
                if (filter !== 'all' && filter !== status) return null;
                return (
                  <a className="assignment" key={code} href={'#exam/' + code}>
                    <div>
                      <div className="row wrap">
                        <b>
                          Đề {number || code} · {course.dbs[db].title}
                        </b>
                        <span className="chip">{term}</span>
                      </div>
                      <div className="facts">
                        <FileText /> 3 phần · 9 câu · 10 điểm <i /> <Database />
                        {course.dbs[db].name || db}
                      </div>
                    </div>
                    {a && (
                      <span className={'progress push ' + (a.finished ? 'green' : 'purple')}>
                        {a.finished
                          ? 'Đã nộp · ' + score(a) + (a.focus ? '/5' : '/10')
                          : 'Đang làm · ' + count(a) + (a.focus ? '/5' : '/9')}
                      </span>
                    )}
                    <span className={'arrow ' + (!a ? 'push' : '')}>
                      <Play size={14} />
                    </span>
                  </a>
                );
              })}
              <div className="empty-filter">Chưa có bài tập nào trong mục này.</div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
function Network() {
  const [busy, setBusy] = useState(false),
    [list, setList] = useState([]);
  async function measure() {
    setBusy(true);
    setList([]);
    for (let i = 0; i < 8; i++) {
      const t = performance.now();
      let n = null;
      try {
        await api('ping');
        n = Math.round(performance.now() - t);
      } catch {}
      setList((r) => [...r, n]);
      await new Promise((resolve) => setTimeout(resolve, 180));
    }
    setBusy(false);
  }
  const ok = list.filter((n) => n !== null),
    avg = Math.round(ok.reduce((a, b) => a + b, 0) / ok.length);
  const jitter = Math.round(
    ok.slice(1).reduce((s, n, i) => s + Math.abs(n - ok[i]), 0) / Math.max(1, ok.length - 1),
  );
  return (
    <>
      <h1>Kiểm tra mạng</h1>
      <div className="subtitle">Đo kết nối từ trình duyệt đến trang ôn tập</div>
      <section className="card box">
        <h2>
          <Wifi /> Kết nối hệ thống
        </h2>
        <p>
          {busy
            ? 'Đang kiểm tra ' + list.length + '/8…'
            : list.length
              ? ok.length === 8
                ? 'Kết nối ổn định'
                : ok.length
                  ? 'Kết nối gián đoạn'
                  : 'Chưa kết nối được với trang ôn tập.'
              : 'Trang sẽ tải một tệp nhỏ 8 lần để đo thời gian phản hồi.'}
        </p>
        <div className="metrics">
          {[
            ['Độ trễ trung bình', ok.length ? avg + ' ms' : '—'],
            ['Độ dao động', ok.length ? jitter + ' ms' : '—'],
            ['Mất phản hồi', list.length ? ((1 - ok.length / list.length) * 100).toFixed(1) + '%' : '—'],
          ].map(([label, v]) => (
            <div key={label}>
              {label}
              <strong>{v}</strong>
            </div>
          ))}
        </div>
        <button className="primary" disabled={busy} onClick={measure}>
          <Play /> {list.length ? 'Kiểm tra lại' : 'Bắt đầu kiểm tra'}
        </button>
      </section>
    </>
  );
}
function Detail({ course, code, history, begin, update }) {
  const exam = course.exams[code],
    db = course.dbs[exam.db];
  const [timed, setTimed] = useState(false);
  const [focus, setFocus] = useState(false);
  const active = history.find((a) => !a.finished && a.focus === focus);
  function review(a, i) {
    if (a.grading) return;
    a.current = i;
    update(a);
    go('work/' + a.id);
  }
  return (
    <>
      <a className="crumb" href="#class">
        <ChevronLeft size={16} /> Lớp học <ChevronRight size={14} /> IT004
      </a>
      <section className="card hero">
        <div>
          <span className="tag green-bg">
            <CircleCheck size={12} /> Đang diễn ra
          </span>
          <h1>
            THI THỰC HÀNH CUỐI KỲ 1<br />
            ĐỀ {exam.number || code} · {exam.year || '2025–2026'}
          </h1>
          <div className="row wrap">
            <Calendar className="purple" size={16} /> Mở tự do <Clock size={16} /> 75 phút{' '}
            <FileText size={16} /> {focus ? 'Phần 3 · 5 câu · 5 điểm' : 'Đủ đề · 9 câu · 10 điểm'}
          </div>
        </div>
        <button
          className="primary start"
          onClick={() => (active ? go('work/' + active.id) : begin(code, timed, focus))}
        >
          <Play size={20} />
          {active ? 'Tiếp tục làm bài' : 'Bắt đầu làm bài'}
        </button>
      </section>
      <section className="card box">
        <h2>{db.title}</h2>
        <p>
          {db.name || exam.db} · {db.label} · 6 bảng
        </p>
        <div className="scope" role="group" aria-label="Chọn phạm vi luyện tập">
          {[false, true].map((part) => (
            <button key={String(part)} aria-pressed={focus === part} onClick={() => setFocus(part)}>
              {part ? 'Chỉ phần 3 · Truy vấn' : 'Đủ đề · Phần 1–3'}
              {history.some((x) => !x.finished && x.focus === part) && <small>Đang làm</small>}
            </button>
          ))}
        </div>
        <div className="exam-parts">
          {!focus && (
            <>
              <div>
                <b>Phần 1 · Tạo bảng</b>
                <span>CSDL trống. Tự tạo 6 bảng, khóa chính và khóa ngoại.</span>
                <strong>3 điểm</strong>
              </div>
              <div>
                <b>Phần 2 · Ràng buộc</b>
                <span>6 bảng trống có sẵn khóa. Tự viết ràng buộc và trigger.</span>
                <strong>2 điểm</strong>
              </div>
            </>
          )}
          <div>
            <b>Phần 3 · Truy vấn</b>
            <span>
              Đã nạp {db.count} dòng {exam.year ? 'dữ liệu mô phỏng' : 'của ' + db.label.toLowerCase()}. Viết
              5 truy vấn, không dùng CTE (WITH … AS).
            </span>
            <strong>5 điểm</strong>
          </div>
        </div>
        {active ? (
          <div className="resume row">
            <Clock size={18} />
            {active.timed ? 'Thi thử 75 phút' : 'Luyện tập tự do'} · Bắt đầu lúc {when(active.start)} · Đã nộp{' '}
            {count(active)}/{active.focus ? 5 : 9} câu
          </div>
        ) : (
          <div className="modes">
            {[
              [
                false,
                BookOpen,
                'Luyện tập tự do',
                'Không giới hạn thời gian. Có thể xem lời giải, chạy thử và quay lại bất cứ lúc nào.',
              ],
              [
                true,
                Timer,
                'Thi thử 75 phút',
                'Toàn màn hình. Tự nộp khi hết giờ hoặc sau 3 lần rời màn hình. Lời giải mở sau khi nộp.',
              ],
            ].map(([t, Icon, label, body]) => (
              <button
                key={label}
                className={'mode ' + (t === timed ? 'chosen' : '')}
                onClick={() => setTimed(t)}
              >
                <b className="row">
                  <Icon />
                  {label}
                  <span className="push radio">{t === timed && <Check size={13} />}</span>
                </b>
                <span>{body}</span>
              </button>
            ))}
          </div>
        )}
        <p className="note">
          Bài làm chỉ lưu trên trình duyệt của bạn. SQL chạy bằng SQLite với hỗ trợ một số cú pháp T-SQL. Kết
          quả truy vấn được đối chiếu với lời giải tham khảo đã chạy trên SQL Server. Mốc 75 phút lấy từ đề
          đầy đủ.
        </p>
      </section>
      <section className="card box data-info">
        <h2>
          <Database size={18} /> Dữ liệu phần 3 · {db.label}
        </h2>
        <p>
          Phần 3 luôn dùng bộ dữ liệu có sẵn, độc lập với bài làm phần 1 và 2.{' '}
          {exam.year
            ? 'PDF không kèm dữ liệu. Bộ luyện tập này dùng dữ liệu mô phỏng có dấu, ví dụ Đã thanh toán.'
            : 'Dữ liệu đã được ẩn danh và viết không dấu, ví dụ Da xac nhan.'}{' '}
          Chỉ cần tải tệp nếu bạn muốn dùng SQL Server riêng.
        </p>
        <a className="secondary dataset-link" href={'/' + exam.db + '.sql'} download>
          Tải {exam.db}.sql
        </a>
        <details>
          <summary>
            <ChevronDown size={15} />
            Lưu ý khi đối chiếu kết quả
          </summary>
          <p>
            {exam.year
              ? exam.db === 'QLKB'
                ? 'Dùng nvarchar(12) cho BENHNHAN.CCCD vì đề in nhầm thành nvachar(12). SoBHYT để NULL khi không có thẻ.'
                : 'Đề 101 và 102 không có LoaiPT. Đề 201 và 202 có LoaiPT, riêng đề 202 không có NgayThue. Hãy dùng đúng tệp của đề đang làm.'
              : exam.db === 'QLRESORT'
                ? 'Hai dòng dịch vụ của DP003 có ngày sử dụng trước ngày nhận phòng. Các ngày được giữ theo tệp ca 1–2. Đề 202 câu 3.5 có thể trả về 0 dòng trên bộ này.'
                : 'Ngày ủng hộ của GD01 đến GD09 nằm ngoài đợt kêu gọi. GD013 và GD014 có tổng tiền khác tổng chi tiết. GD014 còn có thành tiền khác số lượng nhân giá ước tính. Giữ nguyên các giá trị trong tệp ca 3.'}
          </p>
          <p>
            Khi chấm phần 3, hệ thống kiểm tra thêm một bộ dữ liệu bổ sung để phát hiện các truy vấn chỉ tình
            cờ đúng trên một bộ.
          </p>
        </details>
      </section>
      {history
        .filter((a) => a.finished)
        .map((a) => (
          <section className="card box" key={a.id}>
            <div className="row wrap">
              <h2>
                <CircleCheck className="green" /> Đã nộp bài
              </h2>
              <b className="push purple">
                {a.grading ? 'Đang chấm…' : 'Điểm tham khảo ' + score(a) + (a.focus ? '/5' : '/10')}
              </b>
            </div>
            <p>
              {a.focus ? 'Phần 3' : 'Đủ đề'} · {a.timed ? 'Thi thử' : 'Luyện tập'} · {when(a.finished)} ·{' '}
              {count(a)} câu đã nộp · {a.reason}
            </p>
            <div className={'breakdown' + (a.focus ? ' part3' : '')}>
              {exam.questions.map((q, j) => {
                if (a.focus && j < 4) return null;
                const s = a.submitted[j];
                const text = !s
                  ? 'Bỏ trống'
                  : s.pending
                    ? 'Chờ chấm'
                    : (s.pass ? q.points : 0) + '/' + q.points + ' đ';
                return (
                  <button
                    key={j}
                    onClick={() => review(a, j)}
                    disabled={a.grading}
                    className={s && !s.pending ? (s.pass ? 'pass' : 'miss') : ''}
                    title={q.body}
                  >
                    <b>Câu {q.num}</b>
                    <span>{text}</span>
                  </button>
                );
              })}
            </div>
            {Object.values(a.submitted).some((x) => x.pending) && (
              <p>Chọn câu chờ chấm và bấm Thực thi khi kết nối đã ổn định.</p>
            )}
            <div className="row wrap">
              <button className="primary" onClick={() => go('work/' + a.id)}>
                Xem lại bài làm
              </button>
              {count(a) > 0 && <Downloads a={a} exam={exam} />}
            </div>
          </section>
        ))}
    </>
  );
}
function App() {
  const [[page, id], nav] = useState(route());
  const [course, setCourse] = useState(null),
    [error, setError] = useState(false),
    [online, setOnline] = useState(true);
  const [dark, darkSet] = useState(get('dark', false));
  const [all, refresh] = useState(() => get('attempts', []));
  const stored = useRef(all),
    finishing = useRef(new Set());
  function update(a) {
    const previous = stored.current.find((x) => x.id === a.id);
    const next = previous ? stored.current.map((x) => (x.id === a.id ? a : x)) : [a, ...stored.current];
    stored.current = next;
    save('attempts', next);
    refresh(next);
  }
  function begin(code, timed, focus) {
    const a = {
      id: Date.now().toString(36),
      code,
      timed,
      start: Date.now(),
      focus,
      current: focus ? 4 : 0,
      drafts: {},
      submitted: {},
      submits: 0,
      warnings: [],
      finished: null,
    };
    update(a);
    go('work/' + a.id);
  }
  async function finish(a, reason) {
    if (a.finished || finishing.current.has(a.id)) return;
    finishing.current.add(a.id);
    a.reason = reason;
    a.finished = Date.now();
    a.grading = true;
    update(a);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    for (let i = a.focus ? 4 : 0; i < 9; i++) {
      const sql = a.drafts[i];
      if (!sql?.trim() || a.submitted[i]) continue;
      let r = {};
      try {
        r = await api('run', { code: a.code, i, sql });
      } catch {
        r.pending = true;
      }
      a.submitted[i] = {
        sql,
        pass: r.passed,
        time: a.finished,
        pending: r.pending,
        points: course.exams[a.code].questions[i].points,
      };
      a.submits++;
      update(a);
    }
    a.grading = false;
    update(a);
    if (route()[1] === a.id) go('exam/' + a.code);
    toast('Đã nộp bài đề ' + a.code + ' trên máy này.');
  }
  useEffect(() => {
    const handle = () => {
      nav(route());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handle);
    const sync = (e) => {
      if (e.key !== 'cq.web.attempts' || location.search === '?demo=1') return;
      const latest = get('attempts', []);
      const here = route()[1];
      const current = stored.current.find((x) => x.id === here);
      const other = latest.find((x) => x.id === here);
      if (current && other && JSON.stringify(current) !== JSON.stringify(other)) {
        go('exam/' + current.code);
        toast('Bài đã thay đổi ở thẻ khác. Mở lại để dùng bản mới nhất.');
      }
      stored.current = latest;
      refresh(latest);
    };
    window.addEventListener('storage', sync);
    api('course')
      .then(setCourse)
      .catch(() => setError(true));
    const ping = () =>
      api('ping')
        .then(() => setOnline(true))
        .catch(() => setOnline(false));
    ping();
    const timer = setInterval(ping, 30000);
    return () => {
      window.removeEventListener('hashchange', handle);
      window.removeEventListener('storage', sync);
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    save('dark', dark);
  }, [dark]);
  useEffect(() => {
    if (!course) return;
    const check = () => {
      for (const a of stored.current) {
        if (a.grading && !finishing.current.has(a.id)) {
          a.finished = null;
          finish(a, a.reason);
        }
        if (!a.finished && a.timed && Date.now() >= a.start + 4500000) finish(a, 'Hết thời gian');
      }
    };
    check();
    const t = setInterval(check, 500);
    return () => clearInterval(t);
  }, [course]);
  const theme = { dark, toggle: () => darkSet(!dark) };
  if (error)
    return (
      <div className="center">
        <h2>Không tải được đề</h2>
        <p>Hãy kiểm tra kết nối và tải lại trang.</p>
      </div>
    );
  if (!course) return <div className="center">Đang tải đề thi…</div>;
  const a = page === 'work' && all.find((x) => x.id === id);
  const valid = page === 'exam' && course.exams[id];
  return (
    <>
      {a ? (
        <Workspace key={a.id} {...{ a, course, theme, online, update, finish }} />
      ) : (
        <Shell
          page={valid ? 'exam' : pages.some((p) => p[0] === page) ? page : 'home'}
          {...{ theme, online }}
        >
          {valid ? (
            <Detail
              key={id}
              {...{ course, begin, update }}
              code={id}
              history={all.filter((x) => x.code === id)}
            />
          ) : page === 'network' ? (
            <Network />
          ) : (
            <Dashboard home={page !== 'class'} {...{ course, all }} />
          )}
        </Shell>
      )}
      <div id="toast" role="status" />
    </>
  );
}
createRoot(document.getElementById('app')).render(<App />);
