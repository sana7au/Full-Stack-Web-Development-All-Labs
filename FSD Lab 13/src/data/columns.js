export const cities = ['Islamabad', 'Rawalpindi', 'Lahore', 'Peshawar', 'Karachi'];

export const departments = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Dermatology', 'General Medicine',
];

export const columns = {
  patients: ['id', 'name', 'age', 'gender', 'city', 'status'],
  doctors: ['id', 'name', 'department', 'phone', 'experience', 'status'],
  appointments: ['id', 'patient', 'doctor', 'department', 'date', 'fee', 'status'],
};

export const labels = {
  id: 'ID',
  name: 'Name',
  age: 'Age',
  gender: 'Gender',
  city: 'City',
  status: 'Status',
  department: 'Department',
  phone: 'Phone',
  experience: 'Experience (years)',
  patient: 'Patient',
  doctor: 'Doctor',
  date: 'Date',
  fee: 'Fee (PKR)',
};

export const statusOptions = {
  patients: ['Outpatient', 'Admitted', 'Discharged'],
  doctors: ['Available', 'In Surgery', 'On Leave'],
  appointments: ['Scheduled', 'Completed', 'Cancelled'],
};

export const titles = { patients: 'Patients', doctors: 'Doctors', appointments: 'Appointments' };
export const singular = { patients: 'Patient', doctors: 'Doctor', appointments: 'Appointment' };

// Add-record form settings. "from" fills a dropdown from another list.
export const formFields = {
  patients: [
    { name: 'name', label: 'Name' },
    { name: 'age', label: 'Age', type: 'number' },
    { name: 'gender', label: 'Gender', options: ['Male', 'Female'] },
    { name: 'city', label: 'City', options: cities },
  ],
  doctors: [
    { name: 'name', label: 'Name' },
    { name: 'department', label: 'Department', options: departments },
    { name: 'phone', label: 'Phone' },
    { name: 'experience', label: 'Experience (years)', type: 'number' },
  ],
  appointments: [
    { name: 'patient', label: 'Patient', from: 'patients' },
    { name: 'doctor', label: 'Doctor', from: 'doctors' },
    { name: 'date', label: 'Date', type: 'date' },
    { name: 'fee', label: 'Fee (PKR)', type: 'number' },
  ],
};

export const idPrefix = { patients: 'P-', doctors: 'DR-', appointments: 'A-' };
export const idStart = { patients: 1000, doctors: 100, appointments: 5000 };
export const defaultStatus = { patients: 'Outpatient', doctors: 'Available', appointments: 'Scheduled' };
