/**
 * Sample school data. Every name, number and address here is invented.
 * This is the only source of stub data; replace it when the database arrives.
 */
export type Student = {
  id: string
  classId: string
  roll: number
  name: string
  guardian: string
  phone: string
  dob: string
  address: string
  admissionNo: string
  notes: string
}

export type Classroom = {
  id: string
  name: string
  teacher: string
  cloth: 'green' | 'navy' | 'maroon' | 'mustard'
}

export type Mark = 'P' | 'A' | 'L'

export const classrooms: Classroom[] = [
  { id: 'class-1', name: 'Class 1', teacher: 'Rukhsana Mirza', cloth: 'navy' },
  { id: 'class-2', name: 'Class 2', teacher: 'Sadia Qureshi', cloth: 'green' },
  {
    id: 'class-3',
    name: 'Class 3',
    teacher: 'Imran Siddiqui',
    cloth: 'maroon',
  },
  {
    id: 'class-4',
    name: 'Class 4',
    teacher: 'Naheed Akhtar',
    cloth: 'mustard',
  },
  { id: 'class-5', name: 'Class 5', teacher: 'Tariq Anwar', cloth: 'green' },
  { id: 'class-6', name: 'Class 6', teacher: 'Farhat Jamal', cloth: 'navy' },
  { id: 'class-7', name: 'Class 7', teacher: 'Kamran Rizvi', cloth: 'maroon' },
  { id: 'class-8', name: 'Class 8', teacher: 'Shabana Khalid', cloth: 'green' },
]

export const defaultClassId = 'class-2'

const firstNames = [
  'Zoya',
  'Hamza',
  'Areeba',
  'Rayyan',
  'Mahnoor',
  'Bilal',
  'Inaya',
  'Yusuf',
  'Hania',
  'Saad',
  'Aiza',
  'Danish',
  'Laiba',
  'Umair',
  'Rida',
  'Arham',
  'Mishal',
  'Faizan',
  'Anaya',
  'Huzaifa',
  'Sana',
  'Rehan',
  'Eshal',
  'Talha',
  'Kinza',
  'Ayaan',
  'Nimra',
  'Zain',
  'Hoorain',
  'Shayan',
  'Maryam',
  'Ibrahim',
  'Aleena',
  'Taha',
  'Iqra',
  'Junaid',
  'Zunaira',
  'Moiz',
  'Fatima',
  'Arsalan',
]
const guardianNames = [
  'Asif',
  'Naeem',
  'Shahid',
  'Javed',
  'Salman',
  'Waseem',
  'Arif',
  'Nadeem',
  'Iqbal',
  'Rashid',
  'Zahid',
  'Khalid',
  'Aslam',
]
const familyNames = [
  'Rahman',
  'Ansari',
  'Sheikh',
  'Khan',
  'Malik',
  'Hashmi',
  'Farooqi',
  'Pathan',
  'Saeed',
  'Baig',
  'Usmani',
]
const areas = [
  'Masjid Road',
  'Station Road',
  'Gulshan Colony',
  'Purana Bazaar',
  'Noor Nagar',
  'Canal View',
  'Model Colony',
]
const sampleNotes = [
  'Moongphali se allergy hai.',
  'Chashma lagta hai, aage ki seat dein.',
  'School van se aana jana.',
]
const classSizes = [9, 11, 10, 12, 9, 10, 8, 9]

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

export const initialStudents: Student[] = classrooms.flatMap(
  (classroom, classIndex) =>
    Array.from({ length: classSizes[classIndex] }, (_, index) => {
      const serial = classIndex * 13 + index
      const family = familyNames[(serial * 5 + classIndex) % familyNames.length]
      return {
        id: `s-${classIndex + 1}-${index + 1}`,
        classId: classroom.id,
        roll: index + 1,
        name: `${firstNames[(serial + 27) % firstNames.length]} ${family}`,
        guardian: `${guardianNames[(serial * 3) % guardianNames.length]} ${family}`,
        phone: `00000 ${pad(10000 + serial * 37, 5)}`,
        dob: `${2020 - classIndex}-${pad(((serial * 7) % 12) + 1)}-${pad(((serial * 11) % 27) + 1)}`,
        address: `House ${((serial * 17) % 140) + 3}, ${areas[serial % areas.length]}`,
        admissionNo: `AES-${pad(1040 + serial, 4)}`,
        notes: serial % 4 === 1 ? sampleNotes[serial % sampleNotes.length] : '',
      }
    }),
)

/** Stable sample attendance for past days, so the register isn't empty. */
export function sampleMark(studentId: string, date: string): Mark {
  let hash = 7
  for (const char of studentId + date) {
    hash = (hash * 31 + char.charCodeAt(0)) % 100003
  }
  if (hash % 13 === 0) return 'A'
  if (hash % 17 === 0) return 'L'
  return 'P'
}
