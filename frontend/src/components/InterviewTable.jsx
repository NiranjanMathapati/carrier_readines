import { Link } from 'react-router-dom';
import { Badge, Empty, niceDate, niceTime } from './ui';

// Used by all three roles; columns adapt to who is looking
export default function InterviewTable({ rows, role, onCancel }) {
  if (!rows.length) return <Empty text="No interviews here yet" />;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {role !== 'student' && <th>Student</th>}
            <th>Category</th><th>Job role</th><th>Date and time</th>
            {role !== 'officer' && <th>Interviewer</th>}
            <th>Status</th><th><span className="sr">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b._id}>
              {role !== 'student' && <td><Link to={`/${role}/students/${b.student?._id}`}>{b.student?.name}</Link></td>}
              <td><b>{b.category?.name}</b></td>
              <td>{b.jobRole?.title}</td>
              <td>{niceDate(b.date)}<div className="muted small">{niceTime(b.time)}</div></td>
              {role !== 'officer' && <td>{b.officer?.name}</td>}
              <td><Badge>{b.status}</Badge></td>
              <td className="actions">
                <Link className="btn sm ghost" to={`/${role}/interviews/${b._id}`}>
                  {b.status === 'Completed' ? 'View feedback' : role === 'officer' && b.status !== 'Cancelled' ? 'Open' : 'Details'}
                </Link>
                {onCancel && ['Pending', 'Confirmed'].includes(b.status) && <button className="btn sm danger" onClick={() => onCancel(b)}>Cancel</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
