export const TIME_SLOTS: string[] = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:30 PM',
  '05:00 PM',
];

export const BLOOD_TYPES: string[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const CHILDREN_OPTIONS: string[] = ['0', '1', '2', '3', '4 or more'];

/**
 * Since the existing PHP backend does not expose a dedicated GET doctors endpoint,
 * these correspond directly to the Doctor records in the shared `users` table
 * (defaulting to Dr. Madhumitha, ID 7, matching FixAppointment.swift).
 */
export interface KnownDoctor {
  id: number;
  name: string;
  specialty: string;
}

export const KNOWN_DOCTORS: KnownDoctor[] = [
  { id: 7, name: 'Dr. Madhumitha', specialty: 'Gynecologist (PCOS Specialist)' },
  { id: 15, name: 'Dr. Charu', specialty: 'Women’s Health Physician' },
  { id: 16, name: 'Dr. Deva', specialty: 'Endocrinology & PCOS Care' },
];

export const PCOS_QUESTIONS: string[] = [
  'Do you experience irregular menstrual cycles?',
  'Have you noticed excessive hair growth?',
  'Do you often experience acne or oily skin?',
  'Do you have difficulty losing weight?',
  'Do you experience hair thinning or hair fall?',
  'Do you frequently feel tired or fatigued?',
  'Do you notice mood swings or irritability?',
  'Do you experience cravings for sugary foods?',
  'Do you have difficulty sleeping?',
  'Do you experience abdominal bloating?',
];

export const QUICK_MEAL_PROMPTS: string[] = [
  'What should I eat for breakfast?',
  'Suggest a balanced lunch for steady energy',
  'Light dinner ideas for today',
  'Healthy low-sugar snack options',
  'Vegetarian high-protein meal ideas',
];
