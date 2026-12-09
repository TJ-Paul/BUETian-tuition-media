/*
 * Demo data — EVERYTHING here is fictional.
 * Names, institutions, IDs and messages are made up for the prototype.
 * Area names are generic Dhaka neighbourhoods used only as filter values.
 */
window.DEMO = (() => {
  const H = 3600 * 1000;
  const now = Date.now();
  const ago = (hours) => now - hours * H;

  const LEVELS = {
    primary: 'Primary (Class 1–5)',
    junior: 'Class 6–8',
    ssc: 'SSC (Class 9–10)',
    hsc: 'HSC (Class 11–12)',
    olevel: 'O Level',
    alevel: 'A Level',
    admission: 'Admission prep',
  };

  const MEDIUMS = ['Bangla medium', 'English version', 'English medium'];

  const AREAS = [
    'Azimpur', 'Badda', 'Banani', 'Bashundhara', 'Dhanmondi', 'Gopibagh',
    'Gulshan', 'Lalbagh', 'Mirpur', 'Mohammadpur', 'Motijheel', 'Palashi',
    'Rampura', 'Shantinagar', 'Uttara', 'Wari',
  ];

  const SUBJECTS = [
    'Physics', 'Chemistry', 'Higher Math', 'General Math', 'Biology', 'ICT',
    'English', 'Bangla', 'Science (all)', 'Mathematics', 'Further Math', 'Accounting',
  ];

  const DEPTS = ['CSE', 'EEE', 'ME', 'CE', 'ChE', 'IPE', 'MME', 'NAME', 'URP', 'Arch', 'BME', 'WRE'];

  const guardians = {
    g1: { id: 'g1', name: 'Mrs. Lubna Haque', short: 'L. Haque' },
    g2: { id: 'g2', name: 'Mr. Kamal Uddin', short: 'K. Uddin' },
    g3: { id: 'g3', name: 'Mrs. Shirin Sultana', short: 'S. Sultana' },
    g4: { id: 'g4', name: 'Mr. Tanvir Mahmud', short: 'T. Mahmud' },
    g5: { id: 'g5', name: 'Mrs. Rokeya Begum', short: 'R. Begum' },
    g6: { id: 'g6', name: 'Mr. Imran Chowdhury', short: 'I. Chowdhury' },
  };

  const tutors = {
    t0: { id: 't0', name: 'Rafid Ahmed', short: 'Rafid A.', dept: 'CSE', batch: '21', rating: 4.9, done: 6, strengths: ['Physics', 'Higher Math', 'ICT'], bio: 'Patient with board-exam prep. Focus on problem-solving over memorising.' },
    t1: { id: 't1', name: 'Nabila Sarwar', short: 'Nabila S.', dept: 'EEE', batch: '22', rating: 4.8, done: 4, strengths: ['Physics', 'Mathematics'], bio: 'Explains concepts with diagrams. Weekly progress notes for guardians.' },
    t2: { id: 't2', name: 'Tahmid Rahman', short: 'Tahmid R.', dept: 'ME', batch: '20', rating: 4.7, done: 9, strengths: ['Higher Math', 'Chemistry'], bio: 'Five years of HSC tutoring. Structured chapter-wise plans.' },
    t3: { id: 't3', name: 'Sumaiya Islam', short: 'Sumaiya I.', dept: 'ChE', batch: '21', rating: 5.0, done: 3, strengths: ['Chemistry', 'Biology'], bio: 'Makes organic chemistry less scary. Regular mock tests.' },
    t4: { id: 't4', name: 'Ayon Saha', short: 'Ayon S.', dept: 'CE', batch: '22', rating: 4.6, done: 2, strengths: ['General Math', 'Science (all)'], bio: 'Friendly approach for younger students. Homework-first routine.' },
    t5: { id: 't5', name: 'Mehnaz Karim', short: 'Mehnaz K.', dept: 'Arch', batch: '21', rating: 4.9, done: 5, strengths: ['English', 'Mathematics'], bio: 'Cambridge curriculum experience. Clear written feedback.' },
    t6: { id: 't6', name: 'Shafin Hossain', short: 'Shafin H.', dept: 'IPE', batch: '20', rating: 4.8, done: 7, strengths: ['Further Math', 'Physics'], bio: 'A Level specialist. Past-paper drills every week.' },
  };

  const posts = [
    {
      id: 'p1', title: 'HSC 1st year — Physics, Chemistry, Higher Math', level: 'hsc', klass: 'HSC 1st year',
      medium: 'Bangla medium', subjects: ['Physics', 'Chemistry', 'Higher Math'], institution: 'Crescent Model College',
      area: 'Dhanmondi', location: 'Road 9/A, near the lake side', days: 4, time: 'After 5:00 PM',
      salary: { min: 8000, max: 10000, negotiable: false }, tutorGender: 'Any', studentGender: 'Female',
      status: 'open', postedBy: { kind: 'guardian', id: 'g1' }, postedAt: ago(5), start: 'Next week',
      notes: 'Student is strong in Math but needs help with Physics numericals. Prefer someone who can continue till HSC.',
    },
    {
      id: 'p2', title: 'Class 9 — Science group, all subjects', level: 'ssc', klass: 'Class 9',
      medium: 'English version', subjects: ['Physics', 'Chemistry', 'General Math', 'Higher Math'], institution: 'Northbrook High School',
      area: 'Mohammadpur', location: 'Close to the main bus stand', days: 3, time: 'Evening, flexible',
      salary: { min: 6000, max: 7000, negotiable: false }, tutorGender: 'Male', studentGender: 'Male',
      status: 'open', postedBy: { kind: 'guardian', id: 'g2' }, postedAt: ago(9), start: 'ASAP',
      notes: 'Weekly tests preferred. Student has board-standard textbook set at home.',
    },
    {
      id: 'p3', title: 'HSC candidate — Physics & Higher Math', level: 'hsc', klass: 'HSC 2nd year',
      medium: 'Bangla medium', subjects: ['Physics', 'Higher Math'], institution: 'Riverside College',
      area: 'Gopibagh', location: '5 minutes from the main road', days: 4, time: 'Morning or evening',
      salary: { negotiable: true }, tutorGender: 'Any', studentGender: 'Male',
      status: 'temp', postedBy: { kind: 'relay', id: 't2' }, postedAt: ago(14), start: 'ASAP',
      notes: 'Shared by a fellow BUETian who could not take it. Temporarily booked — the guardian is still open to applications in case it falls through.',
    },
    {
      id: 'p4', title: 'Class 5 — General Math & English', level: 'primary', klass: 'Class 5',
      medium: 'Bangla medium', subjects: ['General Math', 'English'], institution: 'Meadow Hill School',
      area: 'Azimpur', location: 'Near the community field', days: 3, time: '4:00 – 5:30 PM',
      salary: { min: 4000, max: 5000, negotiable: false }, tutorGender: 'Female', studentGender: 'Female',
      status: 'open', postedBy: { kind: 'guardian', id: 'g1' }, postedAt: ago(26), start: '1st of next month',
      notes: 'Younger sibling of our HSC student. Gentle, patient tutor preferred.',
    },
    {
      id: 'p5', title: 'A Level — Further Math & Physics', level: 'alevel', klass: 'A Level (AS)',
      medium: 'English medium', subjects: ['Further Math', 'Physics'], institution: 'Lakeview International',
      area: 'Gulshan', location: 'Gulshan 2, near the circle', days: 2, time: 'Weekends',
      salary: { min: 15000, max: 18000, negotiable: false }, tutorGender: 'Any', studentGender: 'Male',
      status: 'open', postedBy: { kind: 'guardian', id: 'g3' }, postedAt: ago(30), start: 'ASAP',
      notes: 'Edexcel syllabus. Past-paper practice is a must.',
    },
    {
      id: 'p6', title: 'Engineering admission — Math & Physics', level: 'admission', klass: 'Post-HSC',
      medium: 'Bangla medium', subjects: ['Mathematics', 'Physics'], institution: '—',
      area: 'Palashi', location: 'Walking distance from campus', days: 5, time: 'Flexible',
      salary: { min: 12000, max: 14000, negotiable: false }, tutorGender: 'Any', studentGender: 'Male',
      status: 'open', postedBy: { kind: 'relay', id: 't3' }, postedAt: ago(3), start: 'Immediately',
      notes: 'Admission-focused, 3 months. Shared by a BUETian from her own network.',
    },
    {
      id: 'p7', title: 'Class 7 — Math & Science', level: 'junior', klass: 'Class 7',
      medium: 'English version', subjects: ['Mathematics', 'Science (all)'], institution: 'Greenfield School',
      area: 'Mirpur', location: 'Mirpur 10, near the roundabout', days: 3, time: 'After 6:00 PM',
      salary: { min: 5000, max: 6000, negotiable: false }, tutorGender: 'Any', studentGender: 'Male',
      status: 'open', postedBy: { kind: 'guardian', id: 'g4' }, postedAt: ago(40), start: 'Next week',
      notes: '',
    },
    {
      id: 'p8', title: 'O Level — Chemistry & Biology', level: 'olevel', klass: 'O Level',
      medium: 'English medium', subjects: ['Chemistry', 'Biology'], institution: 'Sunridge Grammar',
      area: 'Banani', location: 'Road 11, Block E', days: 2, time: 'Fri & Sat afternoon',
      salary: { min: 12000, max: 12000, negotiable: false }, tutorGender: 'Female', studentGender: 'Female',
      status: 'open', postedBy: { kind: 'guardian', id: 'g5' }, postedAt: ago(52), start: 'ASAP',
      notes: 'Cambridge syllabus. Exam in May.',
    },
    {
      id: 'p9', title: 'HSC 2nd year — ICT & Higher Math', level: 'hsc', klass: 'HSC 2nd year',
      medium: 'Bangla medium', subjects: ['ICT', 'Higher Math'], institution: 'Sunrise Residential College',
      area: 'Shantinagar', location: 'Near the market', days: 3, time: 'Evening',
      salary: { min: 9000, max: 9000, negotiable: false }, tutorGender: 'Any', studentGender: 'Male',
      status: 'booked', postedBy: { kind: 'guardian', id: 'g6' }, postedAt: ago(96), start: 'Started',
      notes: '',
    },
    {
      id: 'p10', title: 'SSC candidate — Math, Physics, Chemistry', level: 'ssc', klass: 'Class 10',
      medium: 'Bangla medium', subjects: ['General Math', 'Higher Math', 'Physics', 'Chemistry'], institution: 'Wari Model High School',
      area: 'Wari', location: 'Off the main avenue', days: 5, time: 'After Asr',
      salary: { min: 7000, max: 9000, negotiable: false }, tutorGender: 'Male', studentGender: 'Male',
      status: 'open', postedBy: { kind: 'guardian', id: 'g2' }, postedAt: ago(18), start: 'ASAP',
      notes: 'Exam in 4 months. Needs intensive revision.',
    },
    {
      id: 'p11', title: 'Class 8 — English & Math', level: 'junior', klass: 'Class 8',
      medium: 'English version', subjects: ['English', 'Mathematics'], institution: 'Brightpath School',
      area: 'Uttara', location: 'Sector 7', days: 3, time: '5:00 – 6:30 PM',
      salary: { min: 6000, max: 6500, negotiable: false }, tutorGender: 'Any', studentGender: 'Female',
      status: 'booked', postedBy: { kind: 'guardian', id: 'g3' }, postedAt: ago(120), start: 'Started',
      notes: '',
    },
    {
      id: 'p12', title: 'HSC 1st year — Chemistry & Biology', level: 'hsc', klass: 'HSC 1st year',
      medium: 'English version', subjects: ['Chemistry', 'Biology'], institution: 'Crescent Model College',
      area: 'Lalbagh', location: 'Near the old fort gate', days: 3, time: 'Morning',
      salary: { negotiable: true }, tutorGender: 'Female', studentGender: 'Female',
      status: 'open', postedBy: { kind: 'relay', id: 't1' }, postedAt: ago(7), start: 'Next week',
      notes: 'Shared by a BUETian whose schedule is full this term.',
    },
    {
      id: 'p13', title: 'Class 3 — All subjects', level: 'primary', klass: 'Class 3',
      medium: 'English medium', subjects: ['English', 'Mathematics', 'Science (all)'], institution: 'Little Oaks School',
      area: 'Bashundhara', location: 'Block D', days: 4, time: '3:30 – 5:00 PM',
      salary: { min: 7000, max: 8000, negotiable: false }, tutorGender: 'Female', studentGender: 'Male',
      status: 'open', postedBy: { kind: 'guardian', id: 'g5' }, postedAt: ago(60), start: 'ASAP',
      notes: '',
    },
    {
      id: 'p14', title: 'HSC 2nd year — Physics only', level: 'hsc', klass: 'HSC 2nd year',
      medium: 'Bangla medium', subjects: ['Physics'], institution: 'Riverside College',
      area: 'Rampura', location: 'Near the bridge', days: 3, time: 'After 7:00 PM',
      salary: { min: 6000, max: 7000, negotiable: false }, tutorGender: 'Any', studentGender: 'Male',
      status: 'open', postedBy: { kind: 'guardian', id: 'g4' }, postedAt: ago(1), start: 'ASAP',
      notes: 'Second paper focus.',
    },
  ];

  // Applications: tutorId t0 is "you" when signed in as the demo tutor.
  const applications = [
    { id: 'a1', postId: 'p2', tutorId: 't0', status: 'shortlisted', message: 'I can take weekly tests and share progress notes every Friday.', salary: 7000, at: ago(8) },
    { id: 'a2', postId: 'p5', tutorId: 't0', status: 'applied', message: 'Comfortable with Edexcel Further Pure and Mechanics.', salary: 16000, at: ago(20) },
    { id: 'a3', postId: 'p9', tutorId: 't0', status: 'confirmed', message: 'ICT programming chapters are my strong area.', salary: 9000, at: ago(90) },
    { id: 'a4', postId: 'p11', tutorId: 't0', status: 'declined', message: 'Available Sun–Tue–Thu evenings.', salary: 6000, at: ago(118) },
    // Applicants on the demo guardian's posts (g1 owns p1 and p4)
    { id: 'a5', postId: 'p1', tutorId: 't1', status: 'applied', message: 'Physics numericals are my favourite to teach. Can continue till HSC finals.', salary: 9000, at: ago(4) },
    { id: 'a6', postId: 'p1', tutorId: 't2', status: 'shortlisted', message: 'I have tutored three HSC students in this exact syllabus.', salary: 10000, at: ago(3) },
    { id: 'a7', postId: 'p1', tutorId: 't3', status: 'applied', message: 'Happy to cover Chemistry too. Weekly mock tests included.', salary: 9500, at: ago(2) },
    { id: 'a8', postId: 'p4', tutorId: 't5', status: 'applied', message: 'I enjoy teaching younger students — story-based English practice.', salary: 5000, at: ago(20) },
    { id: 'a9', postId: 'p4', tutorId: 't4', status: 'applied', message: 'Can start on the 1st. Homework-first routine.', salary: 4500, at: ago(12) },
  ];

  const threads = [
    {
      id: 'th1', postId: 'p2', tutorId: 't0', guardianId: 'g2',
      messages: [
        { by: 'g', text: 'Assalamu alaikum. We liked your application. Can you do Sunday, Tuesday and Thursday?', ts: ago(7) },
        { by: 't', text: 'Walaikum assalam. Yes, those days work. Would 6:30 PM be okay?', ts: ago(6.5) },
        { by: 'g', text: 'That works. Could you come for a short trial class this week?', ts: ago(6) },
      ],
    },
    {
      id: 'th2', postId: 'p9', tutorId: 't0', guardianId: 'g6',
      messages: [
        { by: 'g', text: 'Confirmed from our side. Looking forward to the first class.', ts: ago(80) },
        { by: 't', text: 'Thank you! I will bring the chapter plan on day one.', ts: ago(79) },
      ],
    },
    {
      id: 'th3', postId: 'p1', tutorId: 't2', guardianId: 'g1',
      messages: [
        { by: 't', text: 'Thank you for shortlisting me. Happy to answer any questions.', ts: ago(2.5) },
        { by: 'g', text: 'Could you share how you plan the first month?', ts: ago(2) },
      ],
    },
  ];

  const notifications = {
    tutor: [
      { id: 'n1', icon: 'badge-check', text: 'You were shortlisted for "Class 9 — Science group".', ts: ago(7), read: false },
      { id: 'n2', icon: 'message-square', text: 'New message from K. Uddin.', ts: ago(6), read: false },
      { id: 'n3', icon: 'bell-ring', text: '3 new tuitions match your saved filters (HSC · Physics).', ts: ago(12), read: true },
    ],
    guardian: [
      { id: 'n4', icon: 'user-plus', text: 'Sumaiya I. (ChE ’21) applied to your HSC post.', ts: ago(2), read: false },
      { id: 'n5', icon: 'message-square', text: 'New message from Tahmid R.', ts: ago(2), read: false },
    ],
  };

  return { LEVELS, MEDIUMS, AREAS, SUBJECTS, DEPTS, guardians, tutors, posts, applications, threads, notifications };
})();
