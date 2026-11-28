import { useState, useEffect, useRef, useMemo } from "react";
import Loader from "../components/Loader.jsx";
import ErrorBox from "../components/ErrorBox.jsx";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../context/ToastContext.jsx";
import { addMember, deleteMember } from "../api.js";

const emptyForm = { name: "", email: "", type: "Student" };

function Members() {
  const { data: members, loading, error, reload } = useFetch("/api/members");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const nameRef = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    document.title = "LibraNest | Members";
  }, []);

  useEffect(() => {
    if (!loading && nameRef.current) nameRef.current.focus();
  }, [loading]);

  const typeCounts = useMemo(() => {
    const counts = {};
    (members || []).forEach((m) => {
      counts[m.type] = (counts[m.type] || 0) + 1;
    });
    return counts;
  }, [members]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const found = {};
    if (!form.name.trim()) found.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email";
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await addMember(form);
      showToast(`${form.name.trim()} registered as a member`);
      setForm(emptyForm);
      reload();
      if (nameRef.current) nameRef.current.focus();
    } catch (err) {
      setErrors({ email: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (member) => {
    try {
      await deleteMember(member.id);
      showToast(`${member.name} removed`);
      reload();
    } catch (err) {
      showToast(err.message);
    }
  };

  if (loading) return <Loader text="Loading members..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <section>
      <div className="page-head">
        <h2>Members</h2>
        <p>
          {members.length} members
          {Object.entries(typeCounts).map(([type, count]) => ` | ${count} ${type}`)}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="panel member-form">
        <label>
          Full Name
          <input ref={nameRef} name="name" value={form.name} onChange={handleChange} />
          {errors.name && <span className="error">{errors.name}</span>}
        </label>
        <label>
          Email
          <input name="email" value={form.email} onChange={handleChange} />
          {errors.email && <span className="error">{errors.email}</span>}
        </label>
        <label>
          Type
          <select name="type" value={form.type} onChange={handleChange}>
            <option>Student</option>
            <option>Faculty</option>
            <option>Staff</option>
          </select>
        </label>
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Add Member"}
        </button>
      </form>

      <div className="member-grid">
        {members.map((m) => (
          <div className="member-card" key={m.id}>
            <div className="avatar">{m.name.charAt(0)}</div>
            <div className="member-info">
              <strong>{m.name}</strong>
              <span>{m.email}</span>
              <span>{m.type} | Joined {new Date(m.joinedAt).toLocaleDateString()}</span>
            </div>
            <button className="danger small" onClick={() => handleDelete(m)}>Remove</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Members;
