// Content model. Add a type or field here and the atlas, editor, cards and quiz all pick it up.
//   opt: may be left empty in built-in content
//   own: filled in by you it makes a flashcard, built in it does not
//   list: one item per line in the editor     card: flashcard prompt ({n} = entry name)     quiz: also asked as multiple choice, under this topic of js/questions.js     who: asked the other way round, the text given and the name wanted
const REGIONS = [
  ['spine','Spine'],['shoulder','Shoulder'],['arm','Arm'],['elbow','Elbow'],['forearm','Forearm'],['hand','Wrist and hand'],
  ['hip','Pelvis and hip'],['thigh','Thigh'],['knee','Knee'],['leg','Leg'],['foot','Foot and ankle']
];
const TYPES = {
  muscle: { label:'Muscle', plural:'Muscles', fields:{
    origin:{label:'Origin', card:'Origin of {n}?', quiz:'attach'},
    insertion:{label:'Insertion', card:'Insertion of {n}?', quiz:'attach'},
    nerve:{label:'Nerve', card:'Nerve supply of {n}, with roots?', quiz:'nerve', ask:'Which nerve supplies {n}?', plus:'roots'},
    roots:{label:'Roots'},
    action:{label:'Action', card:'Main action of {n}?', quiz:'function'},
    relations:{label:'Relations', card:'Key relations of {n}?', opt:true},
    blood:{v:3, label:'Blood supply', card:'Blood supply of {n}?', opt:true, own:true},
    pearl:{label:'Clinical point'} }},
  nerve: { label:'Nerve', plural:'Nerves', fields:{
    roots:{label:'Roots', card:'Root values of the {n}?', quiz:'nerve'},
    course:{label:'Course'},
    motor:{label:'Motor', card:'What does the {n} supply (motor)?', quiz:'nerve', ask:'Motor supply of the {n}?'},
    sensory:{label:'Sensory', card:'Sensory territory of the {n}?', quiz:'nerve'},
    risk:{label:'Where it is at risk', card:'Where is the {n} at risk?', quiz:'clinical', who:'Which nerve is most at risk here?'},
    test:{label:'Bedside test', card:'How do you test the {n}?', quiz:'clinical', who:'Which nerve does this test?'},
    lost:{v:6, label:'If it is injured', opt:true} }},
  approach: { label:'Approach', plural:'Surgical approaches', fields:{
    site:{label:'Site', pick:'By region', opt:true, v:4},
    use:{label:'Indications'},
    position:{label:'Positioning'},
    surface:{label:'Surface landmarks', list:true, card:'Surface landmarks of the {n} approach?', opt:true, v:4},
    incision:{label:'Incision', v:4},
    plane:{label:'Internervous plane', card:'Internervous plane of the {n} approach?', quiz:'surgical'},
    layers:{label:'Layer by layer', list:true, card:'Talk through the layers of the {n} approach.'},
    deep:{label:'Number of the first deep layer', v:4},
    bounds:{label:'Boundaries', list:true, v:4},
    danger:{label:'Structures at risk', list:true, card:'Structures at risk in the {n} approach?'},
    protect:{label:'How to protect them', list:true, card:'How are the structures at risk protected in the {n} approach?', opt:true, v:4},
    compl:{label:'Complications', list:true, card:'Complications of the {n} approach?', opt:true, v:4},
    pearl:{label:'Clinical point', v:4},
    extend:{label:'Extension'} }},
  space: { label:'Space', plural:'Spaces and compartments', fields:{
    bounds:{label:'Boundaries', list:true, card:'Boundaries of the {n}?'},
    contents:{label:'Contents', list:true, card:'Contents of the {n}?'},
    pearl:{label:'Clinical point'} }},
  bone: { label:'Bone', plural:'Bones', fields:{
    landmarks:{label:'Landmarks', list:true, card:'Main landmarks of the {n}?'},
    attach:{label:'Attachments', list:true, card:'What attaches where on the {n}?'},
    blood:{v:3, label:'Blood supply', card:'Blood supply of the {n}?', opt:true},
    pearl:{label:'Clinical point'} }},
  joint: { label:'Joint', plural:'Joints and ligaments', fields:{
    kind:{label:'Type'},
    ligaments:{label:'Ligaments and stabilisers', list:true, card:'Ligaments and stabilisers of the {n}?'},
    motion:{label:'Movement', card:'Movements of the {n}?'},
    pearl:{label:'Clinical point'} }},
  ligament: { label:'Ligament', plural:'Ligaments', fields:{
    attach:{label:'Attachments', card:'Attachments of the {n}?', quiz:'attach'},
    role:{label:'Function', card:'What does the {n} do?', quiz:'function', ask:'Main function of the {n}?'},
    pearl:{label:'Clinical point'} }},
  portal: { label:'Portal', plural:'Arthroscopy portals', fields:{
    place:{label:'Placement', card:'Where do you place the {n}?', quiz:'surgical', who:'Which portal goes here?'},
    risk:{label:'At risk', card:'What is at risk at the {n}?'},
    view:{label:'Use', card:'What is the {n} used for?'} }},
  procedure: { label:'Injection', plural:'Injections and aspirations', fields:{
    landmark:{label:'Landmark', card:'Landmark for the {n}?'},
    steps:{label:'Steps', list:true, card:'Steps of the {n}?'},
    pearl:{label:'Clinical point'} }},
  injury: { label:'Injury or condition', plural:'Injuries and conditions', fields:{
    mech:{v:6, label:'Mechanism of injury', opt:true},
    why:{label:'Anatomy behind it', card:'What anatomy explains {n}?', quiz:'clinical', who:'Which condition does this explain?'},
    classes:{label:'Classification', list:true, card:'Classify {n}.', opt:true},
    risk:{label:'At risk', card:'What is at risk with {n}?'},
    neuro:{v:6, label:'Nerves and vessels', opt:true},
    exam:{v:6, label:'Clinical assessment', list:true, opt:true},
    pearl:{label:'Look for'},
    imaging:{v:6, label:'Imaging anatomy', list:true, opt:true},
    doubt:{v:6, label:'Less certain', opt:true} }},
  test: { label:'Examination test', plural:'Examination tests', fields:{
    purpose:{v:6, label:'Purpose', opt:true},
    roots:{v:6, label:'Nerve roots involved', opt:true},
    how:{label:'How', card:'How do you perform the {n}?'},
    means:{label:'Positive when', card:'What does a positive {n} show?', quiz:'clinical'},
    read:{v:6, label:'Clinical interpretation', opt:true},
    limits:{v:6, label:'Limitations', opt:true} }},
  imaging: { label:'Imaging', plural:'Imaging', fields:{
    kind:{label:'Kind of image'},
    take:{label:'How it is taken'},
    shows:{label:'Landmarks to find', list:true, card:'Which landmarks do you look for on the {n}?'},
    lines:{label:'Lines and measurements', list:true, card:'Lines and measurements on the {n}?', opt:true},
    used:{label:'Asked for in'},
    limits:{label:'What it can miss'} }},
  vessel: { label:'Vessel', plural:'Vessels', fields:{
    origin:{label:'Begins', card:'Where does the {n} begin and end?'},
    course:{label:'Course', card:'Course of the {n}?'},
    branches:{label:'Branches', list:true, card:'Branches of the {n}?'},
    risk:{label:'Where it is at risk', card:'Where is the {n} at risk?'},
    lost:{v:6, label:'If it is injured', opt:true} }},
  root: { label:'Root', plural:'Spinal roots', fields:{
    motor:{label:'Key motor', card:'Key motor function of {n}?', quiz:'nerve'},
    sensory:{label:'Key sensory point', card:'Key sensory area of {n}?', quiz:'nerve'},
    reflex:{label:'Reflex', card:'Reflex for {n}?'} }},
  fact: { label:'Key fact', plural:'Key facts', fields:{
    prompt:{label:'Question'},
    answer:{label:'Answer', card:'{prompt}'},
    pearl:{label:'Why it matters'} }}
};
// v: the release a field came with. An entry edited before that borrows it from the built-in one.
// Every type can also carry these. All are optional, and none makes a flashcard. data/db.js fills them.
const HEAD={formal:{v:3,label:'Anatomical name'},aka:{v:3,label:'Also called',list:true},cls:{v:3,label:'Classification'}}, TAIL={parts:{v:3,label:'Includes',list:true},vary:{v:3,label:'Variations'},src:{v:3,label:'Other sources'}};
for(const d of Object.values(TYPES)) d.fields={...HEAD,...d.fields,...TAIL,netter:{label:'Netter page'},sobotta:{label:'Sobotta page'},yokochi:{label:'Yokochi page'}};
TYPES.approach.fields.campbell={label:'Campbell page', v:4};
// Quiz options from the same family are never offered together, as both could be argued correct.
const FAMILIES = [/radial|interosseous nerve \(PIN/i,/median|AIN/,/ulnar/i,/tibial|plantar|sciatic/i,/peroneal|sciatic/i,/^none/i,/subscapular n/i,/femoral/i,/scapholunate|carpal instab/i,/superior labr|biceps/i,/impingement|supraspinatus/i,/ACL|anterior cruciate/i,/PCL|posterior cruciate|posterolateral corner/i,/sacroiliac|hip joint/i,/root|cervical/i,/myelopathy|upper motor/i,/carpal tunnel|median/i,/syndesmo|deltoid/i,/subscapularis/i,/infraspinatus/i,/anterior.*instability/i];
// Nor are two where one only adds words to the other: "S1, S2" and "S1, S2 (from the tibial nerve)".
const words = s => new Set(s.toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>!/^(a|and|by|from|in|of|on|or|the|to|with)$/.test(w)));
const within = (a,b) => { const A=words(a), B=words(b); return [...A].every(w=>B.has(w)) || [...B].every(w=>A.has(w)); };
const related = (a,b) => within(a,b) || FAMILIES.some(r => r.test(a) && r.test(b));

// Where an approach belongs. Set by its site, or else by its region; a spine approach without a site has no level.
const SITES=[['shoulder','Shoulder'],['humerus','Humerus'],['elbow','Elbow'],['forearm','Forearm'],['wrist','Wrist and hand'],['pelvis','Pelvis and acetabulum'],['hip','Hip'],['femur','Femur'],['knee','Knee'],['tibia','Tibia'],['ankle','Ankle'],['foot','Foot'],['cervical','Cervical spine'],['thoracic','Thoracic spine'],['lumbar','Lumbar spine']], NOSITE=['spine','Spine, no level set'];
const siteOf=e=>SITES.some(s=>s[0]===e.site)?e.site:{arm:'humerus',hand:'wrist',thigh:'femur',leg:'tibia',foot:'ankle'}[e.region]||e.region;

const BASE = [];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const add = (type,region,name,o) => BASE.push({id:slug(type+'-'+name),type,region,name,...o});
