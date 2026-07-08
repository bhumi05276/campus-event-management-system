/**
 * ============================================================
 * EduVent – Database Seeder
 * ============================================================
 * Populates MongoDB with:
 *   • 1 Admin user
 *   • 10 Student users
 *   • 12 Events (across all categories)
 *   • 20 Registrations
 *   • 15 Notifications
 *
 * Run with:  node seed.js
 * Reset with: node seed.js --reset
 * ============================================================
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');
const Notification = require('./models/Notification');

const RESET = process.argv.includes('--reset');

// ─── Colour helpers ──────────────────────────────────────────
const c = {
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  blue: (s) => `\x1b[34m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
};

const log = (emoji, msg) => console.log(`${emoji}  ${msg}`);

// ─── Seed Data ───────────────────────────────────────────────

const PLAIN_PASS = 'password123';  // All student accounts share this password

const USERS_SEED = [
  // Admin
  {
    name: 'Admin User',
    email: 'admin@eduvent.com',
    phone: '9000000001',
    course: 'Administration',
    year: 'Faculty',
    role: 'admin',
    isBlocked: false,
  },
  // Students
  {
    name: 'Rahul Sharma',
    email: 'rahul@student.com',
    phone: '9111111111',
    course: 'B.Tech',
    year: '3rd',
    role: 'student',
  },
  {
    name: 'Priya Mehta',
    email: 'priya@student.com',
    phone: '9222222222',
    course: 'MCA',
    year: '2nd',
    role: 'student',
  },
  {
    name: 'Aditya Verma',
    email: 'aditya@student.com',
    phone: '9333333333',
    course: 'B.Sc',
    year: '1st',
    role: 'student',
  },
  {
    name: 'Sneha Patel',
    email: 'sneha@student.com',
    phone: '9444444444',
    course: 'B.Com',
    year: '2nd',
    role: 'student',
  },
  {
    name: 'Vikram Singh',
    email: 'vikram@student.com',
    phone: '9555555555',
    course: 'MBA',
    year: '1st',
    role: 'student',
  },
  {
    name: 'Anjali Gupta',
    email: 'anjali@student.com',
    phone: '9666666666',
    course: 'B.Tech',
    year: '4th',
    role: 'student',
  },
  {
    name: 'Ravi Kumar',
    email: 'ravi@student.com',
    phone: '9777777777',
    course: 'M.Tech',
    year: '1st',
    role: 'student',
  },
  {
    name: 'Divya Nair',
    email: 'divya@student.com',
    phone: '9888888888',
    course: 'BCA',
    year: '3rd',
    role: 'student',
  },
  {
    name: 'Kunal Joshi',
    email: 'kunal@student.com',
    phone: '9999999999',
    course: 'B.Tech',
    year: '2nd',
    role: 'student',
  },
  {
    name: 'Meera Iyer',
    email: 'meera@student.com',
    phone: '9100000000',
    course: 'M.Sc',
    year: '2nd',
    role: 'student',
  },
];

const EVENTS_SEED = [
  {
    title: 'National Level Hackathon 2024',
    description:
      'A 36-hour coding marathon where teams compete to build innovative solutions to real-world problems. Open to all branches. Prizes worth ₹1,00,000. Mentors from top tech companies will guide participants throughout the event.',
    category: 'Hackathon',
    date: new Date('2024-12-15'),
    time: '9:00 AM – 9:00 PM (Next Day)',
    venue: 'Innovation Hub, Block C',
    organizer: 'Computer Science Department',
    speaker: 'Mr. Arjun Reddy (Google, India)',
    department: 'Computer Science',
    maxParticipants: 200,
    status: 'upcoming',
    image: '',
  },
  {
    title: 'Web Development Workshop',
    description:
      'Hands-on workshop covering modern web development with React.js, Node.js, and MongoDB. Learn to build full-stack applications from scratch. All skill levels welcome. Laptops mandatory.',
    category: 'Workshop',
    date: new Date('2024-12-08'),
    time: '10:00 AM – 4:00 PM',
    venue: 'Computer Lab 3, Block A',
    organizer: 'Web Dev Club',
    speaker: 'Ms. Kavya Krishnan (Senior Developer, TCS)',
    department: 'Computer Science',
    maxParticipants: 60,
    status: 'upcoming',
    image: '',
  },
  {
    title: 'TechFest 2024 – Annual IT Festival',
    description:
      'The biggest annual techno-cultural festival of our college! Featuring coding competitions, project showcase, tech quizzes, robotics, and entertainment. 3-day event with 50+ activities.',
    category: 'IT Fest',
    date: new Date('2024-12-20'),
    time: '9:00 AM – 8:00 PM (3 Days)',
    venue: 'College Grounds & All Labs',
    organizer: 'College Student Union',
    speaker: 'Multiple Industry Experts',
    department: 'All Departments',
    maxParticipants: 1000,
    status: 'upcoming',
    image: '',
  },
  {
    title: 'AI & Machine Learning Seminar',
    description:
      'Deep dive into the current state of AI and Machine Learning industry. Explore topics like Large Language Models, Computer Vision, and the future of AI-driven careers. Interactive Q&A session included.',
    category: 'Seminar',
    date: new Date('2024-11-28'),
    time: '2:00 PM – 5:00 PM',
    venue: 'Main Auditorium',
    organizer: 'AI Research Cell',
    speaker: 'Dr. Priya Sharma (IIT Delhi)',
    department: 'Computer Science',
    maxParticipants: 300,
    status: 'completed',
    image: '',
  },
  {
    title: 'Guest Lecture – Entrepreneurship & Startups',
    description:
      'An inspiring session by a successful startup founder on building a business from scratch, overcoming failures, and scaling to success. Learn about fundraising, team building, and product-market fit.',
    category: 'Guest Lecture',
    date: new Date('2024-12-05'),
    time: '11:00 AM – 1:00 PM',
    venue: 'Seminar Hall 2',
    organizer: 'Entrepreneurship Cell',
    speaker: 'Mr. Rohit Bansal (Founder, TechVenture)',
    department: 'MBA',
    maxParticipants: 150,
    status: 'upcoming',
    image: '',
  },
  {
    title: "Freshers' Cultural Night 2024",
    description:
      'Welcome the new batch with a spectacular cultural evening! Singing, dancing, comedy, drama, and much more. Students from all years perform. Light refreshments provided. Formal dress code.',
    category: 'Cultural',
    date: new Date('2024-11-30'),
    time: '5:00 PM – 10:00 PM',
    venue: 'Open Air Theatre',
    organizer: 'Cultural Committee',
    speaker: '',
    department: 'All Departments',
    maxParticipants: 500,
    status: 'upcoming',
    image: '',
  },
  {
    title: 'Cyber Security Workshop – Ethical Hacking',
    description:
      'Learn the fundamentals of ethical hacking, penetration testing, and network security. Hands-on labs included using Kali Linux. Students will get a completion certificate. Prerequisites: Basic networking knowledge.',
    category: 'Workshop',
    date: new Date('2024-11-20'),
    time: '10:00 AM – 5:00 PM',
    venue: 'Networking Lab, Block B',
    organizer: 'Cyber Security Club',
    speaker: 'Mr. Deepak Nair (Security Consultant)',
    department: 'Computer Science',
    maxParticipants: 40,
    status: 'completed',
    image: '',
  },
  {
    title: 'Data Science & Analytics Seminar',
    description:
      'Industry insights on Data Science careers, tools like Python/Pandas/PowerBI, and how businesses leverage data for decision-making. Includes hands-on demo. Open to all streams.',
    category: 'Seminar',
    date: new Date('2024-12-12'),
    time: '3:00 PM – 6:00 PM',
    venue: 'Seminar Hall 1',
    organizer: 'Data Science Club',
    speaker: 'Ms. Ananya Das (Data Scientist, Flipkart)',
    department: 'All Departments',
    maxParticipants: 200,
    status: 'upcoming',
    image: '',
  },
  {
    title: 'Inter-College Sports Meet 2024',
    description:
      'Annual inter-college sports competition featuring cricket, football, basketball, badminton, table tennis, and athletics. Represent your college and compete against 20+ institutions. Registration by team.',
    category: 'Sports',
    date: new Date('2024-12-18'),
    time: '8:00 AM – 6:00 PM (3 Days)',
    venue: 'College Sports Complex',
    organizer: 'Sports Committee',
    speaker: '',
    department: 'All Departments',
    maxParticipants: 400,
    status: 'upcoming',
    image: '',
  },
  {
    title: 'Research Paper Writing Workshop',
    description:
      'Learn how to structure and write a publishable research paper, navigate IEEE/Springer formatting, use LaTeX, and understand the peer review process. Ideal for final-year students and postgraduates.',
    category: 'Workshop',
    date: new Date('2024-11-25'),
    time: '10:00 AM – 1:00 PM',
    venue: 'Room 204, Academic Block',
    organizer: 'Research & Development Cell',
    speaker: 'Dr. Mahesh Rao (Associate Professor, NIT)',
    department: 'All Departments',
    maxParticipants: 80,
    status: 'ongoing',
    image: '',
  },
  {
    title: 'Cloud Computing & AWS Bootcamp',
    description:
      '1-day intensive bootcamp on cloud fundamentals, AWS services (EC2, S3, Lambda, RDS), and how to architect scalable systems. Participants get free AWS Educate credits. Bring your laptop.',
    category: 'Workshop',
    date: new Date('2024-12-22'),
    time: '9:00 AM – 6:00 PM',
    venue: 'Computer Lab 1, Block A',
    organizer: 'Cloud Computing Society',
    speaker: 'Mr. Kiran Bhat (AWS Solutions Architect)',
    department: 'Computer Science',
    maxParticipants: 50,
    status: 'upcoming',
    image: '',
  },
  {
    title: 'Alumni Guest Lecture Series – IT Industry Insights',
    description:
      'Reconnect with our successful alumni who are now working at Amazon, Microsoft, Infosys and Google. Panel discussion on placements, career growth, interview tips, and the future of the IT industry.',
    category: 'Guest Lecture',
    date: new Date('2024-12-10'),
    time: '4:00 PM – 7:00 PM',
    venue: 'Main Auditorium',
    organizer: 'Alumni Association',
    speaker: 'Alumni Panel (Amazon, Microsoft, Google)',
    department: 'All Departments',
    maxParticipants: 400,
    status: 'upcoming',
    image: '',
  },
];

// Which students register for which events (by index in both arrays)
// students index 1-10 (0 = admin, skip), events index 0-11
const REGISTRATION_PAIRS = [
  [1, 0],  // Rahul → Hackathon
  [1, 1],  // Rahul → Web Dev Workshop
  [1, 7],  // Rahul → Data Science Seminar
  [2, 0],  // Priya → Hackathon
  [2, 5],  // Priya → Cultural Night
  [2, 11], // Priya → Alumni Lecture
  [3, 1],  // Aditya → Web Dev Workshop
  [3, 2],  // Aditya → TechFest
  [4, 5],  // Sneha → Cultural Night
  [4, 8],  // Sneha → Sports Meet
  [5, 4],  // Vikram → Startup Lecture
  [5, 2],  // Vikram → TechFest
  [6, 0],  // Anjali → Hackathon
  [6, 6],  // Anjali → Cyber Security (completed)
  [7, 2],  // Ravi → TechFest
  [7, 10], // Ravi → AWS Bootcamp
  [8, 3],  // Divya → AI Seminar (completed)
  [8, 9],  // Divya → Research Paper Workshop
  [9, 7],  // Kunal → Data Science Seminar
  [10, 11], // Meera → Alumni Lecture
];

// ─── Main Seeder ─────────────────────────────────────────────
const seed = async () => {
  try {
    console.log('\n' + c.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.log(c.bold(c.cyan('   🎓  EduVent Database Seeder')));
    console.log(c.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));

    log('🔌', `Connecting to MongoDB: ${c.blue(process.env.MONGO_URI)}`);
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    log('✅', c.green('MongoDB connected!\n'));

    if (RESET) {
      log('🗑 ', c.yellow('--reset flag detected. Clearing existing data...'));
      await Promise.all([
        User.deleteMany({}),
        Event.deleteMany({}),
        Registration.deleteMany({}),
        Notification.deleteMany({}),
      ]);
      log('✅', c.green('All collections cleared.\n'));
    }

    // ── Seed Users ──────────────────────────────────────────
    // NOTE: Password is passed as plain text — the User model's
    // pre('save') hook will bcrypt it exactly once.
    log('👤', 'Seeding users...');
    const createdUsers = [];
    for (const u of USERS_SEED) {
      const exists = await User.findOne({ email: u.email });
      if (exists) {
        log('  ⏭ ', `Skipped (exists): ${c.yellow(u.email)}`);
        createdUsers.push(exists);
        continue;
      }
      const user = await User.create({ ...u, password: PLAIN_PASS });
      log('  ✔ ', `Created: ${c.green(u.name)} (${u.role}) → ${u.email}`);
      createdUsers.push(user);
    }
    console.log();

    // ── Seed Events ─────────────────────────────────────────
    log('📅', 'Seeding events...');
    const adminUser = createdUsers[0];
    const createdEvents = [];
    for (const ev of EVENTS_SEED) {
      const exists = await Event.findOne({ title: ev.title });
      if (exists) {
        log('  ⏭ ', `Skipped (exists): ${c.yellow(ev.title)}`);
        createdEvents.push(exists);
        continue;
      }
      const event = await Event.create({ ...ev, createdBy: adminUser._id });
      log('  ✔ ', `Created: ${c.green(ev.title)} [${ev.category}] – ${ev.status}`);
      createdEvents.push(event);
    }
    console.log();

    // ── Seed Registrations + QR Codes ──────────────────────
    log('🎫', 'Seeding registrations + QR codes...');
    const createdRegs = [];
    for (const [uIdx, evIdx] of REGISTRATION_PAIRS) {
      const student = createdUsers[uIdx];
      const event = createdEvents[evIdx];
      if (!student || !event) continue;

      const exists = await Registration.findOne({ student: student._id, event: event._id });
      if (exists) {
        log('  ⏭ ', `Skipped (exists): ${c.yellow(student.name)} → ${event.title}`);
        createdRegs.push(exists);
        continue;
      }

      // Generate QR
      const qrData = JSON.stringify({
        studentName: student.name,
        email: student.email,
        event: event.title,
        date: event.date,
        venue: event.venue,
      });
      const qrCode = await QRCode.toDataURL(qrData);

      // Assign realistic statuses
      let status = 'registered';
      if (event.status === 'completed') status = 'attended';
      else if (event.status === 'ongoing') status = 'approved';

      const reg = await Registration.create({
        student: student._id,
        event: event._id,
        qrCode,
        status,
        registeredAt: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)),
      });

      // Update event registration count
      await Event.findByIdAndUpdate(event._id, { $inc: { currentRegistrations: 1 } });

      log('  ✔ ', `${c.green(student.name)} → ${event.title} [${status}]`);
      createdRegs.push(reg);
    }
    console.log();

    // ── Seed Notifications ──────────────────────────────────
    log('🔔', 'Seeding notifications...');
    const students = createdUsers.filter((u) => u.role === 'student');

    const notifTemplates = [
      { title: 'Welcome to EduVent! 🎓', message: 'Your account has been created successfully. Start exploring upcoming events now!', type: 'system', isRead: true },
      { title: 'Registration Confirmed!', message: 'You have successfully registered for "National Level Hackathon 2024". Check My Events for your QR code.', type: 'registration', isRead: false },
      { title: 'Event Reminder ⏰', message: '"TechFest 2024" starts in 3 days! Don\'t forget to check the venue and schedule.', type: 'reminder', isRead: false },
      { title: 'New Event Added', message: 'A new Hackathon has been added: "National Level Hackathon 2024". Register now before seats fill up!', type: 'event', isRead: true },
      { title: 'Registration Approved ✅', message: 'Your registration for "Web Development Workshop" has been approved by the organizer.', type: 'registration', isRead: false },
      { title: 'Seats Filling Fast!', message: '"AWS Cloud Bootcamp" is 80% full. Register immediately to secure your spot!', type: 'event', isRead: false },
      { title: 'Event Update 📢', message: '"AI & Machine Learning Seminar" venue has changed to Main Auditorium. Please update your plans.', type: 'event', isRead: true },
    ];

    let notifCount = 0;
    for (const student of students.slice(0, 8)) {
      const numNotifs = Math.floor(Math.random() * 3) + 2; // 2–4 notifs per student
      for (let i = 0; i < numNotifs; i++) {
        const template = notifTemplates[Math.floor(Math.random() * notifTemplates.length)];
        await Notification.create({
          recipient: student._id,
          title: template.title,
          message: template.message,
          type: template.type,
          isRead: template.isRead,
          createdAt: new Date(Date.now() - Math.floor(Math.random() * 5 * 24 * 60 * 60 * 1000)),
        });
        notifCount++;
      }
    }
    log('  ✔ ', c.green(`Created ${notifCount} notifications across ${students.slice(0, 8).length} students`));
    console.log();

    // ── Summary ─────────────────────────────────────────────
    const [uCount, evCount, regCount, notCount] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Registration.countDocuments(),
      Notification.countDocuments(),
    ]);

    console.log(c.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.log(c.bold(c.green('   ✅  Seeding Complete!')));
    console.log(c.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.log(`   👤  Users         : ${c.cyan(uCount)} (1 admin + ${uCount - 1} students)`);
    console.log(`   📅  Events        : ${c.cyan(evCount)}`);
    console.log(`   🎫  Registrations : ${c.cyan(regCount)}`);
    console.log(`   🔔  Notifications : ${c.cyan(notCount)}`);
    console.log(c.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));

    console.log(c.bold('   🔑  Login Credentials'));
    console.log('   ──────────────────────────────────────────');
    console.log(`   ${c.bold('Admin')}   : admin@eduvent.com  /  ${c.yellow(PLAIN_PASS)}`);
    console.log(`   ${c.bold('Student')} : rahul@student.com  /  ${c.yellow(PLAIN_PASS)}`);
    console.log(`   ${c.bold('Student')} : priya@student.com  /  ${c.yellow(PLAIN_PASS)}`);
    console.log(`   ${c.bold('→ All student passwords')}: ${c.yellow(PLAIN_PASS)}`);
    console.log(c.bold('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'));

    process.exit(0);
  } catch (err) {
    console.error(c.red('\n❌ Seeding failed:'), err.message);
    process.exit(1);
  }
};

seed();
