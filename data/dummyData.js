// Dummy data for UI development — replaces empty API responses

function ago(days, hours = 12, mins = 0) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, mins, 0, 0);
  return d.toISOString();
}
const t = (h, m = 0) => ago(0, h, m);
const y = (h, m = 0) => ago(1, h, m);
const sat = (h, m = 0) => ago(2, h, m);
const fri = (h, m = 0) => ago(3, h, m);

export const DUMMY_RECENTS = [
  { id: 'r1',  name: 'Metuchen NJ',          phone: '+17325551001', unread: 1 },
  { id: 'r2',  name: 'USG',                  phone: '+15515552002', unread: 1 },
  { id: 'r3',  name: 'Headwit Global',        phone: '+19725553003', unread: 0 },
  { id: 'r4',  name: '(972) 433-9780',        phone: '+19724339780', unread: 0 },
  { id: 'r5',  name: 'Prosper TX',            phone: '+19725555005', unread: 0 },
  { id: 'r6',  name: 'Plainsboro NJ',         phone: '+16095556006', unread: 0 },
  { id: 'r7',  name: 'Sandeep Singh Dafauti', phone: '+14345557007', unread: 0 },
  { id: 'r8',  name: 'Vdartinc',              phone: '+17705558008', unread: 0 },
  { id: 'r9',  name: '(434) 808-6236',        phone: '+14348086236', unread: 0 },
  { id: 'r10', name: 'Elk Creek Va',          phone: '+18045559010', unread: 0 },
  { id: 'r11', name: '(839) 888-3288',        phone: '+18398883288', unread: 0 },
];

function mkCall(id, name, phone, dir, status, startedAt, dur = 0, starred = false, read = true, vmUrl = null, vmText = null) {
  return {
    id, direction: dir, status,
    from_number: dir === 'inbound'  ? phone : '+12025550000',
    to_number:   dir === 'outbound' ? phone : '+12025550000',
    started_at: startedAt,
    ended_at: dur > 0 ? new Date(new Date(startedAt).getTime() + dur * 1000).toISOString() : null,
    duration_seconds: dur,
    is_read: read, is_starred: starred,
    voicemail_url: vmUrl,
    voicemail_transcription: vmText,
    recording_url: null,
    contact: name && !name.startsWith('(') ? { name, company: null } : null,
  };
}

export const DUMMY_CALLS = [
  mkCall('c1',  'Metuchen NJ',          '+17325551001', 'inbound',  'missed',    t(19,2),  0,   false, false),
  mkCall('c2',  'USG',                  '+15515552002', 'inbound',  'missed',    t(18,59), 0,   false, false),
  mkCall('c3',  'Headwit Global',        '+19725553003', 'inbound',  'missed',    t(18,41), 0,   false, true),
  mkCall('c4',  'Prosper TX',            '+19725555005', 'inbound',  'missed',    t(4,54),  0,   false, true),
  mkCall('c5',  'Prosper TX',            '+19725555005', 'inbound',  'missed',    t(4,53),  0,   false, true),
  mkCall('c6',  'Prosper TX',            '+19725555005', 'inbound',  'missed',    t(4,53),  0,   false, true),
  mkCall('c7',  'Prosper TX',            '+19725555005', 'inbound',  'missed',    t(4,53),  0,   false, true),
  mkCall('c8',  'Plainsboro NJ',         '+16095556006', 'inbound',  'missed',    t(3,1),   0,   false, true),
  mkCall('c9',  'Sandeep Singh Dafauti', '+14345557007', 'inbound',  'missed',    t(2,43),  0,   false, true),
  mkCall('c10', 'Vdartinc',              '+17705558008', 'inbound',  'missed',    t(1,6),   0,   false, true),
  mkCall('c11', 'Vdartinc',              '+17705558008', 'inbound',  'missed',    t(0,55),  0,   false, true),
  mkCall('c12', 'Elk Creek Va',          '+18045559010', 'inbound',  'missed',    y(22,14), 0,   false, true),
  mkCall('c13', '(972) 433-9780',        '+19724339780', 'inbound',  'missed',    y(21,30), 0,   false, true),
  mkCall('c14', 'Tanisha Systems',       '+14045553456', 'inbound',  'missed',    y(14,30), 0,   false, false),
  mkCall('c15', '(425) 315-7533',        '+14253157533', 'inbound',  'no-answer', y(11,20), 0,   false, false),
  mkCall('c16', 'Red Oak TX',            '+19035551234', 'inbound',  'missed',    y(10,15), 0,   false, false),
  mkCall('c17', 'FUTUREMINDZ LLC',       '+17135552345', 'inbound',  'missed',    y(9,0),   0,   false, false),
  mkCall('c18', '(616) 800-7389',        '+16168007389', 'inbound',  'missed',    y(8,30),  0,   false, false),
  mkCall('c19', 'Oldd Almd Ca',          '+14085553456', 'inbound',  'missed',    sat(16),  0,   false, true),
  mkCall('c20', 'Fmk Olivr Ca',          '+14085554567', 'inbound',  'missed',    sat(15,30),0,  false, true),
  mkCall('c21', 'Columbus OH',           '+16145555678', 'inbound',  'completed', sat(14),  185, false, true),
  mkCall('c22', 'Metuchen NJ',           '+17325551001', 'inbound',  'missed',    ago(5,19,57), 0, false, true),
  mkCall('c23', 'Metuchen NJ',           '+17325551001', 'inbound',  'missed',    ago(7,1,53),  0, false, true),
  mkCall('c24', 'USG',                   '+15515552002', 'outbound', 'completed', y(10,0),  120, false, true),
  mkCall('c25', 'Sandeep Singh Dafauti', '+14345557007', 'outbound', 'completed', sat(15,30),240,false, true),
  mkCall('c26', 'Elk Creek Va',          '+18045559010', 'outbound', 'completed', fri(11),  300, true,  true),
  mkCall('c27', 'Headwit Global',        '+19725553003', 'outbound', 'missed',    fri(9,15),0,   false, true),
];

