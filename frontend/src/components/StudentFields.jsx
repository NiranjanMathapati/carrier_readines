// Fields shared by the registration and profile forms
import { Field } from './ui';

export default function StudentFields({ form, set }) {
  return (
    <>
      <Field label="USN"><input value={form.usn} onChange={set('usn')} required pattern="[A-Za-z0-9]{5,20}" title="5-20 letters and numbers" /></Field>
      <Field label="Branch"><input value={form.branch} onChange={set('branch')} required /></Field>
      <Field label="Semester">
        <select value={form.semester} onChange={set('semester')} required>
          <option value="">Select</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </Field>
      <Field label="Phone number"><input value={form.phone} onChange={set('phone')} required pattern="[0-9]{10}" title="10 digits" inputMode="numeric" /></Field>
    </>
  );
}
