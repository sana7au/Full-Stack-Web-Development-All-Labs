// Data caching: each result is stored per data array,
// so it is only calculated again when that data changes.
const appointmentCache = new WeakMap();
const patientCache = new WeakMap();

export function getAppointmentCharts(appointments) {
  if (appointmentCache.has(appointments)) return appointmentCache.get(appointments);

  const months = {};
  const statuses = {};
  const departments = {};

  appointments.forEach((a) => {
    const month = a.date.slice(0, 7);
    if (!months[month]) months[month] = { month, total: 0, completed: 0 };
    months[month].total += 1;
    if (a.status === 'Completed') months[month].completed += 1;
    statuses[a.status] = (statuses[a.status] || 0) + 1;
    departments[a.department] = (departments[a.department] || 0) + 1;
  });

  const result = {
    monthly: Object.values(months).sort((a, b) => a.month.localeCompare(b.month)),
    status: Object.keys(statuses).map((k) => ({ name: k, value: statuses[k] })),
    department: Object.keys(departments).map((k) => ({ name: k, appointments: departments[k] })),
  };

  appointmentCache.set(appointments, result);
  return result;
}

export function getPatientCharts(patients) {
  if (patientCache.has(patients)) return patientCache.get(patients);

  const cities = {};
  patients.forEach((p) => {
    cities[p.city] = (cities[p.city] || 0) + 1;
  });

  const result = { city: Object.keys(cities).map((k) => ({ name: k, patients: cities[k] })) };
  patientCache.set(patients, result);
  return result;
}