export const DUMMY_VOICEMAILS = [
  mkCall('v1', 'Irvine CA',    '+19495551001', 'inbound', 'missed', y(10),   26, false, false, '__dummy__',
    "Hi, my name is Mary from Indeed. I wanted to reach out and let you know we've scheduled a preliminary call regarding your application a month ago. Please let me know if you're still available for the call today or if we need to reschedule. Thank you."),
  mkCall('v2', 'Apex Systems', '+17705552001', 'inbound', 'missed', y(9),    40, false, true,  '__dummy__',
    "Hi, this is a virtual recruiter from Apex Systems. I'm calling on behalf of one of my clients about an opportunity. I'd love to learn more about your background and discuss details of the job. Let's connect over the phone — contact me on this number or I'll try again. Goodbye."),
  mkCall('v3', 'Salesforce',   '+14155553001', 'inbound', 'missed', sat(11), 15, false, true,  '__dummy__',
    "Hey, it's Liam from Salesforce calling about a job opportunity. I'm going about meeting when you have a second to get on a call. This is a great opportunity, I'd love to tell you more. Thank you."),
  mkCall('v4', 'Sandeep TX',   '+14695554001', 'inbound', 'missed', fri(14), 15, false, true,  '__dummy__',
    "Hey, it's Cram Credit from Salesforce, just calling to talk to you about a Sales Engineers position. I'll try again later. Thank you."),
  mkCall('v5', 'Gsi Alberta',  '+17805555001', 'inbound', 'missed', fri(10), 17, false, true,  '__dummy__',
    "Hi, this is calling from GSI Group regarding a DevOps Engineer position. Please give me a call back when you get a chance. Thank you."),
];

export const DUMMY_MEETINGS = [];

export const DUMMY_UNREAD = [
  { id: 'u1',  name: 'Metuchen NJ',    phone: '+17325551001', event: 'missed_call',    preview: 'Missed call',    time: t(19,3),  unread: 1 },
  { id: 'u2',  name: 'USG',            phone: '+15515552002', event: 'missed_call',    preview: 'Missed call',    time: t(19,0),  unread: 1 },
  { id: 'u3',  name: 'Tanisha Systems',phone: '+14045553456', event: 'missed_call',    preview: 'Missed call',    time: y(14,30), unread: 2 },
  { id: 'u4',  name: '(425) 315-7533', phone: '+14253157533', event: 'caller_hung_up', preview: 'Caller hung up', time: y(11,20), unread: 1 },
  { id: 'u5',  name: 'Red Oak TX',     phone: '+19035551234', event: 'missed_call',    preview: 'Missed call',    time: y(10,15), unread: 1 },
  { id: 'u6',  name: 'FUTUREMINDZ LLC',phone: '+17135552345', event: 'missed_call',    preview: 'Missed call',    time: y(9,0),   unread: 1 },
  { id: 'u7',  name: '(616) 800-7389', phone: '+16168007389', event: 'message',
    preview: 'Thanks for your interest in US Signal jobs. Reply STOP to unsubscribe. Msg & data rates may apply, frequency varies',
    time: y(8,30), unread: 1 },
  { id: 'u8',  name: 'Oldd Almd Ca',   phone: '+14085553456', event: 'missed_call',    preview: 'Missed call',    time: sat(16),  unread: 1 },
  { id: 'u9',  name: 'Fmk Olivr Ca',   phone: '+14085554567', event: 'missed_call',    preview: 'Missed call',    time: sat(15,30), unread: 1 },
  { id: 'u10', name: 'Columbus OH',    phone: '+16145555678', event: 'message',
    preview: 'Hello Hazzy, Good Afternoon and Happy Friday! This is Sandeep from Tailored Management, I have received your interest on Indeed for a Devops Engineer job at Austin, T',
    time: sat(14), unread: 2 },
];

