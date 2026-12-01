import { cities, departments } from './columns';

const pad = (n) => String(n).padStart(2, '0');

const firstNames = [
  ['Ahmed', 'Male'], ['Fatima', 'Female'], ['Zara', 'Female'], ['Bilal', 'Male'], ['Hira', 'Female'],
  ['Danish', 'Male'], ['Sana', 'Female'], ['Rehan', 'Male'], ['Mehwish', 'Female'], ['Junaid', 'Male'],
];
const lastNames = ['Ali', 'Sheikh', 'Qureshi', 'Abbasi', 'Yousaf', 'Chaudhry'];
const doctorNames = [
  'Dr. Ayesha Khan', 'Dr. Hassan Raza', 'Dr. Maria Siddiqui', 'Dr. Omar Farooq', 'Dr. Sara Malik',
  'Dr. Kamran Butt', 'Dr. Nadia Hussain', 'Dr. Faisal Anwar', 'Dr. Hina Tariq', 'Dr. Adeel Shah',
];
const patientStatuses = ['Outpatient', 'Outpatient', 'Admitted', 'Discharged', 'Outpatient'];
const doctorStatuses = ['Available', 'Available', 'In Surgery', 'On Leave'];
const appointmentStatuses = ['Completed', 'Completed', 'Scheduled', 'Scheduled', 'Completed', 'Cancelled'];

export const patients = Array.from({ length: 30 }, (_, i) => ({
  id: `P-${1001 + i}`,
  name: `${firstNames[i % 10][0]} ${lastNames[i % 6]}`,
  age: 18 + ((i * 7) % 60),
  gender: firstNames[i % 10][1],
  city: cities[i % 5],
  status: patientStatuses[i % 5],
}));

export const doctors = doctorNames.map((name, i) => ({
  id: `DR-${101 + i}`,
  name,
  department: departments[i % 6],
  phone: `0321-${2345000 + i * 131}`,
  experience: 5 + ((i * 3) % 20),
  status: doctorStatuses[i % 4],
}));

export const appointments = Array.from({ length: 48 }, (_, i) => ({
  id: `A-${5001 + i}`,
  patient: patients[i % 30].name,
  doctor: doctors[i % 10].name,
  department: doctors[i % 10].department,
  date: `2026-${pad(7 + (i % 6))}-${pad(1 + ((i * 3) % 28))}`,
  fee: 1000 + ((i * 250) % 3500),
  status: appointmentStatuses[i % 6],
}));
