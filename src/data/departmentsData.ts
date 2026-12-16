export type DepartmentCategory = 'All' | 'Clinical Care' | 'Diagnostics' | 'Support Services';

export interface HospitalDepartment {
  id: string;
  code: string;
  name: string;
  category: Exclude<DepartmentCategory, 'All'>;
  leadRole: string;
  operatingHours: string;
  summary: string;
}

export const HOSPITAL_DEPARTMENTS: HospitalDepartment[] = [
  {
    id: 'dept-cardiology',
    code: 'CARD-01',
    name: 'Cardiology & Vascular Care',
    category: 'Clinical Care',
    leadRole: 'Doctor & Inpatient Care',
    operatingHours: '24/7 Clinical Coverage',
    summary:
      'Outpatient consultations, cardiac diagnostics coordination, longitudinal EMR charting, and structured post-procedure follow-up plans.',
  },
  {
    id: 'dept-general-med',
    code: 'GMED-02',
    name: 'Internal & General Medicine',
    category: 'Clinical Care',
    leadRole: 'Primary Care Physicians',
    operatingHours: 'Mon–Sat · 07:00 – 20:00',
    summary:
      'Primary physician appointments, preventive screening visits, chronic disease tracking, and coordinated specialist referrals.',
  },
  {
    id: 'dept-pediatrics',
    code: 'PEDS-03',
    name: 'Pediatrics & Family Health',
    category: 'Clinical Care',
    leadRole: 'Pediatric Specialists',
    operatingHours: 'Daily · 08:00 – 20:00',
    summary:
      'Pediatric checkups, immunization histories, family medical records, and dedicated outpatient scheduling.',
  },
  {
    id: 'dept-pathology',
    code: 'LAB-04',
    name: 'Clinical Pathology & Diagnostics',
    category: 'Diagnostics',
    leadRole: 'Laboratory Staff',
    operatingHours: '24/7 Specimen Processing',
    summary:
      'End-to-end lab test requisitions from physicians, specimen status updates, verified result uploads, and patient report access.',
  },
  {
    id: 'dept-radiology',
    code: 'RAD-05',
    name: 'Diagnostic Imaging & Radiology',
    category: 'Diagnostics',
    leadRole: 'Imaging & Lab Specialists',
    operatingHours: 'Daily · 06:00 – 22:00',
    summary:
      'Structured imaging requests linked directly to patient encounters, clinician review notes, and archival report lookup.',
  },
  {
    id: 'dept-pharmacy',
    code: 'PHAR-06',
    name: 'Central Hospital Pharmacy',
    category: 'Support Services',
    leadRole: 'Licensed Pharmacists',
    operatingHours: '24/7 Dispensing',
    summary:
      'Electronic prescription fulfillment, batch expiry tracking, stock level alerts, and auditable dispensing logs.',
  },
  {
    id: 'dept-billing',
    code: 'FIN-07',
    name: 'Patient Accounts & Billing',
    category: 'Support Services',
    leadRole: 'Hospital Administrators',
    operatingHours: 'Mon–Fri · 08:00 – 18:00',
    summary:
      'Itemized consultation, lab, and pharmacy invoices, payment history transparency, and financial reporting.',
  },
];

export function filterDepartments(
  departments: HospitalDepartment[],
  category: DepartmentCategory,
  searchQuery: string
): HospitalDepartment[] {
  const normalized = searchQuery.trim().toLowerCase();
  return departments.filter((dept) => {
    const matchesCategory = category === 'All' || dept.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    return (
      dept.name.toLowerCase().includes(normalized) ||
      dept.code.toLowerCase().includes(normalized) ||
      dept.summary.toLowerCase().includes(normalized) ||
      dept.leadRole.toLowerCase().includes(normalized)
    );
  });
}
