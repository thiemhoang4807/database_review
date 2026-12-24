import React, { useRef, useEffect } from 'react';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js';
import 'monaco-editor/esm/vs/basic-languages/sql/sql.contribution.js';
import 'monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestController.js';
import 'monaco-editor/esm/vs/editor/contrib/find/browser/findController.js';
import 'monaco-editor/esm/vs/editor/contrib/bracketMatching/browser/bracketMatching.js';
import 'monaco-editor/esm/vs/editor/contrib/comment/browser/comment.js';
import 'monaco-editor/esm/vs/editor/contrib/linesOperations/browser/linesOperations.js';
import 'monaco-editor/esm/vs/editor/contrib/wordOperations/browser/wordOperations.js';
self.MonacoEnvironment = { getWorker: () => new Worker('/worker.js') };
const words =
  'SELECT FROM WHERE JOIN ON INNER LEFT RIGHT FULL OUTER CROSS DISTINCT ORDER BY GROUP HAVING TOP WITH TIES COUNT SUM AVG MIN MAX CASE WHEN THEN ELSE END NOT EXISTS IN BETWEEN AND OR IS NULL LIKE YEAR MONTH DATEPART QUARTER GETDATE CAST AS CREATE DATABASE USE GO TABLE CONSTRAINT PRIMARY KEY FOREIGN REFERENCES CHECK ADD ALTER DROP TRIGGER AFTER INSERT UPDATE DELETE INTO VALUES IF BEGIN ROLLBACK TRANSACTION THROW RAISERROR RETURN SET NOCOUNT DECLARE CHAR VARCHAR NVARCHAR INT MONEY FLOAT SMALLDATETIME DATE UNION INTERSECT EXCEPT ASC DESC inserted deleted'.split(
    ' ',
  );
