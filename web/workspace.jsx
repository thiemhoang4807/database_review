import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  Send,
  LogOut,
  Wifi,
  WifiOff,
  Save,
  FileCheck2,
  Database,
  CircleHelp,
  RotateCcw,
  Settings2,
  Play,
  X,
  GripVertical,
  GripHorizontal,
  TriangleAlert,
  Maximize,
  Timer,
  PartyPopper,
  BookOpen,
  Download,
  Lightbulb,
  ShieldCheck,
  CircleCheck,
  Lock,
  LoaderCircle,
} from 'lucide-react';
import {
  api,
  get,
  save,
  toast,
  Modal,
  Grid,
  Mine,
  Schema,
  DatasetStatus,
  Theme,
  names,
  when,
  count,
  score,
  timeLabel,
  download,
  Downloads,
} from './shared';
import { Editor } from './editor';
import { tip } from './notes';

function Question({ q, db, i, source, code }) {
  return (
    <>
      <h4>Nội dung câu hỏi</h4>
      <div className="paper question">{q.body}</div>
      <details
        className="note-detail"
        open={i < 4 || !!q.tip || (code === '302' && i === 4) || (code === '201' && i === 5)}
      >
        <summary>
          <Lightbulb size={14} />
          Quy ước luyện tập
          <ChevronDown size={14} />
        </summary>
        {tip(code, i, db, q)}
        {i >= 4 && ' Không dùng CTE (WITH … AS). Có thể dùng truy vấn con trong FROM, JOIN hoặc IN.'}
      </details>
      <DatasetStatus {...{ source, i }} />
      <h4>Mô tả cơ sở dữ liệu</h4>
      <div className="paper intro">
        Cơ sở dữ liệu {source.title.toLowerCase()} gồm có các quan hệ sau
        {Object.entries(source.tables).map(([name, t]) => (
          <section key={name}>
            <p>
              <strong>{name}</strong> (
              {t.columns.map((c, i) => (
                <React.Fragment key={i}>
                  {i ? ', ' : ''}
                  {c.pk ? <u>{c.name}</u> : c.name}
                </React.Fragment>
              ))}
              )
            </p>
            <em>Tân từ.</em> {t.description}
          </section>
        ))}
      </div>
    </>
  );
}
function Results({ r, hide, allow }) {
  const bad = Boolean(r.error) || r.passed === false;
  return (
    <section className="results">
      <div className="results-head">
        <Timer size={13} />
        {r.ms ?? 0}ms <span>({r.selected ? 'đoạn mã được chọn' : 'toàn bộ mã'})</span>
        <button title="Đóng kết quả" className="push icon" onClick={hide}>
          <X size={15} />
        </button>
      </div>
      <div className="results-body">
        <h3 className={bad ? 'bad' : 'green'}>
          {r.error
            ? 'Thực thi thất bại'
            : r.selected
              ? 'Thực thi thành công'
              : bad
                ? 'Test thất bại'
                : 'Test thành công'}{' '}
          {!bad && <PartyPopper size={19} />}
        </h3>
        <p className={r.error ? 'error' : ''}>
          {r.error || r.message || 'Đoạn SQL đã chạy thành công. Chạy toàn bộ để kiểm thử.'}
        </p>
        {r.sets?.length
          ? r.sets.map((s, j) => (
              <React.Fragment key={j}>
                <h4>Kết quả của bạn {j ? j + 1 : ''}</h4>
                <Grid data={s} indexed />
              </React.Fragment>
            ))
          : !r.error && <h4>~ {r.affected || 0} dòng bị ảnh hưởng ~</h4>}
        {allow && r.expected && bad && (
          <details className="expected">
            <summary>
              <ChevronDown />
              Kết quả tham khảo · bộ mẫu
            </summary>
            <Grid data={r.expected} indexed />
          </details>
        )}
      </div>
    </section>
  );
}
function Split({ vertical = false, resize }) {
  return (
    <div
      className={'split ' + (vertical ? 'ver' : 'hor')}
      onPointerDown={(e) => {
        const rect = e.currentTarget.parentElement.getBoundingClientRect();
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.onpointermove = (v) =>
          resize(
            vertical
              ? (100 * (v.clientX - rect.left)) / rect.width
              : (100 * (rect.bottom - v.clientY - 54)) / rect.height,
          );
        e.currentTarget.onlostpointercapture = () => {
          e.currentTarget.onpointermove = null;
        };
      }}
    >
      {vertical ? <GripVertical /> : <GripHorizontal />}
    </div>
  );
}
function Help({ close }) {
  return (
    <Modal title="Hướng dẫn làm bài" close={close}>
      <p>
        Chọn câu ở góc trên trái. Thẻ Lược đồ hiển thị kiểu dữ liệu và khóa. Ở phần 3, thẻ này còn hiển thị dữ
        liệu mẫu. Kéo các đường phân cách để chỉnh kích thước khung.
      </p>
      <ol>
        <li>
          Trong ô SQL, nhấn <kbd>F5</kbd> hoặc <kbd>Ctrl</kbd> + <kbd>Enter</kbd> để chạy toàn bộ mã hoặc đoạn
          đang chọn. Chỉ chạy toàn bộ mới chấm điểm.
        </li>
        <li>
          <kbd>Ctrl</kbd> + <kbd>S</kbd> lưu nháp. <kbd>Ctrl</kbd> + <kbd>Space</kbd> gợi ý tên cột và câu
          lệnh. <kbd>Ctrl</kbd> + <kbd>/</kbd> bật hoặc tắt chú thích.
        </li>
        <li>
          Mỗi lần thực thi dùng CSDL mới. Câu 1 bắt đầu trống, phần 2 có bảng trống. Chỉ phần 3 nạp dữ liệu
          mẫu. Dùng GO trên dòng riêng để tách lô lệnh.
        </li>
        <li>
          Cả luyện tập và thi thử đều chặn CTE <code>WITH tên AS (...)</code>. Bạn vẫn có thể đặt bí danh bằng{' '}
          <code>AS</code> và dùng <code>TOP (1) WITH TIES</code> để lấy tất cả các dòng đồng hạng.
        </li>
        <li>
          Kiểm tra đúng tên cột, phân biệt chữ hoa, thứ tự cột và số dòng trùng. Chỉ kiểm tra thứ tự dòng ở
          câu yêu cầu sắp xếp.
        </li>
        <li>
          Nộp bài lưu riêng từng câu. Sau khi sửa, hãy chọn Nộp lại. Nộp toàn bài giữ bản đã nộp và chỉ gửi
          thêm câu chưa nộp có mã.
        </li>
      </ol>
      <p>
        Bản web dùng SQLite và hỗ trợ một phần T-SQL. Có thể dùng LEFT, RIGHT, SUBSTRING, CHARINDEX, PATINDEX,
        DATEADD, DATEDIFF, DATEPART và CONVERT trong truy vấn hoặc ràng buộc CHECK. Câu 2.3 mô phỏng IF EXISTS
        hoặc UPDATE dựa trên inserted hoặc deleted. Điểm chỉ để tự luyện. SQL và bài làm nằm trên trình duyệt
        của bạn.
      </p>
    </Modal>
  );
}
export function Workspace({ a, course, theme, online, update, finish }) {
  const { code, timed } = a,
    exam = course.exams[code],
    source = course.dbs[exam.db],
    db = source.name || exam.db,
    done = !!a.finished;
  const [i, setI] = useState(a.current || 0),
    [tab, setTab] = useState('q'),
    [menu, openMenu] = useState(false);
  const [modal, show] = useState(null),
    [result, setResult] = useState({}),
    [busy, working] = useState(false),
    [answer, setAnswer] = useState('');
  const [width, left] = useState(40),
    [height, bottom] = useState(32),
    [settings, settingsSet] = useState(get('editor', { font: 14, wrap: true }));
  const [sec, tick] = useState(0),
    [full, fullscreen] = useState(!!document.fullscreenElement),
    [away, blur] = useState(false);
  const editor = useRef(null),
    picker = useRef(null),
    body = useRef(null),
    lastWarn = useRef(0);
  const [windowed, inWindow] = useState(false),
    [failed, denyFull] = useState(false);
  const [schemas, rememberSchema] = useState({});
  const q = exam.questions[i],
    sent = a.submitted[i],
    r = result[i],
    permitted = done || !timed;
  const dirty = Object.keys(a.submitted).filter((n) => a.submitted[n].sql !== a.drafts[n]);
  const current = done ? sent?.sql || '' : a.drafts[i] || '';
  function change(s) {
    if (!a.finished) {
      a.drafts[i] = s;
      update(a);
    }
  }
  function persist() {
    update(a);
    toast('Đã lưu vào trình duyệt');
  }
  function choose(j) {
    if (busy || j < (a.focus ? 4 : 0) || j >= 9) return;
    setI(j);
    a.current = j;
    update(a);
    openMenu(false);
    setTab('q');
    setAnswer('');
    if (body.current) body.current.scrollTop = 0;
  }
  useEffect(() => {
    // Warm the worker while the student reads the question. A failed startup is
    // retried by run() without changing the draft or marking the answer wrong.
    api('prepare').catch(() => {});
    function close(e) {
      if (!picker.current?.contains(e.target)) openMenu(false);
    }
    const key = (e) => {
      if (e.key === 'Escape') openMenu(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', key);
    const refresh = () => tick(Math.max(0, Math.floor((Date.now() - a.start) / 1000)));
    refresh();
    const int = setInterval(refresh, 500);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', key);
      clearInterval(int);
    };
  }, []);
  useEffect(() => {
    if (!timed || done) return;
    const warn = (reason) => {
      if (a.finished || Date.now() - lastWarn.current < 1600) return;
      lastWarn.current = Date.now();
      a.warnings.push({ time: Date.now(), reason });
      update(a);
      if (a.warnings.length >= 3) finish(a, 'Đủ 3 lần cảnh báo');
      else blur(true);
    };
    const fs = () => {
      const on = !!document.fullscreenElement;
      fullscreen(on);
      if (!on) warn('Thoát toàn màn hình');
    };
    const visibility = () => {
      if (document.hidden && (windowed || document.fullscreenElement)) warn('Chuyển thẻ');
    };
    const focus = () => {
      if (windowed || document.fullscreenElement) warn('Rời cửa sổ');
    };
    document.addEventListener('fullscreenchange', fs);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', focus);
    return () => {
      document.removeEventListener('fullscreenchange', fs);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('blur', focus);
    };
  }, [done, timed, windowed]);
  useEffect(() => {
    save('editor', settings);
  }, [settings]);
  async function run(submit = false) {
    if (busy || a.grading) return;
    const selected = submit ? '' : editor.current?.selection()?.trim();
    const sql = selected || (done ? sent?.sql : a.drafts[i]) || '';
    if (!sql.trim()) return toast('Hãy nhập câu lệnh SQL trước.');
    working(true);
    try {
      const res = await api('run', { i, code, sql, selected: !!selected });
      if (res.schema) rememberSchema((v) => ({ ...v, [i]: res.schema }));
      setResult((v) => ({ ...v, [i]: res }));
      if (submit && !a.finished) {
        a.submitted[i] = { sql, time: Date.now(), pass: !!res.passed, points: q.points };
        a.submits++;
        update(a);
        toast('Đã nộp câu ' + q.num + ' · ' + (res.passed ? q.points : 0) + '/' + q.points + ' điểm');
      }
      if (done && sent?.pending) {
        Object.assign(sent, { pass: res.passed, pending: false });
        update(a);
      }
    } catch (error) {
      setResult((v) => ({
        ...v,
        [i]: { error: error.message || 'Chưa khởi động được bộ chạy SQL. Hãy tải lại trang rồi thử lại.' },
      }));
    } finally {
      working(false);
    }
  }
  async function reveal() {
    try {
      const x = await api('solution', { i, code });
      setAnswer(x.sql);
      show('answer');
    } catch {
      toast('Không tải được lời giải.');
    }
  }
  const end = () => {
    show(null);
    finish(a, 'Nộp toàn bài');
  };
  const close = () => show(null);
  const back = () => {
    location.hash = 'exam/' + code;
  };
  const toggleFull = async () => {
    if (windowed) {
      blur(false);
      return;
    }
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      fullscreen(!!document.fullscreenElement);
      denyFull(!document.fullscreenElement);
      blur(false);
    } catch {
      denyFull(true);
    }
  };
  const topics = exam.year
    ? [
        ...names.slice(0, 5),
        'Truy vấn kết hợp',
        'Phép chia quan hệ',
        'Thống kê theo nhóm',
        'Tìm giá trị cực trị',
      ]
    : names;
  const caption = (n) => exam.questions[n].num + '. ' + topics[n];
  return (
    <div className="workspace" style={{ '--left': width + '%', '--bottom': height + '%' }}>
      <div className="exam-head">
        <button
          className="icon prev"
          disabled={i === (a.focus ? 4 : 0) || busy}
          title="Câu trước"
          onClick={() => choose(i - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="icon prev"
          disabled={i === 8 || busy}
          title="Câu sau"
          onClick={() => choose(i + 1)}
        >
          <ChevronRight />
        </button>
        <span className="sep" />
        <div className="picker" ref={picker}>
          <button className="choose" disabled={busy} onClick={() => openMenu(!menu)}>
            <span className="number">{i + 1 - (a.focus ? 4 : 0)}</span>
            <span className="ellipsis">{caption(i)}</span>
            <ChevronDown size={16} />
          </button>
          {menu && (
            <div className="question-menu">
              {exam.questions.map((v, j) =>
                a.focus && j < 4 ? null : (
                  <button key={j} className={j === i ? 'now' : ''} onClick={() => choose(j)}>
                    <span className="number">{j + 1 - (a.focus ? 4 : 0)}</span>
                    <div>
                      {caption(j)}
                      <small>
                        {v.points} điểm {a.submitted[j] ? '· Đã nộp' : a.drafts[j] ? '· Bản nháp' : ''}
                      </small>
                    </div>
                    {a.submitted[j] && (
                      <CircleCheck
                        className={'push ' + (a.submitted[j].pass ? 'green' : 'orange')}
                        size={16}
                      />
                    )}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
        <span className="points">{q.points} điểm</span>
        <span
          className={'push clock ' + (timed && sec > 4200 && !done ? 'bad' : '')}
          title={done ? 'Điểm tham khảo' : timed ? 'Thời gian còn lại' : 'Thời gian đã luyện tập'}
        >
          {done ? (
            <>
              <ShieldCheck />
              {score(a)}/{a.focus ? 5 : 10}
            </>
          ) : (
            <>
              <Clock />
              {timeLabel(timed ? Math.max(0, 4500 - sec) : sec)}
            </>
          )}
        </span>
        {done ? (
          <button className="primary" onClick={() => show('download')}>
            <Download />
            Tải code
          </button>
        ) : (
          <button className="primary" disabled={busy} onClick={() => show('finish')}>
            <Send />
            Nộp bài thi
          </button>
        )}
        <button className="exit" aria-label="Thoát" onClick={() => (done ? back() : show('exit'))}>
          <LogOut />
          <span>Thoát</span>
        </button>
        <span className="sep" />
        <Theme {...theme} />
        <span className="vi">VI</span>
      </div>
      <div className="scene">
        <div className="reader">
          <div className="tabs">
            <button className={tab === 'q' ? 'sel' : ''} onClick={() => setTab('q')}>
              Đề bài
            </button>
            <button className={tab === 's' ? 'sel' : ''} onClick={() => setTab('s')}>
              Lược đồ
            </button>
          </div>
          <div className="read-body" ref={body} key={tab}>
            {tab === 'q' ? <Question {...{ q, db, i, source, code }} /> : <Schema {...{ db, source, i }} />}
          </div>
          {timed && !done ? (
            <button className="ghost" onClick={() => show('warn')}>
              <TriangleAlert />
              <div>
                <div className="row">
                  Ghost Tracer <span className="push">{a.warnings.length}/3</span>
                </div>
                <progress value={a.warnings.length} max={3} />
              </div>
              <ChevronRight />
            </button>
          ) : (
            <div className="reader-bottom">
              <span>
                Đề {code} · {count(a)}/{a.focus ? 5 : 9} câu đã nộp
              </span>
              <button className="purple" onClick={reveal}>
                <BookOpen size={15} />
                Lời giải tham khảo
              </button>
            </div>
          )}
        </div>
        <Split vertical resize={(n) => left(Math.max(25, Math.min(63, n)))} />
        <div
          className="ide"
          style={{
            gridTemplateRows: r
              ? '45px minmax(0,1fr) 2px minmax(90px,var(--bottom)) 52px'
              : '45px minmax(0,1fr) 52px',
          }}
        >
          <div className="tools">
            <span
              className={'connection ' + (online ? 'green' : 'bad')}
              title={online ? 'Đã kết nối trang ôn tập' : 'Mất kết nối'}
            >
              {online ? <Wifi /> : <WifiOff />}
            </span>
            <span className="sep" />
            <button className="icon green" title="Đã lưu vào trình duyệt (Ctrl + S)" onClick={persist}>
              <Save />
            </button>
            <button className="icon" title="Code đã nộp" onClick={() => show('sent')}>
              <FileCheck2 />
            </button>
            <span className="sep" />
            <button className="purple" title="Xem lược đồ của bạn" onClick={() => show('mine')}>
              <Database />
              <span>Xem lược đồ của bạn</span>
            </button>
            <button className="push" title="Hướng dẫn" onClick={() => show('help')}>
              <CircleHelp />
              <span>Hướng dẫn</span>
            </button>
            {!done && (
              <button title="Đặt lại" onClick={() => show('reset')}>
                <RotateCcw />
                <span>Đặt lại</span>
              </button>
            )}
            <button className="icon" title="Cài đặt trình soạn thảo" onClick={() => show('settings')}>
              <Settings2 />
            </button>
          </div>
          <Editor
            key={i}
            {...{ source, change, settings }}
            handle={editor}
            initial={current}
            run={() => run()}
            save={persist}
            dark={theme.dark}
            locked={done || busy}
          />
          {r && (
            <>
              <Split resize={(n) => bottom(Math.max(17, Math.min(60, n)))} />
              <Results r={r} hide={() => setResult((v) => ({ ...v, [i]: null }))} allow={permitted} />
            </>
          )}
          <div className="ide-foot">
            <span className="shortcuts">
              <kbd>F5</kbd> hoặc <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
            </span>
            {done && (
              <small className="read-only">
                <Lock size={12} />
                {sent ? 'Đã nộp' : 'Chưa nộp'}
              </small>
            )}
            <button className="secondary push" disabled={busy} onClick={() => run()}>
              {busy ? <LoaderCircle className="spin" /> : <Play />}Thực thi
            </button>
            {!done && (
              <button className="primary" onClick={() => run(true)} disabled={busy}>
                <Send />
                {sent ? 'Nộp lại' : 'Nộp bài'}
              </button>
            )}
          </div>
        </div>
      </div>
      {modal === 'mine' && <Mine tables={schemas[i]} close={close} />}
      {modal === 'help' && <Help close={close} />}
      {modal === 'settings' && (
        <Modal title="Trình soạn thảo SQL" close={close}>
          <label className="setting">
            Cỡ chữ{' '}
            <input
              type="range"
              min="12"
              max="23"
              value={settings.font}
              onChange={(e) => settingsSet({ ...settings, font: +e.target.value })}
            />
            {settings.font}px
          </label>
          <label className="setting">
            Tự động xuống dòng{' '}
            <input
              type="checkbox"
              checked={settings.wrap}
              onChange={() => settingsSet({ ...settings, wrap: !settings.wrap })}
            />
          </label>
          <button
            className="secondary"
            onClick={() => {
              left(40);
              bottom(32);
              settingsSet({ font: 14, wrap: true });
              close();
            }}
          >
            Khôi phục mặc định
          </button>
        </Modal>
      )}
      {modal === 'reset' && (
        <Modal title="Đặt lại câu hỏi?" close={close}>
          <p>Xóa bản nháp câu {q.num}. Bản đã nộp vẫn được giữ nguyên.</p>
          <div className="actions">
            <button className="secondary" onClick={close}>
              Hủy
            </button>
            <button
              className="primary"
              onClick={() => {
                editor.current.set('');
                setResult((v) => ({ ...v, [i]: null }));
                close();
              }}
            >
              Đặt lại
            </button>
          </div>
        </Modal>
      )}
      {modal === 'answer' && (
        <Modal title={'Lời giải tham khảo · Câu ' + q.num} close={close} wide>
          <p>{tip(code, i, db, q)}</p>
          <pre>{answer}</pre>
          <button
            className="secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(answer);
                close();
                toast('Đã sao chép mã SQL');
              } catch {
                toast('Hãy bôi đen đoạn mã để sao chép.');
              }
            }}
          >
            Sao chép SQL
          </button>
        </Modal>
      )}
      {modal === 'sent' && (
        <Modal title="Code đã nộp" close={close}>
          {sent ? (
            <>
              <p>
                Câu {q.num} · {when(sent.time)} ·{' '}
                {sent.pending ? 'Chờ chấm' : (sent.pass ? q.points : 0) + '/' + q.points + ' điểm'}
              </p>
              <pre>{sent.sql}</pre>
            </>
          ) : (
            <p>Bạn chưa nộp câu này.</p>
          )}
        </Modal>
      )}
      {modal === 'download' && (
        <Modal title="Tải bài làm của bạn" close={close}>
          <p>
            Mã đề {code} · {count(a)} câu đã nộp
          </p>
          <Downloads a={a} exam={exam} />
          {dirty.length > 0 && (
            <button className="purple" onClick={() => download(a, exam, false, true)}>
              Tải cả bản nháp đã sửa
            </button>
          )}
        </Modal>
      )}
      {modal === 'warn' && (
        <Modal title="Ghost Tracer" close={close}>
          <p>Đã ghi nhận {a.warnings.length}/3 lần rời màn hình. Lần thứ ba sẽ tự nộp bài.</p>
          {a.warnings.map((w, j) => (
            <p key={j}>
              {when(w.time)} · {w.reason}
            </p>
          ))}
        </Modal>
      )}
      {(modal === 'finish' || modal === 'exit') && (
        <Modal title={modal === 'exit' ? 'Thoát bài làm?' : 'Nộp bài thi?'} close={close}>
          <p>
            Đề {code} · Đã nộp {count(a)}/{a.focus ? 5 : 9} câu. Khi kết thúc, các câu có mã chưa từng nộp sẽ
            được gửi thêm. Bài sẽ chuyển sang chế độ xem lại.
          </p>
          {dirty.length > 0 && (
            <p className="bad">
              Câu {dirty.map((j) => exam.questions[j].num).join(', ')} đã sửa sau khi nộp. Hãy quay lại và bấm
              Nộp lại nếu muốn chấm phiên bản mới.
            </p>
          )}
          {modal === 'exit' && !timed && <p>Chọn Lưu và thoát để tiếp tục luyện tập vào lần sau.</p>}
          <div className="actions">
            <button className="secondary" onClick={close}>
              Quay lại
            </button>
            {modal === 'exit' && !timed && (
              <button className="secondary" onClick={back}>
                Lưu và thoát
              </button>
            )}
            <button className="primary" onClick={end}>
              {modal === 'exit' ? 'Nộp và thoát' : 'Nộp bài'}
            </button>
          </div>
        </Modal>
      )}
      {timed && !done && ((!full && !windowed) || away) && (
        <Modal css="fullscreen">
          <div className="full-icon">
            <Maximize size={34} />
          </div>
          <h1>{away ? 'Cảnh báo ' + a.warnings.length + '/3' : 'Yêu cầu toàn màn hình'}</h1>
          <p>
            {away
              ? 'Bạn vừa rời màn hình làm bài. Lần thứ ba sẽ tự động nộp bài.'
              : 'Bài thi yêu cầu chế độ toàn màn hình. Vui lòng nhấn nút bên dưới để vào toàn màn hình và bắt đầu làm bài.'}
          </p>
          <button className="primary" onClick={toggleFull}>
            <Maximize />
            {full || windowed ? 'Tiếp tục làm bài' : 'Vào toàn màn hình'}
          </button>
          {!windowed && !full && (
            <>
              {failed && <small>Trình duyệt chưa hỗ trợ toàn màn hình.</small>}
              <button
                className="secondary"
                onClick={() => {
                  inWindow(true);
                  blur(false);
                }}
              >
                Thi thử trong cửa sổ
              </button>
            </>
          )}
          <button className="purple" onClick={back}>
            Về chi tiết đề · Đồng hồ vẫn chạy
          </button>
        </Modal>
      )}
      {a.grading && (
        <Modal title="Đang nộp bài">
          <p>Đang kiểm tra các câu trong trình duyệt…</p>
        </Modal>
      )}
    </div>
  );
}
