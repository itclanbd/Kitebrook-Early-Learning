/* Kitebrook Early Learning: retention dashboard demo data.
   Everything here is invented: families, children, messages, reviews and numbers.
   Phone numbers use the 555-01xx fictional range; emails use example.com.
   Dates are stored as offsets from today so the demo always looks current. */
(function () {
  'use strict';

  var TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
  function day(off) { var d = new Date(TODAY); d.setDate(d.getDate() + off); return d; }
  function iso(off, hm) {
    var d = day(off);
    if (hm) { var p = hm.split(':'); d.setHours(+p[0], +p[1], 0, 0); }
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + (hm ? 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : '');
  }
  // A child is described by the age they turn next and how many days until that birthday.
  function dob(turning, inDays) {
    var d = day(inDays); d.setFullYear(d.getFullYear() - turning);
    return iso(Math.round((d - TODAY) / 864e5));
  }
  // Small seeded generator so the "random" history is the same on every load.
  var seed = 20261203;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }

  var business = {
    name: 'Kitebrook Early Learning',
    short: 'Kitebrook',
    region: 'Cary & Apex, North Carolina',
    phone: '(919) 555-0140',
    email: 'hello@kitebrook.example.com',
    reviewLink: 'kitebrook.example.com/review',
    schoolYear: (TODAY.getMonth() >= 7 ? TODAY.getFullYear() + 1 : TODAY.getFullYear()),
    reenrollDeadlineOffset: 45,
    centers: [
      { id: 'cary', name: 'Cary', full: 'Kitebrook Cary', addr: 'Kildaire Farm Rd, Cary NC', phone: '(919) 555-0141', capacity: 96 },
      { id: 'apex', name: 'Apex', full: 'Kitebrook Apex', addr: 'Salem St, Apex NC', phone: '(919) 555-0142', capacity: 84 }
    ],
    rooms: [
      { id: 'infant', name: 'Infants', ages: '6 wks–12 mo', tuition: 1680, teacher: { cary: 'Ms. Keri', apex: 'Ms. Dolores' } },
      { id: 'toddler', name: 'Toddlers', ages: '1–2 yrs', tuition: 1540, teacher: { cary: 'Ms. Tonya', apex: 'Ms. Hye-jin' } },
      { id: 'twos', name: 'Twos', ages: '2–3 yrs', tuition: 1420, teacher: { cary: 'Mr. Luis', apex: 'Ms. Renee' } },
      { id: 'preschool', name: 'Preschool', ages: '3–4 yrs', tuition: 1290, teacher: { cary: 'Ms. Beth', apex: 'Ms. Carmen' } },
      { id: 'prek', name: 'Pre-K', ages: '4–5 yrs', tuition: 1240, teacher: { cary: 'Ms. Joy', apex: 'Mr. Darnell' } },
      { id: 'school', name: 'After-school', ages: '5–12 yrs', tuition: 520, teacher: { cary: 'Coach Rob', apex: 'Coach Amy' } }
    ],
    staff: [
      { id: 'dana', name: 'Dana Whitfield', role: 'Director', center: 'all' },
      { id: 'marisol', name: 'Marisol Vega', role: 'Assistant director', center: 'apex' },
      { id: 'kendra', name: 'Kendra Liu', role: 'Family coordinator', center: 'cary' }
    ]
  };

  /* Families: id, parent, partner, last name, center, children [name, turning, daysToBirthday],
     months enrolled, language, NPS, re-enrollment stage, flags, review stage */
  var ROWS = [
    ['F01', 'Jordan', 'Sam', 'Okafor', 'cary', [['Amara', 4, 5]], 26, 'English', 10, 'confirmed', '', 'reviewed'],
    ['F02', 'Priya', 'Dev', 'Raman', 'apex', [['Ishaan', 2, 150], ['Meera', 5, 120]], 31, 'English', 9, 'reminded', '', 'none'],
    ['F03', 'Megan', '', 'Callahan', 'cary', [['Liam', 3, 200]], 14, 'English', 7, 'not-asked', 'latePay', 'none'],
    ['F04', 'Carlos', 'Ana', 'Gutiérrez', 'apex', [['Sofia', 4, 260], ['Mateo', 1, 230]], 22, 'Spanish', 9, 'confirmed', '', 'clicked'],
    ['F05', 'Tasha', 'Marcus', 'Whitaker', 'cary', [['Jaylen', 8, 40]], 48, 'English', 8, 'reminded', '', 'none'],
    ['F06', 'Emily', 'Ben', 'Hartley', 'cary', [['Olive', 3, 12]], 20, 'English', 10, 'confirmed', '', 'reviewed'],
    ['F07', 'Hannah', '', 'Kim', 'apex', [['Noah', 5, 60]], 33, 'English', 6, 'declined', 'kBound', 'none'],
    ['F08', 'Rachel', 'Tom', 'Lindqvist', 'cary', [['Elsa', 2, 300]], 9, 'English', 9, 'confirmed', '', 'asked'],
    ['F09', 'Aisha', '', 'Bello', 'apex', [['Zara', 3, 90]], 16, 'English', 8, 'reminded', 'smsOptOut', 'none'],
    ['F10', 'Kevin', 'Lauren', 'Doyle', 'cary', [['Finn', 5, 330]], 28, 'English', 8, 'not-asked', '', 'none'],
    ['F11', 'Linh', 'Bao', 'Nguyen', 'apex', [['An', 2, 100]], 7, 'Vietnamese', 9, 'not-asked', '', 'none'],
    ['F12', 'Brittany', '', 'Shaw', 'cary', [['Kayden', 3, 180]], 11, 'English', 4, 'not-asked', 'complaint latePay', 'none'],
    ['F13', 'Daniel', 'Grace', 'Mensah', 'apex', [['Kofi', 4, 220], ['Abena', 1, 160]], 30, 'English', 10, 'confirmed', '', 'reviewed'],
    ['F14', 'Stephanie', '', 'Ruiz', 'cary', [['Lucia', 7, 2]], 40, 'Spanish', 9, 'confirmed', '', 'asked'],
    ['F15', 'Chris', 'Jess', 'Patel-Moore', 'cary', [['Ruby', 2, 0]], 13, 'English', 8, 'reminded', '', 'none'],
    ['F16', 'Natalie', '', 'Brooks', 'apex', [['Ellie', 4, 140]], 18, 'English', 7, 'not-asked', 'bounced', 'none'],
    ['F17', 'Omar', 'Leila', 'Haddad', 'cary', [['Yusuf', 4, 30]], 21, 'Arabic', 9, 'reminded', '', 'none'],
    ['F18', 'Ashley', 'Ryan', 'Coleman', 'apex', [['Harper', 3, 75]], 19, 'English', 10, 'confirmed', '', 'reviewed'],
    ['F19', 'Monique', '', 'Jefferson', 'cary', [['Isaiah', 7, 210]], 36, 'English', 8, 'not-asked', '', 'none'],
    ['F20', 'Wei', 'Lin', 'Zhang', 'apex', [['Ethan', 4, 110]], 24, 'Mandarin', 9, 'confirmed', '', 'clicked'],
    ['F21', 'Katie', 'Josh', 'Murphy', 'cary', [['Rowan', 2, 50]], 10, 'English', 9, 'reminded', '', 'none'],
    ['F22', 'Destiny', '', 'Carter', 'apex', [['Malik', 5, 200]], 27, 'English', 7, 'declined', 'kBound', 'none'],
    ['F23', 'Sarah', 'Mike', 'Feldman', 'cary', [['Noa', 1, 230]], 3, 'English', 10, 'confirmed', '', 'reviewed'],
    ['F24', 'Jasmine', '', 'Ortiz', 'apex', [['Gabriel', 3, 8]], 15, 'Spanish', 8, 'reminded', 'latePay', 'none'],
    ['F25', 'Andrew', 'Holly', 'Becker', 'cary', [['Theo', 4, 190]], 25, 'English', 9, 'confirmed', 'siblingSoon', 'none'],
    ['F26', 'Tiffany', '', 'Grant', 'cary', [['Avery', 3, 320]], 8, 'English', 6, 'not-asked', '', 'none'],
    ['F27', 'Raj', 'Anjali', 'Iyer', 'apex', [['Kavya', 6, 25]], 38, 'English', 9, 'confirmed', '', 'asked'],
    ['F28', 'Erin', 'Matt', 'Sullivan', 'apex', [['Cora', 2, 210]], 1, 'English', 8, 'reminded', '', 'none'],
    ['F29', 'Brandon', '', 'Lee', 'cary', [['Leo', 4, 290]], 12, 'English', 9, 'not-asked', '', 'none'],
    ['F30', 'Keisha', 'Andre', 'Dawson', 'apex', [['Aaliyah', 5, 150], ['Jaden', 8, 300]], 44, 'English', 9, 'reminded', 'kBound', 'none'],
    ['F31', 'Laura', '', 'Bennett', 'cary', [['Mason', 2, 270]], 6, 'English', 8, 'confirmed', '', 'asked'],
    ['F32', 'Samantha', 'Eric', 'Novak', 'apex', [['Ivy', 3, 130]], 17, 'English', 9, 'reminded', '', 'none'],
    ['F33', 'Gabriela', '', 'Santos', 'cary', [['Lucas', 4, 340]], 5, 'Portuguese', 7, 'not-asked', '', 'none'],
    ['F34', 'Tyler', 'Brooke', 'Hughes', 'apex', [['Wyatt', 1, 250]], 2, 'English', 10, 'confirmed', '', 'asked'],
    ['F35', 'Fatima', '', 'Rahman', 'cary', [['Inaya', 4, 20]], 23, 'Bengali', 9, 'reminded', '', 'none']
  ];

  /* Families who left: id, parent, partner, last, center, child [name, turning, days], days since they left,
     reason, monthly tuition when they left, why now might be the moment, AI-drafted opening line */
  var LAPSED = [
    ['L01', 'Courtney', 'Greg', 'Wallace', 'cary', ['Ella', 4, 95], 120, 'Moved to grandparent care', 1290,
      'Asked about part-time days at the fall festival', 'Hi Courtney, Ms. Beth was just saying how much Ella loved the garden beds. If three days a week would help now that Grandma\'s schedule has changed, we have a 3-day Preschool spot at Cary from January.', 82],
    ['L02', 'Vanessa', '', 'Price', 'apex', ['Jayden', 4, 210], 200, 'Cost: switched to a part-time nanny', 1290,
      'New 3-day Preschool plan ($890/mo) fits the budget she mentioned', 'Hi Vanessa, you told us cost was the deciding factor, so we wanted you to hear this first: our new 3-day Preschool plan at Apex is $890 a month, and Jayden\'s old friends Harper and Ethan are still in the room.', 74],
    ['L03', 'Hiro', 'Mai', 'Tanaka', 'cary', ['Ren', 3, 40], 60, 'Relocated for a work posting (temporary)', 1420,
      'Back in Cary in January, per Mai\'s email', 'Hi Mai, welcome home in advance! Ren\'s cubby label is still in Mr. Luis\'s drawer. We\'re holding a Twos spot for January if you\'d like it.', 91],
    ['L04', 'Lisa', '', 'Moreno', 'apex', ['Diego', 5, 300], 300, 'Schedule: needed a 6:30 am opening', 1240,
      'Apex now opens at 6:30 am (since October)', 'Hi Lisa, we listened: Apex now opens at 6:30 am. If early mornings were the only thing in the way, Diego would be very welcome back in Pre-K.', 68],
    ['L05', 'Jamal', 'Kia', 'Robinson', 'cary', ['Zion', 7, 160], 400, 'Started kindergarten', 520,
      'Younger sister Nia is now 8 months old (Infant room)', 'Hi Kia, it\'s been a while! Ms. Keri asked after Zion this week. With Nia at 8 months now, we wanted you to know there\'s an Infant spot at Cary opening in February.', 77],
    ['L06', 'Olivia', '', 'Hayes', 'apex', ['Piper', 2, 70], 90, 'Unhappy with the Toddler room move', 1540,
      'New lead teacher in Toddlers since September', 'Hi Olivia, you were right to tell us the move to Toddlers felt rushed. We\'ve changed how transitions work, with two weeks of visits first, and Ms. Hye-jin now leads the room. Could we show you?', 58],
    ['L07', 'Nate', 'Chloe', 'Fischer', 'cary', ['Hudson', 5, 220], 500, 'Moved out of state', 1240,
      'Low fit: they live in Ohio now', 'Hi Chloe, just a hello from everyone at Cary. If you\'re ever back in the Triangle, Hudson has friends here.', 12],
    ['L08', 'Rosa', '', 'Delgado', 'cary', ['Camila', 3, 260], 45, 'Parental leave, staying home for now', 1420,
      'Leave ends in January', 'Hola Rosa, congratulations again on the new baby! Whenever you\'re ready to plan January, Camila\'s spot in Twos can be ready too.', 88],
    ['L09', 'Paul', 'Simone', 'Ward', 'apex', ['Felix', 5, 30], 240, 'Chose a Montessori school', 1240,
      'Summer camp age next year (school-age program)', 'Hi Simone, we hope Felix is loving his new school. Our summer camp opens to 5–12 year olds in June, and early sign-ups get first pick of weeks.', 49]
  ];

  var families = [];
  var lastNameEmail = function (f, l) { return (f + '.' + l).toLowerCase().replace(/[^a-z.]/g, '') + '@example.com'; };
  var phoneN = 101;

  ROWS.forEach(function (r) {
    var flags = r[10] ? r[10].split(' ') : [];
    families.push({
      id: r[0], parent: r[1], partner: r[2], last: r[3], center: r[4],
      children: r[5].map(function (c, i) { return { id: r[0] + 'c' + (i + 1), name: c[0], dob: dob(c[1], c[2]) }; }),
      status: 'active', since: iso(-Math.round(r[6] * 30.4)), language: r[7], nps: r[8],
      reStage: r[9], reReminders: r[9] === 'reminded' ? (['F05', 'F17', 'F32'].indexOf(r[0]) >= 0 ? 2 : 1) : (r[9] === 'confirmed' ? 1 : 0),
      reLast: r[9] === 'not-asked' ? null : iso(-Math.round(3 + rnd() * 12)),
      reNote: '', flags: flags, reviewStage: r[11], reviewAsked: r[11] === 'none' ? null : iso(-Math.round(8 + rnd() * 50)),
      phone: '(919) 555-0' + (phoneN++), email: lastNameEmail(r[1], r[3]),
      smsOptIn: flags.indexOf('smsOptOut') < 0, emailOk: flags.indexOf('bounced') < 0,
      prefers: r[7] === 'English' ? pick(['SMS', 'SMS', 'Email']) : 'SMS'
    });
  });
  // Family notes that make the data feel lived-in
  var F = function (id) { return families.filter(function (f) { return f.id === id; })[0]; };
  F('F07').reNote = 'Noah starts kindergarten at Salem Elementary; school has its own after-school.';
  F('F22').reNote = 'Malik starts K in August. Destiny is "thinking about" our after-school bus.';
  F('F30').reNote = 'Jaden stays in After-school; Aaliyah moves to K. Offered the sibling bus run.';
  F('F02').reNote = 'Ishaan staying. Meera starts K; Priya asked about after-school.';
  F('F25').sibling = 'Baby Juniper (born 3 months ago) is on the Infant waitlist for March.';
  F('F12').complaint = 'Disputed a $45 late-pickup fee from November. Said she is "looking at other places."';

  LAPSED.forEach(function (r) {
    families.push({
      id: r[0], parent: r[1], partner: r[2], last: r[3], center: r[4],
      children: [{ id: r[0] + 'c1', name: r[5][0], dob: dob(r[5][1], r[5][2]) }],
      status: 'lapsed', since: iso(-r[6] - 400), left: iso(-r[6]), leftReason: r[7], lastTuition: r[8], whyNow: r[9], aiDraft: r[10], fit: r[11],
      winback: 'none', language: r[0] === 'L08' ? 'Spanish' : 'English', nps: null, reStage: null, flags: [], reviewStage: 'none',
      phone: '(919) 555-0' + (phoneN++), email: lastNameEmail(r[1], r[3]), smsOptIn: r[0] !== 'L07', emailOk: true, prefers: 'Email'
    });
  });
  F('L03').winback = 'replied';
  F('L08').winback = 'step1';

  /* ---------- Communication history ---------- */
  var comms = []; var cid = 1;
  function C(fid, off, hm, ch, dir, subject, body, by, status) {
    comms.push({ id: 'm' + (cid++), fid: fid, at: iso(off, hm), ch: ch, dir: dir, subject: subject || '', body: body || '', by: by || 'Automation', status: status || '' });
  }
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  families.forEach(function (f, idx) {
    var monthsIn = Math.round((TODAY - new Date(f.since)) / (864e5 * 30.4));
    var endOff = f.status === 'lapsed' ? Math.round((new Date(f.left) - TODAY) / 864e5) : 0;
    var span = Math.min(monthsIn, 7);
    if (monthsIn <= 12 && f.status === 'active') C(f.id, -Math.round(monthsIn * 30.4) + 1, '09:10', 'email', 'out', 'Welcome to Kitebrook, ' + f.parent + '!', 'First-week guide, what to pack, and how the daily report works.', 'Automation', 'Opened');
    for (var m = 1; m <= span; m++) {
      var off = endOff - Math.round(m * 30.4) + 4;
      var mo = MONTHS[day(off).getMonth()];
      C(f.id, off, '10:00', 'email', 'out', 'The Kitebrook Monthly: ' + mo, 'Room news, the menu, dates for your calendar.', 'Automation', rnd() < 0.72 ? 'Opened' : 'Delivered');
      if (f.smsOptIn) C(f.id, off - 7, '09:00', 'sms', 'out', 'Tuition reminder', 'Hi ' + f.parent + ', a friendly heads-up from Kitebrook: tuition for ' + mo + ' is due on the 1st. Reply PAY for the link.', 'Automation', 'Delivered');
      C(f.id, off - 4, '08:30', 'billing', 'in', 'Tuition paid', mo + ' tuition received by autopay.', 'Billing', 'Paid');
      if (m <= 3 && rnd() < 0.6) C(f.id, off - 12, '16:40', 'email', 'out', 'How ' + f.children[0].name + ' is getting on', 'Monthly progress note from the room teacher, with two photos from the week.', 'Teacher', rnd() < 0.85 ? 'Opened' : 'Delivered');
    }
    if (rnd() < 0.5) C(f.id, endOff - Math.round(10 + rnd() * 70), '17:20', 'call', 'in', 'Call from ' + f.parent, pick(['Asked about the holiday closure dates.', 'Wanted to swap Friday for Monday next week.', 'Asked how nap time is going after the room move.', 'Question about the 2026 tax statement.']), 'Kendra Liu', 'Talked');
    if (rnd() < 0.35) C(f.id, endOff - Math.round(20 + rnd() * 100), '08:05', 'visit', 'in', 'Chat at drop-off', pick(['Mentioned a new job with later hours.', 'Happy with the new outdoor classroom.', 'Grandma will do Tuesday pickups this month.']), 'Dana Whitfield', '');
    if (f.reStage === 'reminded' || f.reStage === 'confirmed') C(f.id, -Math.round(9 + rnd() * 5), '10:15', 'email', 'out', 'Fall ' + business.schoolYear + ' re-enrollment is open', 'Keep ' + f.children[0].name + '\'s spot: two-minute form, no fee until July.', 'Automation', 'Opened');
    if (f.reStage === 'confirmed') C(f.id, -Math.round(1 + rnd() * 6), '20:41', 'note', 'in', 'Re-enrollment form submitted', 'Signed by ' + f.parent + ' ' + f.last + '. Same schedule, 5 days.', 'Parent portal', '');
    if (f.reStage === 'reminded') C(f.id, -2, '09:30', 'sms', 'out', 'Re-enrollment nudge', 'Hi ' + f.parent + ', ' + f.children[0].name + '\'s fall spot is saved until ' + iso(45).slice(5) + '. The form takes 2 minutes: kitebrook.example.com/re', 'Automation', 'Delivered');
  });
  // Hand-written moments
  C('F12', -6, '17:52', 'call', 'in', 'Call from Brittany', 'Upset about the $45 late-pickup fee: traffic on US-1. Said she is "looking at other places." Promised a callback from Dana.', 'Kendra Liu', 'Talked');
  C('F12', -5, '12:10', 'note', 'out', 'Director note', 'Waived fee pending a talk. Need to call back before Friday. Kayden has been out 3 of the last 6 days.', 'Dana Whitfield', '');
  C('F12', -1, '09:15', 'sms', 'out', 'Absence check-in', 'Hi Brittany, we missed Kayden this morning. Everything OK? Mr. Luis saved him a turn at the water table.', 'Automation', 'Delivered');
  C('F09', -40, '09:01', 'sms', 'in', 'Reply from Aisha', 'STOP', 'Aisha Bello', 'Opted out');
  C('F09', -40, '09:01', 'sms', 'out', 'Opt-out confirmed', 'You won\'t get texts from Kitebrook anymore. Reply START to undo.', 'Automation', 'Delivered');
  C('F09', -39, '13:30', 'note', 'out', 'Preference noted', 'Aisha prefers email only (work phone). Switched her reminders to email.', 'Marisol Vega', '');
  C('F16', -3, '10:15', 'email', 'out', 'Fall ' + business.schoolYear + ' re-enrollment is open', 'Keep Ellie\'s spot: two-minute form, no fee until July.', 'Automation', 'Bounced');
  C('F02', -1, '19:14', 'sms', 'in', 'Reply from Priya', 'Yes for Ishaan! Meera starts K at Apex Elementary in August. Do you do after-school pickup from there?', 'Priya Raman', 'Replied');
  C('F03', -20, '09:00', 'sms', 'out', 'Tuition overdue', 'Hi Megan, November tuition is 5 days late. If a payment plan helps, just reply and we\'ll set one up.', 'Automation', 'Delivered');
  C('F03', -20, '11:42', 'sms', 'in', 'Reply from Megan', 'Could I split it into two payments? Things are tight this month.', 'Megan Callahan', 'Replied');
  C('F03', -19, '10:00', 'call', 'out', 'Payment plan call', 'Set up two payments (15th and 30th). Megan grateful. Follow up in January.', 'Dana Whitfield', 'Talked');
  C('L03', -4, '21:03', 'email', 'in', 'Re: We miss Ren!', 'We\'re back in Cary on Jan 6. Is there still space in Twos? Ren still talks about the "big slide".', 'Mai Tanaka', 'Replied');
  C('L08', -2, '10:00', 'email', 'out', 'Whenever you\'re ready', 'Congratulations again on the new baby! Whenever you\'re ready to plan January…', 'Automation', 'Opened');
  comms.sort(function (a, b) { return a.at < b.at ? 1 : -1; });

  /* ---------- Child progress ---------- */
  var DOMAINS = ['Language & literacy', 'Social & emotional', 'Physical & motor', 'Thinking & problem-solving', 'Self-care'];
  var MILESTONES = {
    infant: [['Coos and babbles back', 'Turns to own name', 'Waves bye-bye'], ['Smiles at familiar adults', 'Settles with primary caregiver', 'Watches other babies'], ['Holds head steady', 'Rolls both ways', 'Sits without support'], ['Tracks moving objects', 'Looks for a dropped toy', 'Explores with hands and mouth'], ['Follows feed and nap rhythm', 'Holds own bottle', 'Finger-feeds soft foods']],
    toddler: [['Uses 10+ words', 'Points to name things', 'Follows one-step directions'], ['Plays beside other children', 'Shows affection to friends', 'Copes with drop-off'], ['Walks steadily', 'Climbs low steps', 'Scribbles with a crayon'], ['Stacks 3–4 blocks', 'Matches simple shapes', 'Pretend play (feeds a doll)'], ['Uses a spoon', 'Drinks from an open cup', 'Helps with hand-washing']],
    twos: [['Two- to three-word sentences', 'Names familiar pictures', 'Sings parts of songs'], ['Takes turns with help', 'Names feelings', 'Joins circle time'], ['Runs and stops', 'Kicks a ball', 'Turns pages one at a time'], ['Sorts by color', 'Finishes a 4-piece puzzle', 'Counts to 3'], ['Potty learning started', 'Puts on shoes with help', 'Tidies up with the song']],
    preschool: [['Tells a short story', 'Spots own name in print', 'Asks "why" questions'], ['Shares and negotiates', 'Follows class routines', 'Comforts a friend'], ['Hops on one foot', 'Uses scissors', 'Draws a person (3 parts)'], ['Counts 10 objects', 'Notices patterns', 'Sorts by two features'], ['Uses the toilet alone', 'Serves own snack', 'Zips own jacket']],
    prek: [['Writes first name', 'Rhymes words', 'Knows most letter sounds'], ['Solves conflicts with words', 'Works in small groups', 'Follows 3-step directions'], ['Skips', 'Tripod pencil grip', 'Catches a bounced ball'], ['Counts to 20', 'Adds with objects', 'Predicts what happens next'], ['Manages lunch and belongings', 'Practicing shoe-tying', 'Kindergarten-ready checklist']],
    school: [['Reads with expression', 'Finishes homework in study hour', 'Presents to the group'], ['Leads a game for younger kids', 'Includes new friends', 'Handles losing well'], ['Team sport skills', 'Bike and scooter safety', 'Fine-motor crafts'], ['Multi-step projects', 'Strategy games club', 'Science club experiments'], ['Signs self in at the desk', 'Packs own bag', 'Makes snack choices']]
  };
  var OBS = {
    infant: ['{c} rolled to reach the crinkle book today, both ways!', '{c} giggled at peekaboo with {t} and tried to pull the scarf down.', '{c} took a 90-minute nap: longest yet.'],
    toddler: ['{c} said "more apple, please" at snack: a whole sentence!', '{c} climbed the soft steps four times and clapped at the top.', '{c} fed the baby doll and tucked it in for nap.'],
    twos: ['{c} sorted all the red bears into the red bowl without help.', '{c} told a friend "I\'m mad, I want a turn" instead of grabbing. Huge!', '{c} finished the farm puzzle and asked for a harder one.'],
    preschool: ['{c} counted 12 acorns on the nature walk and grouped them by size.', '{c} wrote the first letter of their name on the art.', '{c} comforted a friend who missed mom and shared the reading corner.'],
    prek: ['{c} wrote their full name on the sign-in sheet today.', '{c} made up rhymes for the whole group: "cat, hat, splat!"', '{c} predicted the ice would melt "because the sun is hot". Science brain!'],
    school: ['{c} led the 5-year-olds in freeze tag and explained the rules kindly.', '{c} finished math homework in study hour and helped a friend.', '{c} built a marble run with three turns in science club.']
  };
  var OBS_DOM = { infant: [2, 1, 4], toddler: [0, 2, 3], twos: [3, 1, 3], preschool: [3, 0, 1], prek: [0, 0, 3], school: [1, 3, 3] };
  function roomOf(dobIso) {
    var m = (TODAY - new Date(dobIso)) / (864e5 * 30.44);
    return m < 12 ? 'infant' : m < 24 ? 'toddler' : m < 36 ? 'twos' : m < 48 ? 'preschool' : m < 60 ? 'prek' : 'school';
  }
  var progress = {};
  families.forEach(function (f) {
    if (f.status !== 'active') return;
    f.children.forEach(function (c) {
      var room = roomOf(c.dob);
      var bias = rnd();
      var stat = MILESTONES[room].map(function (items) {
        return items.map(function () { var r = rnd() + bias * 0.35; return r > 0.85 ? 'secure' : r > 0.45 ? 'developing' : 'emerging'; });
      });
      var t = business.rooms.filter(function (r) { return r.id === room; })[0].teacher[f.center];
      var obs = [];
      for (var i = 0; i < 3; i++) obs.push({ at: iso(-Math.round(2 + i * 9 + rnd() * 6), '15:' + (10 + i * 11)), domain: DOMAINS[OBS_DOM[room][i]], text: OBS[room][i].replace('{c}', c.name).replace('{t}', t), by: t });
      progress[c.id] = { status: stat, obs: obs, conference: iso(Math.round(6 + rnd() * 50)), lastShared: rnd() < 0.55 ? iso(-Math.round(3 + rnd() * 25)) : null };
    });
  });

  /* ---------- SMS automations ---------- */
  var smsRules = [
    { id: 'tuition', on: true, when: 'tuition is <b>3 days</b> from due', then: 'text the parent a reminder at <b>9:00 AM</b>', next: iso(1, '09:00'), sent30: 31,
      template: 'Hi {parent_first}, a friendly heads-up from Kitebrook: tuition for {month} is due on the 1st. Reply PAY for your link, or HELP if you\'d like a payment plan.' },
    { id: 'absence', on: true, when: 'a child isn\'t signed in <b>30 min</b> after their usual time', then: 'text the parent → if no reply in <b>45 min</b>, create a call task for the director', next: 'Every school day, 7:00–10:30 AM', sent30: 58,
      template: 'Hi {parent_first}, we missed {child_first} this morning. Everything OK? Just reply here and we\'ll let {teacher} know. Kitebrook {center}, {center_phone}' },
    { id: 'closure', on: true, when: 'there\'s a closure or event <b>tomorrow</b>', then: 'text every family at that center at <b>6:00 PM</b>', next: iso(14, '18:00'), sent30: 64,
      template: 'Reminder from Kitebrook {center}: {event} is tomorrow. See you there, {parent_first}!' },
    { id: 'reenroll', on: true, when: 'a re-enrollment form is still open <b>7 days</b> after the email', then: 'send a nudge text, then a second one 7 days later', next: iso(2, '09:30'), sent30: 22,
      template: 'Hi {parent_first}, {child_first}\'s fall spot is saved until {deadline}. The form takes 2 minutes: kitebrook.example.com/re' },
    { id: 'birthday', on: true, when: 'it\'s a child\'s <b>birthday</b>', then: 'text a birthday note signed by their teacher at <b>7:30 AM</b>', next: iso(1, '07:30'), sent30: 9,
      template: 'Happy birthday, {child_first}! 🎈 {teacher} and the {room} crew have a crown waiting. Have the best day, {parent_first}!' },
    { id: 'latepick', on: false, when: 'pickup is <b>10 min</b> late', then: 'text all authorized pickups for that child', next: 'Paused', sent30: 0,
      template: 'Hi {parent_first}, it\'s 10 past closing and {child_first} is having fun with {teacher}. Are you on your way? Late fees start at 6:15.' }
  ];
  var smsLog = [];
  var actives = families.filter(function (f) { return f.status === 'active'; });
  var ruleNames = { tuition: 'Tuition reminder', absence: 'Absence check-in', closure: 'Event reminder', reenroll: 'Re-enrollment nudge', birthday: 'Birthday note' };
  for (var s = 0; s < 46; s++) {
    var fam = pick(actives); var rule = pick(['tuition', 'tuition', 'absence', 'absence', 'closure', 'reenroll', 'birthday']);
    var r = rnd();
    var st = !fam.smsOptIn ? 'Opted out' : r < 0.05 ? 'Failed' : r < 0.3 ? 'Replied' : 'Delivered';
    smsLog.push({ id: 's' + s, fid: fam.id, rule: rule, name: ruleNames[rule], at: iso(-Math.floor(rnd() * 30), (7 + Math.floor(rnd() * 11)) + ':' + (10 + Math.floor(rnd() * 49))), status: st });
  }
  smsLog.sort(function (a, b) { return a.at < b.at ? 1 : -1; });

  /* ---------- Email reminders ---------- */
  var emailTemplates = [
    { id: 'tuition', name: 'Tuition due', trigger: '3 days before tuition is due', on: true, sent: 412, open: 71, click: 38,
      subject: '{month} tuition is due on the 1st', pre: 'Autopay families: nothing to do.',
      body: 'Hi {parent_first},\n\nJust a heads-up that {month} tuition for {child_first} is due on the 1st. If you\'re on autopay, you\'re all set.\n\nIf this month is a stretch, reply to this email. We\'d much rather set up a plan than have you worry.\n\nThanks,\n{director}', cta: 'Pay tuition' },
    { id: 'progress', name: 'Monthly progress note', trigger: 'Last Friday of the month', on: true, sent: 318, open: 86, click: 52,
      subject: 'How {child_first} got on this month', pre: 'Three things {teacher} noticed, and two photos.',
      body: 'Hi {parent_first},\n\nHere\'s {child_first}\'s month in the {room} room. {teacher} picked three moments worth telling you about, plus what we\'re working on next.\n\nAsk {child_first} about the water table: apparently it was "the best day ever."\n\n{teacher} & the {room} team', cta: 'See the full note' },
    { id: 'reenroll', name: 'Re-enrollment open', trigger: '60 days before the deadline', on: true, sent: 35, open: 89, click: 63,
      subject: 'Keep {child_first}\'s spot for fall {year}', pre: 'Two-minute form. No fee until July.',
      body: 'Hi {parent_first},\n\nFall {year} re-enrollment is open, and current families get first pick of spots before we open the waitlist on {deadline}.\n\n{child_first} would move up to {next_room} with the same friends. The form takes two minutes and there\'s no fee until July.\n\nAny questions, just hit reply.\n\n{director}', cta: 'Keep my spot' },
    { id: 'event', name: 'Event reminder', trigger: '2 days before an event', on: true, sent: 204, open: 64, click: 29,
      subject: 'See you at {event}?', pre: 'Tap once to RSVP.',
      body: 'Hi {parent_first},\n\n{event} is on {event_date} at Kitebrook {center}. Grown-ups, siblings and grandparents are all welcome.\n\nOne tap below lets {teacher} know how many cups of cocoa to make.\n\nSee you there!', cta: 'RSVP' },
    { id: 'review', name: 'Review request', trigger: 'After 60 days enrolled, then once a year', on: true, sent: 46, open: 77, click: 41,
      subject: 'Would you tell other parents about Kitebrook?', pre: 'Thirty seconds, and it really helps.',
      body: 'Hi {parent_first},\n\nMost families find us because another parent said something kind online. If you have thirty seconds, we\'d be grateful for an honest review: what\'s working and what isn\'t.\n\nThank you for trusting us with {child_first}.\n\n{director}', cta: 'Leave a review' },
    { id: 'winback', name: 'We\'d love to have you back', trigger: 'Win-back campaign, step 1', on: true, sent: 18, open: 81, click: 33,
      subject: '{child_first}\'s friends still ask about them', pre: 'A note from {center}, and what\'s changed.',
      body: 'Hi {parent_first},\n\nIt\'s been a little while, and we wanted to say hello. A few things have changed since {child_first} was with us, and one of them might matter to you.\n\nIf the timing is right, we\'d love to show you around again. If not, no pressure at all.\n\n{director}', cta: 'Book a visit' }
  ];

  /* ---------- Events ---------- */
  var events = [
    { id: 'e1', title: 'Winter sing-along & cocoa', date: iso(15), time: '4:30 PM', center: 'all', type: 'event', rsvp: true },
    { id: 'e2', title: 'Pajama & pancake morning', date: iso(8), time: '7:30 AM', center: 'cary', type: 'event', rsvp: true },
    { id: 'e3', title: 'Holiday closure', date: iso(21), time: 'All day', center: 'all', type: 'closure', rsvp: false, days: 9 },
    { id: 'e4', title: 'Parent–teacher conferences', date: iso(36), time: '3:00–6:00 PM', center: 'all', type: 'event', rsvp: true },
    { id: 'e5', title: 'Fall ' + business.schoolYear + ' info night', date: iso(41), time: '6:00 PM', center: 'apex', type: 'event', rsvp: true },
    { id: 'e6', title: 'Grown-ups breakfast', date: iso(-6), time: '7:30 AM', center: 'apex', type: 'event', rsvp: true }
  ];
  var rsvps = {};
  events.forEach(function (e) {
    if (!e.rsvp) return;
    rsvps[e.id] = {};
    actives.forEach(function (f) {
      if (e.center !== 'all' && f.center !== e.center) return;
      var r = rnd();
      rsvps[e.id][f.id] = r < 0.5 ? 'yes' : r < 0.62 ? 'no' : 'pending';
    });
  });
  var birthdayAuto = {};

  /* ---------- Absences today ---------- */
  var absences = [
    { id: 'a1', cid: 'F03c1', usual: '7:45', state: 'open', reason: '', steps: [] },
    { id: 'a2', cid: 'F09c1', usual: '8:00', state: 'open', reason: '', steps: [] },
    { id: 'a3', cid: 'F12c1', usual: '8:45', state: 'open', reason: '', steps: [{ t: '9:15', text: 'Text sent (automation)' }], escalateIn: 35 },
    { id: 'a4', cid: 'F21c1', usual: '8:30', state: 'open', reason: '', steps: [{ t: '9:00', text: 'Text sent (automation)' }], escalateIn: 20 },
    { id: 'a5', cid: 'F22c1', usual: '8:30', state: 'open', reason: '', steps: [] },
    { id: 'a6', cid: 'F04c1', usual: '8:00', state: 'resolved', reason: 'Sick', steps: [{ t: '7:02', text: 'Carlos texted: "Sofia has a fever, keeping her home"' }] },
    { id: 'a7', cid: 'F20c1', usual: '8:15', state: 'resolved', reason: 'Vacation', steps: [{ t: 'Mon', text: 'Pre-reported in the parent app: away until Monday' }] },
    { id: 'a8', cid: 'F26c1', usual: '9:00', state: 'open', reason: '', steps: [] }
  ];
  // last 14 school days, 1 = absent, for children whose attendance is slipping
  var streaks = [
    { cid: 'F12c1', days: [0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1], note: 'Fee dispute open, see the call note' },
    { cid: 'F26c1', days: [0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1], note: 'New job with later hours, per drop-off chat' },
    { cid: 'F33c1', days: [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0], note: 'Enrolled 5 months; Portuguese speaker' },
    { cid: 'F16c1', days: [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0], note: 'Email is bouncing: confirm contact details' }
  ];

  /* ---------- Segments ---------- */
  var segments = [
    { id: 'sg1', name: 'Kindergarten-bound', rules: [{ f: 'tag', op: 'has', v: 'kBound' }] },
    { id: 'sg2', name: 'Not yet re-enrolled', rules: [{ f: 'reStage', op: 'is', v: 'not-asked' }, { f: 'status', op: 'is', v: 'active' }] },
    { id: 'sg3', name: 'Promoters (NPS 9–10)', rules: [{ f: 'nps', op: 'gte', v: '9' }] },
    { id: 'sg4', name: 'Spanish-speaking families', rules: [{ f: 'language', op: 'is', v: 'Spanish' }] },
    { id: 'sg5', name: 'New families (< 6 months)', rules: [{ f: 'months', op: 'lte', v: '6' }, { f: 'status', op: 'is', v: 'active' }] },
    { id: 'sg6', name: 'Lapsed in the last year', rules: [{ f: 'status', op: 'is', v: 'lapsed' }, { f: 'leftDays', op: 'lte', v: '365' }] },
    { id: 'sg7', name: 'Late payers', rules: [{ f: 'tag', op: 'has', v: 'latePay' }] }
  ];

  /* ---------- Reviews ---------- */
  var reviews = [
    { id: 'r1', fid: 'F06', who: 'Emily H.', site: 'Google', stars: 5, at: iso(-3), center: 'cary', text: 'Olive was so shy when she started in Twos. Mr. Luis gave her a "job" every morning (watering the bean plants) and now she runs in. The daily photos keep me sane at work.', reply: '',
      draft: 'Emily, thank you! Mr. Luis will be thrilled. Olive takes her bean-watering job very seriously, and we love seeing her run in each morning. See you at the sing-along!' },
    { id: 'r2', fid: 'F18', who: 'Ashley C.', site: 'Google', stars: 5, at: iso(-11), center: 'apex', text: 'Two years at Apex and I\'ve never once wondered how Harper\'s day went. They text if she\'s off, they call if it\'s serious, and they remember everything.', reply: 'Thank you, Ashley! Harper makes it easy to remember things. She tells us everything too. —Marisol' },
    { id: 'r3', fid: 'F13', who: 'Grace M.', site: 'Facebook', stars: 5, at: iso(-19), center: 'apex', text: 'Both our kids are here. Kofi\'s Pre-K prep has been fantastic and the infant room with Ms. Dolores is calm and warm. Pickup line could be faster though!', reply: '',
      draft: 'Thank you, Grace, and fair point on pickup! We\'re adding a second check-out tablet at Apex in January, so evenings should move faster. Kofi and Abena brighten our days.' },
    { id: 'r4', fid: 'F01', who: 'Jordan O.', site: 'Google', stars: 4, at: iso(-27), center: 'cary', text: 'Teachers are lovely and Amara has grown so much. Knocked a star off because tuition went up mid-year, but the communication about it was honest.', reply: '',
      draft: 'Thanks for the honest review, Jordan. You\'re right that the January increase landed mid-year; from next fall we\'ll announce rates before re-enrollment opens. Amara has had a big year and we\'re proud of her.' },
    { id: 'r5', fid: 'F23', who: 'Sarah F.', site: 'Google', stars: 5, at: iso(-34), center: 'cary', text: 'Returning to work with a 3-month-old was terrifying. Ms. Keri sent me a nap photo by 10am on day one and I cried in my car (good tears).', reply: 'Sarah, we teared up reading this. Noa is in great hands, and so are you. —Dana' },
    { id: 'r6', fid: 'F20', who: 'Lin Z.', site: 'Facebook', stars: 5, at: iso(-48), center: 'apex', text: 'Ethan comes home singing songs in English and Mandarin. Love that the teachers asked us to teach them a few words too.', reply: '' ,
      draft: 'Lin, xièxie! Ms. Carmen is still practicing her tones. Thank you for sharing your songs with the whole Preschool room.' }
  ];
  var reviewRules = [
    { id: 'days', on: true, label: 'Enrolled at least <b>60 days</b>' },
    { id: 'complaint', on: true, label: 'No open complaint or billing dispute' },
    { id: 'recent', on: true, label: 'Not asked in the last <b>6 months</b>' },
    { id: 'consent', on: true, label: 'Has an SMS or email we can use' }
  ];

  /* ---------- Win-back campaign ---------- */
  var campaign = [
    { day: 0, ch: 'Email', text: 'Personal note from the director: what changed since they left (uses the AI draft line).' },
    { day: 5, ch: 'SMS', text: 'Short text: "Would a visit next week work? Reply with a day and we\'ll hold a spot."' },
    { day: 12, ch: 'Call task', text: 'Call from the family\'s old room teacher or Dana. Log the outcome.' }
  ];

  /* ---------- Trends for the overview ---------- */
  var retention12 = [86.1, 86.8, 87.4, 87.0, 88.2, 88.9, 89.3, 88.7, 89.9, 90.4, 90.8, 91.4];
  var touch12 = [212, 236, 228, 251, 260, 244, 273, 289, 301, 296, 318, 331];

  var log = [
    { at: iso(0, '09:15'), text: 'Absence text sent to <b>Brittany Shaw</b> (Kayden, Twos)', route: 'retention/absence-follow-up' },
    { at: iso(0, '09:00'), text: 'Absence text sent to <b>Katie Murphy</b> (Rowan, Toddlers)', route: 'retention/absence-follow-up' },
    { at: iso(0, '07:30'), text: 'Birthday note sent to <b>Chris & Jess Patel-Moore</b>: Ruby turns 2', route: 'retention/birthdays-events' },
    { at: iso(-1, '19:14'), text: '<b>Priya Raman</b> replied to the re-enrollment nudge', route: 'retention/communication-history/F02' },
    { at: iso(-1, '16:02'), text: 'New 5★ Google review from <b>Emily H.</b>', route: 'retention/review-requests' },
    { at: iso(-2, '09:30'), text: '10 re-enrollment nudges sent', route: 'retention/re-enrollment' },
    { at: iso(-3, '10:15'), text: 'Email to <b>Natalie Brooks</b> bounced', route: 'retention/communication-history/F16' },
    { at: iso(-4, '21:03'), text: '<b>Mai Tanaka</b> replied to the win-back email: back Jan 6', route: 'retention/reactivation' }
  ];
  var notes = [
    { id: 'n1', text: 'Kayden Shaw not signed in: call task due at 10:00 if Brittany doesn\'t reply', route: 'retention/absence-follow-up', unread: true },
    { id: 'n2', text: '3 families still unconfirmed after 2 re-enrollment reminders', route: 'retention/re-enrollment', unread: true },
    { id: 'n3', text: 'Email bounced: natalie.brooks@example.com', route: 'retention/communication-history/F16', unread: true },
    { id: 'n4', text: 'Mai Tanaka wants a Twos spot from Jan 6', route: 'retention/reactivation', unread: false },
    { id: 'n5', text: 'New 5★ review on Google from Emily H.', route: 'retention/review-requests', unread: false }
  ];

  window.DEMO = {
    version: 4,
    today: iso(0),
    business: business,
    domains: DOMAINS,
    milestones: MILESTONES,
    roomOf: roomOf,
    seed: function () {
      return JSON.parse(JSON.stringify({
        families: families, comms: comms, progress: progress, smsRules: smsRules, smsLog: smsLog,
        emailTemplates: emailTemplates, events: events, rsvps: rsvps, birthdayAuto: birthdayAuto,
        absences: absences, streaks: streaks, segments: segments, reviews: reviews, reviewRules: reviewRules,
        campaign: campaign, retention12: retention12, touch12: touch12, log: log, notes: notes,
        counters: { reactivated: 2, reactivatedRevenue: 2 * 1290 * 12 }
      }));
    }
  };
})();