export const DUMMY_MESSAGE_CONVERSATIONS = [
  { phone_number: '+15724155190', contact: null,
    last_message: { body: "Hi dear, I will last week and I want to connect with about developing a finance solution for you, are you free for a quick call or text?", created_at: t(16), direction: 'inbound' }, unread_count: 1 },
  { phone_number: '+14089096236', contact: null,
    last_message: { body: "I'm in NYC. Reply YES to opt into receiving SMS text notifications. Reply STOP to cancel. Msg & data rates may apply.", created_at: t(13,30), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+16168001268', contact: null,
    last_message: { body: "It's DropoutCode here! Reply YES to opt into receiving SMS text notifications. Reply STOP to cancel. Msg & data rates may apply.", created_at: t(12,30), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+15627047344', contact: null,
    last_message: { body: "Hi It's a DropoutCode here. Reply YES to opt into receiving SMS text notifications. Reply STOP to cancel. Msg & data rates may apply.", created_at: y(15), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+14696198846', contact: null,
    last_message: { body: "Hi It's DropoutCode here! Reply YES to opt into receiving SMS text notifications.", created_at: y(12,30), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+17175176798', contact: { name: 'Apex Systems' },
    last_message: { body: "Helo, I am calling you unfortunately we were unable to control data. Please let me know from your conversation with this opportunity so I can make an update.", created_at: y(11), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+12029150011', contact: { name: 'Mail Chirp' },
    last_message: { body: "Your Delta notification code is XKFNDI8. Do not share with others.", created_at: y(9,30), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+15175947279', contact: null,
    last_message: { body: "Hi Canel, can you also see the video meeting? Heading: SE:5243764325:5652743254:SE-43265324:Pending for further evaluation.", created_at: ago(2,13), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+16167807389', contact: null,
    last_message: { body: "Thanks for your interest in US Signal jobs. Reply STOP to unsubscribe. Msg & data rates may apply.", created_at: y(8,30), direction: 'inbound' }, unread_count: 0 },
  { phone_number: '+15175324776', contact: null,
    last_message: { body: "Hi Cancel, am looking for a best place showing your development understanding this companies and the IT world", created_at: ago(2,14), direction: 'inbound' }, unread_count: 0 },
];

export function getDummyPersonHistory(phone) {
  const map = {
    '+17325551001': [
      { id: 'ph1', type: 'missed_call', label: 'Missed call with Metuchen', from: 'Other: (732) 452-1006', to: '(628) 203-5090', time: ago(7, 1, 53) },
      { id: 'ph2', type: 'missed_call', label: 'Missed call with Metuchen', from: 'Other: (732) 452-1006', to: '(614) 391-2009', time: ago(5, 19, 57) },
      { id: 'ph3', type: 'missed_call', label: 'Missed call with Metuchen', from: 'Other: (732) 452-1006', to: 'Dialpad (425) 209-0697', time: t(19, 3), isNew: true },
    ],
    '+15515552002': [
      { id: 'ph4', type: 'missed_call', label: 'Missed call with USG', from: 'USG', to: 'Dialpad (425) 209-0697', time: t(19, 0), isNew: true },
    ],
    '+19725553003': [
      { id: 'ph5', type: 'incoming_call', label: 'Incoming call from Headwit Global', from: 'Headwit Global', to: 'Dialpad', time: t(18, 41) },
      { id: 'ph6', type: 'outgoing_call', label: 'Outgoing call to Headwit Global', from: 'Dialpad', to: 'Headwit Global', time: fri(9, 15) },
    ],
  };
  if (map[phone]) return map[phone];
  return [
    { id: 'ph_def', type: 'missed_call', label: 'Missed call', from: 'Unknown', to: 'Dialpad', time: t(12), isNew: true },
  ];
}
