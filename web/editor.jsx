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
            kind: words.includes(label)
              ? monaco.languages.CompletionItemKind.Keyword
              : monaco.languages.CompletionItemKind.Field,
            insertText: label,
            range,
          })),
        };
      },
    });
    editor.onDidChangeModelContent(() => cb.current.change(model.getValue()));
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => cb.current.run());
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
