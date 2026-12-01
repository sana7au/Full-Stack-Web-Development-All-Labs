import { useMemo } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getAppointmentCharts, getPatientCharts } from '../utils/chartData';

const COLORS = ['#2dd4bf', '#f59e0b', '#ef4444', '#60a5fa'];
const tooltipStyle = { background: '#1f2937', border: '1px solid #374151', color: '#e5e7eb' };
const tooltipProps = {
  contentStyle: tooltipStyle,
  itemStyle: { color: '#e5e7eb' },
  labelStyle: { color: '#e5e7eb' },
  cursor: { fill: 'rgba(255,255,255,0.06)' },
};

export default function Charts() {
  const { state } = useApp();

  // cached calculations, recalculated only when the data changes
  const appointmentData = useMemo(() => getAppointmentCharts(state.appointments), [state.appointments]);
  const patientData = useMemo(() => getPatientCharts(state.patients), [state.patients]);

  return (
    <div>
      <h2>Charts</h2>
      <div className="chartgrid">
        <div className="card">
          <h3>Monthly Appointments</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={appointmentData.monthly}>
              <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis allowDecimals={false} stroke="#9ca3af" />
              <Tooltip {...tooltipProps} />
              <Legend />
              <Bar dataKey="total" name="Total" fill="#2dd4bf" />
              <Bar dataKey="completed" name="Completed" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Appointment Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={appointmentData.status} dataKey="value" nameKey="name" outerRadius={90} label>
                {appointmentData.status.map((entry, i) => (
                  <Cell key={entry.name} fill={COLORS[i % COLORS.length]} stroke="#1f2937" />
                ))}
              </Pie>
              <Tooltip {...tooltipProps} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Appointments by Department</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={appointmentData.department}>
              <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#9ca3af" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} stroke="#9ca3af" />
              <Tooltip {...tooltipProps} />
              <Bar dataKey="appointments" name="Appointments" fill="#60a5fa" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Patients by City</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={patientData.city}>
              <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis allowDecimals={false} stroke="#9ca3af" />
              <Tooltip {...tooltipProps} />
              <Bar dataKey="patients" name="Patients" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
