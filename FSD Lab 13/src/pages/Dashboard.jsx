import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  const { state } = useApp();
  const { patients, doctors, appointments } = state;

  const stats = useMemo(() => {
    const countAppointments = (status) => appointments.filter((a) => a.status === status).length;
    const revenue = appointments
      .filter((a) => a.status === 'Completed')
      .reduce((sum, a) => sum + a.fee, 0);
    return [
      { label: 'Total Patients', value: patients.length },
      { label: 'Admitted Patients', value: patients.filter((p) => p.status === 'Admitted').length },
      { label: 'Available Doctors', value: doctors.filter((d) => d.status === 'Available').length },
      { label: 'Scheduled Appointments', value: countAppointments('Scheduled') },
      { label: 'Completed Appointments', value: countAppointments('Completed') },
      { label: 'Revenue (PKR)', value: revenue.toLocaleString() },
    ];
  }, [patients, doctors, appointments]);

  const recent = useMemo(
    () => [...appointments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6),
    [appointments]
  );

  const admitted = useMemo(() => patients.filter((p) => p.status === 'Admitted').slice(0, 6), [patients]);

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="grid">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} />
        ))}
      </div>

      <div className="twocol">
        <div>
          <h3>Recent Appointments</h3>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((a) => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>{a.patient}</td>
                    <td>{a.doctor}</td>
                    <td>{a.date}</td>
                    <td>
                      <span className={'badge s-' + a.status}>{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3>Admitted Patients</h3>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>City</th>
                </tr>
              </thead>
              <tbody>
                {admitted.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.age}</td>
                    <td>{p.city}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