// LEFT, RIGHT and CHAR can also be keywords. Show syntax without inserting parentheses.
const signatures = new Map(
  [
    'LEFT(chuỗi, số_ký_tự)',
    'RIGHT(chuỗi, số_ký_tự)',
    'LEN(chuỗi)',
    'DATALENGTH(giá_trị)',
    'SUBSTRING(chuỗi, vị_trí, độ_dài)',
    'CHARINDEX(chuỗi_con, chuỗi [, bắt_đầu])',
    'PATINDEX(mẫu, chuỗi)',
    'STUFF(chuỗi, vị_trí, độ_dài, chuỗi_mới)',
    'REVERSE(chuỗi)',
    'CONCAT(chuỗi_1, chuỗi_2, ...)',
    'CONCAT_WS(dấu_ngăn, chuỗi_1, chuỗi_2, ...)',
    'TRIM(chuỗi)',
    'LTRIM(chuỗi)',
    'RTRIM(chuỗi)',
    'REPLACE(chuỗi, tìm, thay_thế)',
    'REPLICATE(chuỗi, số_lần)',
    'SPACE(số_ký_tự)',
    'UPPER(chuỗi)',
    'LOWER(chuỗi)',
    'ASCII(ký_tự)',
    'CHAR(mã)',
    'NCHAR(mã)',
    'UNICODE(ký_tự)',
    'GETDATE()',
    'SYSDATETIME()',
    'GETUTCDATE()',
    'SYSUTCDATETIME()',
    'DATEPART(đơn_vị, ngày)',
    'DATENAME(đơn_vị, ngày)',
    'DATEDIFF(đơn_vị, từ_ngày, đến_ngày)',
    'DATEDIFF_BIG(đơn_vị, từ_ngày, đến_ngày)',
    'DATEADD(đơn_vị, số_lượng, ngày)',
    'YEAR(ngày)',
    'MONTH(ngày)',
    'DAY(ngày)',
    'EOMONTH(ngày [, số_tháng])',
    'DATEFROMPARTS(năm, tháng, ngày)',
    'ISDATE(giá_trị)',
    'ISNUMERIC(giá_trị)',
    'ISNULL(giá_trị, thay_thế)',
    'NULLIF(a, b)',
    'COALESCE(a, b, ...)',
    'IIF(điều_kiện, đúng, sai)',
    'CAST(biểu_thức AS kiểu)',
    'TRY_CAST(biểu_thức AS kiểu)',
    'CONVERT(kiểu, biểu_thức [, mã])',
    'TRY_CONVERT(kiểu, biểu_thức [, mã])',
    'FORMAT(giá_trị, định_dạng [, ngôn_ngữ])',
    'CEILING(số)',
    'FLOOR(số)',
    'ROUND(số, số_chữ_số [, cắt])',
    'ABS(số)',
    'POWER(số, số_mũ)',
    'SQRT(số)',
    'SQUARE(số)',
    'CHOOSE(vị_trí, a, b, ...)',
    'GREATEST(a, b, ...)',
    'LEAST(a, b, ...)',
    'STRING_AGG(biểu_thức, dấu_ngăn)',
    'COUNT_BIG(biểu_thức)',
  ].map((s) => [s.slice(0, s.indexOf('(')), s]),
);
export function Editor({ handle, source, initial, change, run, save, dark, settings, locked }) {
  const node = useRef(),
    cb = useRef();
  cb.current = { change, run, save };
  useEffect(() => {
    const model = monaco.editor.createModel(initial, 'sql');
    const editor = monaco.editor.create(node.current, {
      model,
      automaticLayout: true,
      language: 'sql',
      theme: dark ? 'vs-dark' : 'vs',
      fontFamily: 'Consolas, "Courier New", monospace',
      fontSize: settings.font,
      lineHeight: settings.font + 6,
      minimap: { enabled: false },
      padding: { top: 14, bottom: 12 },
      lineNumbersMinChars: 3,
      glyphMargin: false,
      folding: true,
      scrollBeyondLastLine: false,
      tabSize: 4,
      wordWrap: settings.wrap ? 'on' : 'off',
      readOnly: locked,
      renderLineHighlight: 'line',
      overviewRulerLanes: 0,
      overviewRulerBorder: false,
      scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
      fixedOverflowWidgets: true,
    });
    const labels = new Set([
      ...Object.keys(source.tables),
      ...Object.values(source.tables).flatMap((t) => t.columns.map((c) => c.name)),
      ...words,
      ...signatures.keys(),
    ]);
    const provider = monaco.languages.registerCompletionItemProvider('sql', {
      provideCompletionItems(m, pos) {
        const w = m.getWordUntilPosition(pos);
        const range = {
          startLineNumber: pos.lineNumber,
          endLineNumber: pos.lineNumber,
          startColumn: w.startColumn,
          endColumn: pos.column,
        };
        return {
          suggestions: [...labels].map((label) => ({
            label,
            detail: signatures.get(label),
            kind: signatures.has(label)
              ? monaco.languages.CompletionItemKind.Function
              : words.includes(label)
                ? monaco.languages.CompletionItemKind.Keyword
                : monaco.languages.CompletionItemKind.Field,
            insertText: label,
            range,
          })),
        };
      },
    });
    editor.onDidChangeModelContent(() => cb.current.change(model.getValue()));
    for (const key of [monaco.KeyCode.F5, monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter]) {
      editor.addCommand(key, () => cb.current.run());
    }
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => cb.current.save());
    handle.current = {
      selection: () => model.getValueInRange(editor.getSelection()),
      set: (s) => {
        editor.executeEdits('reset', [{ range: model.getFullModelRange(), text: s }]);
        editor.pushUndoStop();
        editor.focus();
      },
      editor,
    };
    return () => {
      provider.dispose();
      editor.dispose();
      model.dispose();
      handle.current = null;
    };
  }, []);
  useEffect(() => {
    monaco.editor.setTheme(dark ? 'vs-dark' : 'vs');
  }, [dark]);
  useEffect(() => {
    handle.current?.editor.updateOptions({
      fontSize: settings.font,
      lineHeight: settings.font + 6,
      wordWrap: settings.wrap ? 'on' : 'off',
      readOnly: locked,
    });
  }, [settings, locked]);
  return <div className="editor" ref={node} />;
}
