import { useRef, useState } from 'react';
import { UploadCloud, FileText, Download, Eye, Trash2 } from 'lucide-react';
import api, { errorMessage } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import useAction from '../../hooks/useAction';
import { useToast } from '../../context/ToastContext';
import { Page, Card, Empty, niceDate } from '../../components/ui';

const Lines = ({ title, items }) => (
  <Card title={title}>
    {items?.length ? <ul className="bullets">{items.map((i, n) => <li key={n}>{i}</li>)}</ul> : <p className="muted">No {title.toLowerCase()} section was detected.</p>}
  </Card>
);
const Tags = ({ items, empty }) => (items?.length ? <div className="chips">{items.map((s) => <span key={s}>{s}</span>)}</div> : <p className="muted">{empty}</p>);

export default function Resume() {
  const state = useFetch('/resume');
  const { busy, run } = useAction();
  const toast = useToast();
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [preview, setPreview] = useState('');

  const upload = (file) => {
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) return toast('Only PDF and DOCX files are allowed', 'error');
    if (file.size > 5 * 1024 * 1024) return toast('The file must be 5 MB or smaller', 'error');
    const body = new FormData();
    body.append('resume', file);
    setPreview('');
    return run(() => api.post('/resume', body), 'Resume uploaded', state.reload);
  };

  // The file needs the login token, so it is fetched first and then shown or saved
  const fetchFile = async (action) => {
    try {
      const res = await api.get('/resume/file', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      if (action === 'preview') return setPreview(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = state.data.resume.originalName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  const remove = () => {
    if (window.confirm('Delete your resume?')) run(() => api.delete('/resume'), 'Resume deleted', () => { setPreview(''); return state.reload(); });
  };

  const r = state.data?.resume;
  return (
    <Page title="Resume manager" subtitle="Your resume is private. Only you can open it." state={state}>
      {() => (
        <div className="stack">
          <Card title={r ? 'Replace resume' : 'Upload resume'}>
            <div className={over ? 'drop over' : 'drop'}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) upload(e.dataTransfer.files[0]); }}>
              <UploadCloud size={38} />
              <b>{busy ? 'Working…' : 'Drag and drop your resume here'}</b>
              <span className="muted small">PDF or DOCX, up to 5 MB</span>
              <button className="btn" disabled={busy} onClick={() => input.current.click()}>Choose file</button>
              <input ref={input} type="file" accept=".pdf,.docx" hidden onChange={(e) => { upload(e.target.files[0]); e.target.value = ''; }} />
            </div>
          </Card>
          {!r ? <Card><Empty text="No resume uploaded yet" /></Card> : (
            <>
              <Card title="Current resume">
                <div className="row">
                  <span className="stat-icon blue"><FileText size={22} /></span>
                  <div className="grow"><b>{r.originalName}</b><div className="muted small">Uploaded {niceDate(r.uploadedAt)} · {Math.ceil(r.size / 1024)} KB</div></div>
                  {r.mimeType === 'application/pdf' && <button className="btn sm ghost" onClick={() => fetchFile('preview')}><Eye size={15} /> Preview</button>}
                  <button className="btn sm ghost" onClick={() => fetchFile('download')}><Download size={15} /> Download</button>
                  <button className="btn sm danger" disabled={busy} onClick={remove}><Trash2 size={15} /> Delete</button>
                </div>
                {preview && <iframe className="preview-frame" src={preview} title="Resume preview" />}
              </Card>
              <div className="note">This is a basic rule-based analysis that matches keywords and section headings. It is not AI and can miss things.</div>
              {!r.analysis.readable ? <div className="alert">No text could be read from this file. A scanned or image-only resume cannot be analysed.</div> : (
                <div className="grid two">
                  <Card title="Skills found"><Tags items={r.analysis.skills} empty="No known skills were found" /></Card>
                  <Card title={state.data.targetRole ? `Missing for ${state.data.targetRole}` : 'Missing skills'}>
                    {state.data.targetRole
                      ? <Tags items={state.data.missing} empty="Your resume mentions every listed skill and tool" />
                      : <p className="muted">Choose a target job role to compare your resume with it.</p>}
                  </Card>
                  <Lines title="Education" items={r.analysis.education} />
                  <Lines title="Projects" items={r.analysis.projects} />
                  <Lines title="Experience" items={r.analysis.experience} />
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Page>
  );
}
