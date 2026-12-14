/*
 * Demo data — EVERYTHING here is fictional.
 * Names, institutions, IDs and messages are made up for the prototype.
 * Area names are generic Dhaka neighbourhoods used only as filter values.
 */
window.DEMO = (() => {
  const H = 3600 * 1000;
  const now = Date.now();
  const ago = (hours) => now - hours * H;
  // Dates in the demo are relative to today, so it never looks out of date.
  const thisYear = new Date(now).getFullYear();
  const yy = (n) => '’' + String((thisYear + n) % 100).padStart(2, '0');           // exam batches, e.g. ’27
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const span = (endedMonthsAgo, months) => {                                        // e.g. "Feb – Nov 2025"
    const end = new Date(now); end.setDate(1); end.setMonth(end.getMonth() - endedMonthsAgo);
    const start = new Date(end); start.setMonth(start.getMonth() - (months - 1));
    return `${MON[start.getMonth()]}${start.getFullYear() !== end.getFullYear() ? ' ' + start.getFullYear() : ''} – ${MON[end.getMonth()]} ${end.getFullYear()}`;
  };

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
    g7: { id: 'g7', name: 'Mrs. Nadia Ferdous', short: 'N. Ferdous' },
    g8: { id: 'g8', name: 'Guardian (via relay)', short: 'Guardian' },
  };

  const tutors = {
    t0: { id: 't0', name: 'Rafid Ahmed', short: 'Rafid A.', dept: 'CSE', batch: '21', rating: 4.9, done: 6, strengths: ['Physics', 'Higher Math', 'ICT'], bio: 'Patient with board-exam prep. Focus on problem-solving over memorising.' },
    t1: { id: 't1', name: 'Nabila Sarwar', short: 'Nabila S.', dept: 'EEE', batch: '22', rating: 4.8, done: 4, strengths: ['Physics', 'Mathematics'], bio: 'Explains concepts with diagrams. Weekly progress notes for guardians.' },
    t2: { id: 't2', name: 'Tahmid Rahman', short: 'Tahmid R.', dept: 'ME', batch: '20', rating: 4.7, done: 9, strengths: ['Higher Math', 'Chemistry'], bio: 'Five years of HSC tutoring. Structured chapter-wise plans.' },
    t3: { id: 't3', name: 'Sumaiya Islam', short: 'Sumaiya I.', dept: 'ChE', batch: '21', rating: 5.0, done: 3, strengths: ['Chemistry', 'Biology'], bio: 'Makes organic chemistry less scary. Regular mock tests.' },
    t4: { id: 't4', name: 'Ayon Saha', short: 'Ayon S.', dept: 'CE', batch: '22', rating: 4.6, done: 2, strengths: ['General Math', 'Science (all)'], bio: 'Friendly approach for younger students. Homework-first routine.' },
    t5: { id: 't5', name: 'Mehnaz Karim', short: 'Mehnaz K.', dept: 'Arch', batch: '21', rating: 4.9, done: 5, strengths: ['English', 'Mathematics'], bio: 'Cambridge curriculum experience. Clear written feedback.' },
    t6: { id: 't6', name: 'Shafin Hossain', short: 'Shafin H.', dept: 'IPE', batch: '20', rating: 4.8, done: 7, strengths: ['Further Math', 'Physics'], bio: 'A Level specialist. Past-paper drills every week.' },
    t7: { id: 't7', name: 'Farhan Kabir', short: 'Farhan K.', dept: 'EEE', batch: '21', rating: 4.9, done: 8, strengths: ['Physics', 'Higher Math'], bio: 'Board-topper style notes and weekly mock exams. I teach the why before the formula.' },
    t8: { id: 't8', name: 'Raisa Tabassum', short: 'Raisa T.', dept: 'CSE', batch: '22', rating: 4.8, done: 3, strengths: ['ICT', 'Mathematics', 'English'], bio: 'Calm, structured lessons for O Level and English-version students. Progress report every month.' },
    t9: { id: 't9', name: 'Nafis Iqbal', short: 'Nafis I.', dept: 'ME', batch: '21', rating: 4.7, done: 5, strengths: ['General Math', 'Physics', 'Chemistry'], bio: 'SSC science specialist. Short daily practice sets so nothing piles up before exams.' },
    t10: { id: 't10', name: 'Tasnia Mim', short: 'Tasnia M.', dept: 'URP', batch: '22', rating: 5.0, done: 4, strengths: ['Bangla', 'English', 'Science (all)'], bio: 'Patient with younger children. Reading habits, handwriting and homework routines.' },
    t11: { id: 't11', name: 'Sakib Hasan', short: 'Sakib H.', dept: 'CE', batch: '20', rating: 4.9, done: 11, strengths: ['Mathematics', 'Physics'], bio: 'Engineering admission coach for three seasons. Timed question banks and doubt sessions.' },
  };

  // Public tutor listings ("find a tutor"). days: 0 = Sat … 6 = Fri
  const listings = {
    t0: { headline: 'CSE ’21 · HSC Physics, Higher Math & ICT', gender: 'Male', levels: ['ssc', 'hsc', 'admission'], mediums: ['Bangla medium', 'English version'], rate: [7000, 10000], days: [1, 3, 5], time: 'Evenings', mode: ['Home', 'Online'], reviews: 12, response: 'within 1 hour', joined: 'Mar 2024', highlights: ['Six tuitions completed, four were HSC', 'Students averaged A in Physics last session', 'Shares weekly progress notes'] },
    t1: { headline: 'Physics with diagrams, from Class 9 to HSC', gender: 'Female', levels: ['ssc', 'hsc'], mediums: ['Bangla medium', 'English version'], rate: [7000, 9000], days: [0, 2, 4], time: 'After 5 PM', mode: ['Home'], reviews: 6, response: 'within 2 hours', joined: 'Jul 2025', highlights: ['Weekly progress notes for guardians', 'Visual, diagram-first explanations'], areas: ['Azimpur', 'Lalbagh', 'Dhanmondi', 'Palashi'], available: true },
    t2: { headline: 'Five years of HSC Higher Math and Chemistry', gender: 'Male', levels: ['hsc', 'admission'], mediums: ['Bangla medium'], rate: [9000, 12000], days: [1, 3, 5], time: 'Evenings', mode: ['Home'], reviews: 15, response: 'within 3 hours', joined: 'Jan 2024', highlights: ['Nine tuitions completed', 'Chapter-by-chapter plans shared up front'], areas: ['Dhanmondi', 'Mohammadpur', 'Azimpur'], available: false },
    t3: { headline: 'Organic chemistry made calm — SSC to HSC', gender: 'Female', levels: ['ssc', 'hsc'], mediums: ['Bangla medium', 'English version'], rate: [8000, 10000], days: [0, 1, 3], time: 'Afternoons', mode: ['Home', 'Online'], reviews: 5, response: 'within 1 hour', joined: 'Feb 2025', highlights: ['Regular mock tests', 'Biology diagrams practice'], areas: ['Lalbagh', 'Azimpur', 'Palashi', 'Wari'], available: true },
    t4: { headline: 'Friendly tutor for Class 1–8, all subjects', gender: 'Male', levels: ['primary', 'junior'], mediums: ['Bangla medium'], rate: [4000, 6000], days: [0, 2, 4, 5], time: 'After 4 PM', mode: ['Home'], reviews: 3, response: 'within 4 hours', joined: 'Sep 2025', highlights: ['Homework-first routine', 'Reading practice every class'], areas: ['Mirpur', 'Mohammadpur'], available: true },
    t5: { headline: 'O Level English & Maths, Cambridge experience', gender: 'Female', levels: ['junior', 'olevel'], mediums: ['English medium', 'English version'], rate: [10000, 14000], days: [5, 6], time: 'Weekends', mode: ['Home', 'Online'], reviews: 9, response: 'within 2 hours', joined: 'Nov 2024', highlights: ['Past-paper based lessons', 'Clear written feedback after each class'], areas: ['Gulshan', 'Banani', 'Bashundhara'], available: true },
    t6: { headline: 'A Level Further Math & Physics specialist', gender: 'Male', levels: ['olevel', 'alevel'], mediums: ['English medium'], rate: [14000, 18000], days: [5, 6], time: 'Weekends', mode: ['Home', 'Online'], reviews: 11, response: 'within 1 hour', joined: 'Jun 2024', highlights: ['Edexcel and Cambridge past papers weekly', 'Seven tuitions completed'], areas: ['Gulshan', 'Banani', 'Uttara'], available: true },
    t7: { headline: 'HSC Physics & Higher Math — understand, then solve', gender: 'Male', levels: ['ssc', 'hsc', 'admission'], mediums: ['Bangla medium'], rate: [8000, 11000], days: [0, 2, 4], time: 'Evenings', mode: ['Home'], reviews: 14, response: 'within 1 hour', joined: 'Dec 2023', highlights: ['Eight tuitions completed', 'Weekly mock exams with marking'], areas: ['Shantinagar', 'Motijheel', 'Rampura', 'Wari'], available: true },
    t8: { headline: 'O Level ICT, Maths & English — structured and calm', gender: 'Female', levels: ['junior', 'olevel'], mediums: ['English medium', 'English version'], rate: [9000, 12000], days: [1, 3], time: 'After 6 PM', mode: ['Home', 'Online'], reviews: 4, response: 'within 2 hours', joined: 'Apr 2025', highlights: ['Monthly progress report', 'Coding basics for ICT'], areas: ['Uttara', 'Banani', 'Bashundhara'], available: true },
    t9: { headline: 'SSC science, little and often', gender: 'Male', levels: ['junior', 'ssc'], mediums: ['Bangla medium', 'English version'], rate: [6000, 8000], days: [0, 1, 2, 3], time: 'After Asr', mode: ['Home'], reviews: 7, response: 'within 3 hours', joined: 'Aug 2024', highlights: ['Daily practice sets', 'Exam-week revision plan'], areas: ['Badda', 'Rampura', 'Motijheel'], available: true },
    t10: { headline: 'Gentle tutor for Class 1–5, Bangla & English', gender: 'Female', levels: ['primary'], mediums: ['Bangla medium', 'English version'], rate: [4000, 5500], days: [0, 1, 2, 3, 4], time: '3–5 PM', mode: ['Home'], reviews: 6, response: 'within 1 hour', joined: 'May 2025', highlights: ['Reading and handwriting routines', 'Parents get a weekly note'], areas: ['Azimpur', 'Lalbagh', 'Dhanmondi'], available: true },
    t11: { headline: 'Engineering admission coach — three seasons', gender: 'Male', levels: ['hsc', 'admission'], mediums: ['Bangla medium'], rate: [12000, 15000], days: [0, 1, 2, 3, 4], time: 'Flexible', mode: ['Home', 'Online'], reviews: 18, response: 'within 1 hour', joined: 'Oct 2023', highlights: ['Eleven tuitions completed', 'Timed question banks', 'Weekly doubt sessions'], areas: ['Palashi', 'Azimpur', 'Lalbagh', 'Shantinagar'], available: false },
  };


  // Self-advertisement posters (all fictional). mode: Offline | Online | Both
  const ads = {
    t0: { tagline: 'Understand first. Then solve.', slots: 2, interested: 41, views: 312,
      plan: [{ level: 'ssc', subjects: ['Physics', 'Higher Math', 'ICT'], mode: 'Both' }, { level: 'hsc', subjects: ['Physics', 'Higher Math', 'ICT'], mode: 'Both' }, { level: 'admission', subjects: ['Physics', 'Mathematics'], mode: 'Offline' }],
      ranks: [['BUET', '512'], ['CKRUET', '388'], ['DU (Science)', '1,140']],
      academics: { ssc: 'GPA 5.00', school: 'Riverside Model School', hsc: 'GPA 5.00', college: 'Northbrook College', scholarship: 'General scholarship (HSC)' },
      experience: ['Six tuitions completed, four of them HSC', 'Ran weekly problem-solving sessions for juniors in college'],
      approach: ['Concepts first, then a wide range of problems', 'Weekly short test with written feedback', 'Doubts welcome on chat between classes'],
      payNote: 'Negotiable — depends on subjects, days and distance.', onlineMin: 2, prefer: `Most interested in HSC ${yy(0)} and ${yy(1)} candidates.` },
    t1: { tagline: 'Physics you can picture.', slots: 1, interested: 22, views: 180,
      plan: [{ level: 'ssc', subjects: ['Physics', 'Mathematics'], mode: 'Offline' }, { level: 'hsc', subjects: ['Physics'], mode: 'Both' }],
      ranks: [['BUET', '901'], ['DU (Science)', '730']],
      academics: { ssc: 'GPA 5.00', school: 'Lakeview Govt. School', hsc: 'GPA 5.00', college: 'Crescent Model College', scholarship: '' },
      experience: ['Four tuitions completed', 'Prepared diagram notes used by her batch'],
      approach: ['Every chapter starts with a diagram', 'Weekly progress note for guardians'],
      payNote: 'Negotiable by number of subjects.', onlineMin: 1, prefer: 'Class 9 to HSC.' },
    t2: { tagline: 'Five seasons of HSC math.', slots: 0, interested: 57, views: 420,
      plan: [{ level: 'hsc', subjects: ['Higher Math', 'Chemistry'], mode: 'Offline' }, { level: 'admission', subjects: ['Mathematics', 'Chemistry'], mode: 'Offline' }],
      ranks: [['BUET', '230'], ['MIST', '41']],
      academics: { ssc: 'GPA 5.00', school: 'Greenfield High School', hsc: 'GPA 5.00', college: 'Sunrise Residential College', scholarship: 'Talent pool scholarship (HSC)' },
      experience: ['Nine tuitions completed', 'Set practice questions for an admission coaching batch'],
      approach: ['Chapter-by-chapter plan shared on day one', 'Past board questions every week'],
      payNote: 'Fixed range, slightly lower for two siblings.', onlineMin: 0, prefer: 'HSC and admission only.' },
    t3: { tagline: 'Organic chemistry, minus the panic.', slots: 2, interested: 33, views: 210,
      plan: [{ level: 'ssc', subjects: ['Chemistry', 'Biology'], mode: 'Both' }, { level: 'hsc', subjects: ['Chemistry', 'Biology'], mode: 'Both' }],
      ranks: [['BUET', '760'], ['Medical', '2,310']],
      academics: { ssc: 'GPA 5.00', school: 'Meadow Hill School', hsc: 'GPA 5.00', college: 'Crescent Model College', scholarship: '' },
      experience: ['Three tuitions completed', 'Chemistry club volunteer in college'],
      approach: ['Reaction maps instead of rote lists', 'Monthly mock test'],
      payNote: 'Negotiable.', onlineMin: 2, prefer: 'Female students preferred for offline.' },
    t4: { tagline: 'Homework done, every day.', slots: 3, interested: 12, views: 96,
      plan: [{ level: 'primary', subjects: ['General Math', 'Science (all)', 'English'], mode: 'Offline' }, { level: 'junior', subjects: ['General Math', 'Science (all)'], mode: 'Offline' }],
      ranks: [['BUET', '1,320']],
      academics: { ssc: 'GPA 5.00', school: 'Riverside Model School', hsc: 'GPA 4.92', college: 'Northbrook College', scholarship: '' },
      experience: ['Two tuitions completed', 'Volunteer tutor at a community school'],
      approach: ['Homework first, then new topics', 'Reading practice every class'],
      payNote: 'Negotiable for siblings.', onlineMin: 0, prefer: 'Class 1–8.' },
    t5: { tagline: 'O Level English & Maths, calmly.', slots: 1, interested: 28, views: 205,
      plan: [{ level: 'junior', subjects: ['English', 'Mathematics'], mode: 'Both' }, { level: 'olevel', subjects: ['English', 'Mathematics'], mode: 'Both' }],
      ranks: [['BUET (Arch)', '64']],
      academics: { ssc: 'O Level 6A*', school: 'Lakeview International', hsc: 'A Level 3A', college: 'Lakeview International', scholarship: '' },
      experience: ['Five tuitions completed', 'Writing workshop volunteer'],
      approach: ['Past papers from week one', 'Written feedback after every class'],
      payNote: 'Weekend sessions priced per month.', onlineMin: 1, prefer: 'English-medium students.' },
    t6: { tagline: 'A Levels, one past paper at a time.', slots: 2, interested: 39, views: 288,
      plan: [{ level: 'olevel', subjects: ['Physics', 'Mathematics'], mode: 'Both' }, { level: 'alevel', subjects: ['Further Math', 'Physics'], mode: 'Both' }],
      ranks: [['BUET', '388']],
      academics: { ssc: 'O Level 8A*', school: 'Sunridge Grammar', hsc: 'A Level 4A*', college: 'Sunridge Grammar', scholarship: '' },
      experience: ['Seven tuitions completed', 'Edexcel and Cambridge both'],
      approach: ['Timed past paper every week', 'Mark scheme walkthroughs'],
      payNote: 'Online batch costs less per student.', onlineMin: 3, prefer: 'AS / A2 candidates.' },
    t7: { tagline: 'From basics to board top.', slots: 2, interested: 64, views: 505,
      plan: [{ level: 'ssc', subjects: ['Physics', 'Higher Math'], mode: 'Both' }, { level: 'hsc', subjects: ['Physics', 'Higher Math'], mode: 'Both' }, { level: 'admission', subjects: ['Physics', 'Mathematics'], mode: 'Offline' }],
      ranks: [['BUET', '198'], ['CKRUET', '160'], ['DU (Science)', '620']],
      academics: { ssc: 'GPA 5.00', school: 'Greenfield High School', hsc: 'GPA 5.00', college: 'Northbrook College', scholarship: 'General scholarship (HSC)' },
      experience: ['Eight tuitions completed', 'Wrote mock questions for an admission batch'],
      approach: ['The why before the formula', 'Weekly mock exam with marking', 'Problem bank shared after each chapter'],
      payNote: 'Negotiable — subject count, distance and number of students.', onlineMin: 3, prefer: `HSC ${yy(0)} / ${yy(1)} and admission candidates.` },
    t8: { tagline: 'Code, numbers, and clear English.', slots: 2, interested: 18, views: 140,
      plan: [{ level: 'junior', subjects: ['ICT', 'Mathematics', 'English'], mode: 'Online' }, { level: 'olevel', subjects: ['ICT', 'Mathematics'], mode: 'Both' }],
      ranks: [['BUET', '402']],
      academics: { ssc: 'GPA 5.00', school: 'Meadow Hill School', hsc: 'GPA 5.00', college: 'Crescent Model College', scholarship: '' },
      experience: ['Three tuitions completed', 'Coding club mentor'],
      approach: ['Small coding projects for ICT', 'Monthly progress report'],
      payNote: 'Online classes priced lower.', onlineMin: 1, prefer: 'English version / medium.' },
    t9: { tagline: 'Little and often beats cramming.', slots: 2, interested: 21, views: 160,
      plan: [{ level: 'junior', subjects: ['General Math', 'Science (all)'], mode: 'Offline' }, { level: 'ssc', subjects: ['General Math', 'Physics', 'Chemistry'], mode: 'Offline' }],
      ranks: [['BUET', '840']],
      academics: { ssc: 'GPA 5.00', school: 'Riverside Model School', hsc: 'GPA 5.00', college: 'Sunrise Residential College', scholarship: '' },
      experience: ['Five tuitions completed'],
      approach: ['Short daily practice sets', 'Exam-week revision plan'],
      payNote: 'Negotiable.', onlineMin: 0, prefer: 'Class 7 to SSC.' },
    t10: { tagline: 'Gentle start, strong habits.', slots: 2, interested: 26, views: 175,
      plan: [{ level: 'primary', subjects: ['Bangla', 'English', 'Science (all)'], mode: 'Offline' }],
      ranks: [['BUET (URP)', '1,050']],
      academics: { ssc: 'GPA 5.00', school: 'Lakeview Govt. School', hsc: 'GPA 5.00', college: 'Meadow Hill College', scholarship: '' },
      experience: ['Four tuitions completed', 'Reading circle for children in her area'],
      approach: ['Reading and handwriting routine', 'Weekly note to parents'],
      payNote: 'Fixed monthly.', onlineMin: 0, prefer: 'Class 1–5.' },
    t11: { tagline: 'Admission season? Let’s plan it.', slots: 0, interested: 88, views: 690,
      plan: [{ level: 'hsc', subjects: ['Mathematics', 'Physics'], mode: 'Both' }, { level: 'admission', subjects: ['Mathematics', 'Physics'], mode: 'Both' }],
      ranks: [['BUET', '96'], ['CKRUET', '120'], ['MIST', '18']],
      academics: { ssc: 'GPA 5.00', school: 'Greenfield High School', hsc: 'GPA 5.00', college: 'Northbrook College', scholarship: 'Talent pool scholarship (HSC)' },
      experience: ['Eleven tuitions completed', 'Three admission seasons as a coach', 'Timed question banks'],
      approach: ['Full admission calendar from week one', 'Timed tests every Friday', 'Weekly doubt session'],
      payNote: 'Batch of 3+ online costs less per student.', onlineMin: 3, prefer: 'Admission candidates first.' },
  };

  // Public questions on tutor ads (fictional)
  const qa = [
    { id: 'q1', tutorId: 't0', by: 'gx', name: 'Guardian · Wari', text: `Do you take students for HSC ${yy(1)}? He is in 1st year now.`, answer: 'Yes — 1st year is the best time to start. I have two slots open.', ts: ago(30) },
    { id: 'q2', tutorId: 't0', by: 'gx', name: 'Guardian · Azimpur', text: 'Is online possible for ICT only?', answer: null, ts: ago(4) },
    { id: 'q3', tutorId: 't7', by: 'gx', name: 'Guardian · Rampura', text: 'Can you teach two cousins together?', answer: 'Yes, and the rate per student is lower for two.', ts: ago(50) },
    { id: 'q4', tutorId: 't11', by: 'gx', name: 'Guardian · Palashi', text: 'Any slot left for this admission season?', answer: 'Fully booked right now, but ask again next month.', ts: ago(20) },
    { id: 'q5', tutorId: 't3', by: 'gx', name: 'Guardian · Lalbagh', text: 'Do you also teach Biology for SSC?', answer: 'Yes, Chemistry and Biology both.', ts: ago(70) },
  ];

  // Generic review pool for tutor pages (fictional)
  const reviewPool = [
    { by: 'Guardian · Dhanmondi', rating: 5, text: 'Punctual and well prepared. Our daughter’s confidence in Maths has grown a lot.', days: 21 },
    { by: 'Guardian · Mirpur', rating: 5, text: 'Explains patiently and checks homework every class. Highly recommended.', days: 48 },
    { by: 'Guardian · Uttara', rating: 4.8, text: 'Clear plan from day one, and we always knew what was covered each week.', days: 90 },
    { by: 'Guardian · Wari', rating: 5, text: 'Our son actually looks forward to classes now. Results improved in one term.', days: 130 },
    { by: 'Guardian · Banani', rating: 4.9, text: 'Very professional and friendly. Past-paper practice made a real difference.', days: 200 },
  ];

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
      status: 'booked', postedBy: { kind: 'guardian', id: 'g6' }, postedAt: ago(24 * 78), start: 'Started',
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
    {
      id: 'p15', title: 'Class 6 — Math & Science', level: 'junior', klass: 'Class 6',
      medium: 'Bangla medium', subjects: ['Mathematics', 'Science (all)'], institution: 'Meadow Hill School',
      area: 'Palashi', location: 'Behind the market lane', days: 3, time: 'After 4:00 PM',
      salary: { min: 5000, max: 5000, negotiable: false }, tutorGender: 'Any', studentGender: 'Male',
      status: 'booked', postedBy: { kind: 'relay', id: 't0' }, postedAt: ago(24 * 20), start: 'Started',
      notes: 'Relayed by a BUETian whose schedule was full. Filled within two days.',
    },
    {
      id: 'p16', title: 'Class 10 — Math & Physics', level: 'ssc', klass: 'Class 10',
      medium: 'Bangla medium', subjects: ['General Math', 'Higher Math', 'Physics'], institution: 'Northbrook High School',
      area: 'Dhanmondi', location: 'Road 9/A, near the lake side', days: 3, time: 'Evening',
      salary: { min: 8000, max: 8000, negotiable: false }, tutorGender: 'Any', studentGender: 'Male',
      status: 'booked', postedBy: { kind: 'guardian', id: 'g1' }, postedAt: ago(24 * 125), start: 'Started',
      notes: 'Older sibling of our HSC student.',
    },
  ];

  // Applications: tutorId t0 is "you" when signed in as the demo tutor.
  const applications = [
    { id: 'a1', postId: 'p2', tutorId: 't0', status: 'shortlisted', message: 'I can take weekly tests and share progress notes every Friday.', salary: 7000, at: ago(8) },
    { id: 'a2', postId: 'p5', tutorId: 't0', status: 'applied', message: 'Comfortable with Edexcel Further Pure and Mechanics.', salary: 16000, at: ago(20) },
    { id: 'a3', postId: 'p9', tutorId: 't0', status: 'confirmed', message: 'ICT programming chapters are my strong area.', salary: 9000, at: ago(24 * 77) },
    { id: 'a4', postId: 'p11', tutorId: 't0', status: 'declined', message: 'Available Sun–Tue–Thu evenings.', salary: 6000, at: ago(118) },
    // Applicants on the demo guardian's posts (g1 owns p1 and p4)
    { id: 'a5', postId: 'p1', tutorId: 't1', status: 'applied', message: 'Physics numericals are my favourite to teach. Can continue till HSC finals.', salary: 9000, at: ago(4) },
    { id: 'a6', postId: 'p1', tutorId: 't2', status: 'shortlisted', message: 'I have tutored three HSC students in this exact syllabus.', salary: 10000, at: ago(3) },
    { id: 'a7', postId: 'p1', tutorId: 't3', status: 'applied', message: 'Happy to cover Chemistry too. Weekly mock tests included.', salary: 9500, at: ago(2) },
    { id: 'a8', postId: 'p4', tutorId: 't5', status: 'applied', message: 'I enjoy teaching younger students — story-based English practice.', salary: 5000, at: ago(20) },
    { id: 'a9', postId: 'p4', tutorId: 't4', status: 'applied', message: 'Can start on the 1st. Homework-first routine.', salary: 4500, at: ago(12) },
    { id: 'a10', postId: 'p16', tutorId: 't2', status: 'confirmed', message: 'SSC Physics and Higher Math are my core subjects.', salary: 8000, at: ago(24 * 122) },
  ];

  // Direct requests: a guardian asks a specific tutor
  const requests = [
    { id: 'rq1', tutorId: 't0', guardianId: 'g4', level: 'junior', klass: 'Class 8', subjects: ['Mathematics', 'Science (all)'], days: 3, area: 'Mirpur', salary: 6500, message: 'We saw your profile and liked your teaching approach. Would you be interested in teaching our son?', status: 'pending', at: ago(3) },
    { id: 'rq2', tutorId: 't6', guardianId: 'g1', level: 'hsc', klass: 'HSC 1st year', subjects: ['Physics'], days: 2, area: 'Dhanmondi', salary: 12000, message: 'Our daughter needs extra help with Physics numericals. Are you available on weekends?', status: 'accepted', at: ago(30) },
  ];

  // Ongoing tuitions ("engagements"). dow = class days, 0 = Sunday.
  // One shared record per tuition — the tutor and the guardian both see it.
  // seedPending: the newest class entry is still waiting for the other side to confirm.
  const engagements = [
    { id: 'e4', postId: null, tutorId: 't0', guardianId: 'g1', title: 'HSC 1st year — Higher Math', area: 'Dhanmondi', days: 3, dow: [1, 3, 5], salary: 8000, startedAt: ago(24 * 50), paidThisMonth: false, rating: 5, seedPending: 't' },
    { id: 'e1', postId: 'p9', tutorId: 't0', guardianId: 'g6', title: 'HSC 2nd year — ICT & Higher Math', area: 'Shantinagar', days: 3, dow: [0, 2, 4], salary: 9000, startedAt: ago(24 * 75), paidThisMonth: false, rating: null, seedPending: 'g' },
    { id: 'e2', postId: null, tutorId: 't0', guardianId: 'g7', title: 'Class 10 — General & Higher Math', area: 'Azimpur', days: 2, dow: [1, 6], salary: 6000, startedAt: ago(24 * 160), paidThisMonth: true, rating: null },
    { id: 'e3', postId: 'p16', tutorId: 't2', guardianId: 'g1', title: 'Class 10 — Math & Physics', area: 'Dhanmondi', days: 3, dow: [0, 2, 4], salary: 8000, startedAt: ago(24 * 120), paidThisMonth: true, rating: 5, seedPending: 't' },
  ];

  // Finished tuitions of the demo tutor
  const history = [
    { title: 'Class 8 — Mathematics', area: 'Lalbagh', period: span(13, 10), months: 10, rating: 5 },
    { title: 'SSC — Physics', area: 'Wari', period: span(24, 7), months: 7, rating: 5 },
    { title: 'Class 5 — All subjects', area: 'Azimpur', period: span(25, 9), months: 9, rating: 4.8 },
    { title: 'Admission prep — Math', area: 'Palashi', period: span(30, 3), months: 3, rating: 4.9 },
  ];

  const reviews = [
    { by: 'I. Chowdhury', area: 'Shantinagar', rating: 5, text: 'Very organised. Our son actually looks forward to ICT now.', ts: ago(24 * 14) },
    { by: 'Guardian · Lalbagh', area: 'Lalbagh', rating: 5, text: 'Punctual and patient, with clear monthly progress notes.', ts: ago(24 * 40) },
    { by: 'Guardian · Wari', area: 'Wari', rating: 5, text: 'Physics marks went up a full grade before the SSC.', ts: ago(24 * 330) },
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
    {
      id: 'th4', postId: null, requestId: 'rq2', title: 'Direct request · HSC 1st year, Physics', tutorId: 't6', guardianId: 'g1',
      messages: [
        { by: 't', text: 'Thanks for reaching out! I’d be glad to help with Physics numericals. Saturdays work for me.', ts: ago(28) },
        { by: 'g', text: 'Great. Could you do Saturday at 6 PM for a trial class?', ts: ago(27) },
      ],
    },
  ];

  const notifications = {
    tutor: [
      { id: 'n1', icon: 'badge-check', text: 'You were shortlisted for "Class 9 — Science group".', ts: ago(7), read: false },
      { id: 'n2', icon: 'message-square', text: 'New message from K. Uddin.', ts: ago(6), read: false },
      { id: 'n3', icon: 'bell-ring', text: '3 new tuitions match your saved filters (HSC · Physics).', ts: ago(12), read: true },
      { id: 'n6', icon: 'hand', text: 'T. Mahmud asked if you can teach Class 8 Math & Science.', ts: ago(3), read: false },
    ],
    guardian: [
      { id: 'n4', icon: 'user-plus', text: 'Sumaiya I. (ChE ’21) applied to your HSC post.', ts: ago(2), read: false },
      { id: 'n5', icon: 'message-square', text: 'New message from Tahmid R.', ts: ago(2), read: false },
    ],
  };

  return { LEVELS, MEDIUMS, AREAS, SUBJECTS, DEPTS, guardians, tutors, listings, ads, qa, reviewPool, requests, posts, applications, threads, notifications, engagements, history, reviews };
})();
