// How the parts of the body belong together: region, group, whole structure, part. And how nerves and vessels branch.
// Every line names structures that are in the 3D model; nothing here adds or renames one.
const Groups=(()=>{
  // [region, group, layer, names, also]   also = listed here too, but its home is another group
  const G=[
    ['shoulder','Rotator cuff','muscle',/^(Supraspinatus|Infraspinatus|Teres minor|Subscapularis) /],
    ['shoulder','Deltoid and teres major','muscle',/deltoid muscle|^Teres major/],
    ['shoulder','Chest to arm','muscle',/^Pectoralis minor/],
    ['shoulder','Chest to arm','muscle',/pectoralis|^Subclavius|^Serratus anterior/],
    ['shoulder','Back to arm','muscle',/trapezius|^Latissimus|^Rhomboid|^Levator scap/],
    ['shoulder','Bones','bone',/^(Clavicle|Scapula)$/],['shoulder','Bones','bone',/^Humerus$/,1],
    ['shoulder','Glenohumeral joint','joint',/glenohumeral|Glenoid labrum|Coracohumeral|Transverse humeral/],
    ['shoulder','AC joint and coracoclavicular ligaments','joint',/[Aa]cromioclavicular|^Conoid|^Trapezoid lig|Coraco-acromial/],
    ['shoulder','Sternoclavicular joint','joint',/sternoclavicular|Costoclavicular|Interclavicular/],
    ['shoulder','Scapular ligaments','joint',/transverse scapular/],
    ['shoulder','Brachial plexus','nerve',/brachial plexus/],
    ['shoulder','Nerves of the shoulder girdle','nerve',/subscapular|^Suprascapular|[Aa]xillary nerve|^Thoracodorsal|pectoral nerve|^Subclavian|^Long thoracic|^Dorsal scapular|^Accessory|^Superior lateral brachial/],
    ['arm','Anterior compartment','muscle',/biceps brachii|^Brachialis|^Coracobrachialis/],
    ['arm','Posterior compartment','muscle',/triceps brachii/],
    ['arm','Bones','bone',/^Humerus$/],
    ['elbow','Bones','bone',/^(Humerus|Radius|Ulna)$/,1],
    ['elbow','Joint capsule and ligaments','joint',/elbow joint|^(Ulnar|Radial) collateral ligament$|^Annular|^Quadrate/],
    ['elbow','Muscles that cross the elbow','muscle',/biceps brachii|triceps brachii|^Brachialis|^Brachioradialis|^Anconeus|pronator teres|^Supinator/,1],
    ['forearm','Anterior, superficial','muscle',/pronator teres|^Flexor carpi radialis|^Palmaris longus|flexor carpi ulnaris/],
    ['forearm','Anterior, intermediate','muscle',/flexor digitorum superficialis/],
    ['forearm','Anterior, deep','muscle',/^Flexor digitorum profundus|^Flexor pollicis longus|^Pronator quadratus/],
    ['forearm','Mobile wad','muscle',/^Brachioradialis|^Extensor carpi radialis/],
    ['forearm','Posterior, superficial','muscle',/^Extensor digitorum$|^Extensor digiti minimi|extensor carpi ulnaris|^Anconeus/],
    ['forearm','Posterior, deep','muscle',/^Supinator|^Abductor pollicis longus|^Extensor pollicis|^Extensor indicis/],
    ['forearm','Bones','bone',/^(Radius|Ulna)$/],
    ['forearm','Between radius and ulna','joint',/membrane of forearm|^Oblique cord/],
    ['hand','Thenar','muscle',/^Opponens pollicis|flexor pollicis brevis|^Abductor pollicis brevis/],
    ['hand','Adductor pollicis','muscle',/adductor pollicis/],
    ['hand','Hypothenar','muscle',/digiti minimi( muscle)? of hand/],
    ['hand','Interossei and lumbricals','muscle',/^(Lumbrical|Dorsal inter\w+) muscles of hand|^Palmar interossei/],
    ['hand','Carpal bones, proximal row','bone',/^(Scaphoid|Lunate|Triquetrum|Pisiform)/],
    ['hand','Carpal bones, distal row','bone',/^(Trapezium|Trapezoid|Capitate|Hamate) bone/],
    ['hand','Metacarpals','bone',/metacarpal bone/],['hand','Phalanges','bone',/phalanx .* of hand$/],
    ['hand','Distal radioulnar joint','joint',/radio-ulnar/],
    ['hand','Wrist ligaments, radius and ulna to carpus','joint',/^(Radio|Ulno)|radiocarpal|^Dorsal ulnocarpal|of wrist joint/],
    ['hand','Wrist ligaments, between carpal bones','joint',/scapho|lunotriq|Triquetro|Trapezio|rapezoideo|apitohamate|Pisohamate|Pisotriq|^Radiate carpal|intercarpal|Pisometacarpal/i],
    ['hand','Hand and finger joints','joint',/carpometacarpal|metacarpophal|metacarpal lig|^(Palmar|Collateral) interphalangeal ligaments( of hand)?$|interphalangeal joints$/],
    ['hip','Gluteal muscles','muscle',/^Gluteus|^Tensor fasciae|^Iliotibial/],
    ['hip','Short external rotators','muscle',/^Piriformis|gemellus|^Obturator|^Quadratus femoris/],
    ['hip','Iliopsoas','muscle',/^Psoas major|^Iliacus/],
    ['hip','Pelvic floor','muscle',/coccygeus|levator ani/i],
    ['hip','Bones','bone',/^Hip bone$/],['hip','Bones','bone',/^(Femur|Sacrum|Coccyx)$/,1],
    ['hip','Hip joint','joint',/hip joint|Frenula|acetabul|Pubofemoral|iliofemoral|head of femur|Zona orb|Ischiofemoral/i],
    ['hip','Pelvic ring','joint',/sacro-?iliac|[Pp]ubic|Sacrotub|Sacrospin|Iliolumbar|Obturator mem|Triradiate/],
    ['hip','Gluteal and pelvic nerves','nerve',/gluteal|^Nerve to|^Pudendal|osterior femoral cut/],
    ['thigh','Anterior compartment','muscle',/^Vastus|^Rectus femoris|^Sartorius/],
    ['thigh','Medial compartment','muscle',/^Adductor (brevis|longus|magnus|minimus)|^Gracilis|^Pectineus/],
    ['thigh','Hamstrings','muscle',/^Semi(tend|memb)|biceps femoris/],
    ['thigh','Bones','bone',/^Femur$/],
    ['knee','Pes anserinus','muscle',/^(Sartorius|Gracilis|Semitendinosus)/,1],
    ['knee','Bones','bone',/^Patella$/],['knee','Bones','bone',/^(Femur|Tibia|Fibula)$/,1],
    ['knee','Cruciate and collateral ligaments','joint',/cruciate|(tibial|Fibular) collateral/],
    ['knee','Menisci','joint',/menisc|^Transverse ligament of knee|Meniscopat/i],
    ['knee','Capsule and posterior corner','joint',/knee joint|popliteal lig|Popliteofib|fat pad/],
    ['leg','Anterior compartment','muscle',/^Tibialis anterior|^Extensor hallucis longus|xtensor digitorum longus|^Fibularis tertius/],
    ['leg','Lateral compartment','muscle',/^Fibularis (longus|brevis)/],
    ['leg','Superficial posterior compartment','muscle',/gastrocnemius|^Soleus|^Plantaris|^Calcaneal/],
    ['leg','Deep posterior compartment','muscle',/^Popliteus|^Tibialis posterior|^Flexor (digitorum|hallucis) longus/],
    ['leg','Bones','bone',/^(Tibia|Fibula)$/],
    ['leg','Ankle syndesmosis','joint',/tibiofibular ligament$|membrane of leg/],
    ['leg','Upper tibiofibular joint','joint',/fibular head|superior tibiofib/],
    ['foot','Dorsum','muscle',/^Extensor (hallucis|digitorum) brevis/],
    ['foot','Sole, first layer','muscle',/^Abductor (hallucis|digiti minimi of foot)|^Flexor digitorum brevis/],
    ['foot','Sole, second layer','muscle',/^Quadratus plantae|^Lumbrical muscles of foot/],
    ['foot','Sole, third layer','muscle',/flexor hallucis brevis|adductor hallucis|^(Flexor|Opponens) digiti minimi.*foot/],
    ['foot','Sole, fourth layer','muscle',/^Plantar inter|^Dorsal inter.*foot/],
    ['foot','Hindfoot','bone',/^(Talus|Calcaneus)$/],['foot','Midfoot','bone',/cuneiform|^Cuboid|^Navicular/],
    ['foot','Metatarsals','bone',/metatarsal bone/],['foot','Phalanges and sesamoids','bone',/of foot$/],
    ['foot','Lateral ankle ligaments','joint',/talofibular|^Calcaneofibular/],
    ['foot','Deltoid ligament','joint',/^Posterior tibiotalar|^Tibiocalc|^Tibionav/],
    ['foot','Hindfoot and midfoot ligaments','joint',/talocalc|alcaneo(navic|cuboid)|^Talonav|cune|cuboid|^Long plantar/i],
    ['foot','Forefoot and toe joints','joint',/metatars|foot$|great toe|Intersesamoid|^Plantar interphal/i],
    ['spine','Erector spinae','muscle',/^(Iliocostalis|Spinalis|Longissimus)/],
    ['spine','Transversospinal muscles','muscle',/^(Semispinalis|Multifidus|Rotatores)/],
    ['spine','Short and splenius muscles','muscle',/^Interspin|intertrans|^Splenius|^Serratus posterior/],
    ['spine','Suboccipital muscles','muscle',/^(Obliquus|Rectus posterior).*capitis/],
    ['spine','Front and side of the neck','muscle',/^Scalen|^Sternocl|^Long(us) (colli|cap)|^Rectus (lat|ant)\w+ cap|^Platysma/],
    ['spine','Hyoid muscles','muscle',/hyoid|digastric|^Sternothyr/],
    ['spine','Chest wall','muscle',/intercostal|costarum|^Transversus thor|^Diaphragm/],
    ['spine','Abdominal wall','muscle',/abdomin|^Pyramid|^Quadratus lumb|^Inguinal/],
    ['spine','Cervical vertebrae','bone',/\bC\d/],['spine','Thoracic vertebrae','bone',/^Vertebra T/],['spine','Lumbar vertebrae','bone',/^Vertebra L/],['spine','Sacrum and coccyx','bone',/^(Sacrum|Coccyx)$/],
    ['spine','Ribs and sternum','bone',/\brib$|stern|^Xiph/],['spine','Skull, jaw and hyoid','bone',/.*(Hyoid|Mandible|Maxilla|cartilage|Ethmoid|Occipital|Parietal|Frontal|Palatine|Sphenoid|Zygomatic|Temporal).*|incisor|canine|molar/],
    ['spine','Discs','joint',/^Intervertebral disc|^Nucleus/],['spine','Spinal ligaments','joint',/^(Supra|Inter)spinous|longitudinal|flava|Intertransv|Nuchal|Intercornual|Sacrococ/],
    ['spine','Rib joints','joint',/head of rib|Costotrans|intercostal mem/],
    ['spine','Spinal cord and roots','nerve',/^Spinal|spinal cord|spinal nerve|Cauda|^Intercostal/]];
  // Structures the model stores in parts.
  const W=[['Quadriceps femoris',/^Vastus|^Rectus femoris/],['Triceps brachii',/triceps brachii/],['Biceps brachii',/biceps brachii/],['Biceps femoris',/head of biceps femoris/],['Triceps surae',/gastrocnemius$|^Soleus|^Calcaneal tendon/],['Deltoid',/deltoid muscle/],['Pectoralis major',/pectoralis major/],['Trapezius',/trapezius muscle/],['Pronator teres',/pronator teres/],['Flexor digitorum superficialis',/flexor digitorum superficialis/],['Flexor carpi ulnaris',/flexor carpi ulnaris/],['Extensor carpi ulnaris',/extensor carpi ulnaris/],['Flexor pollicis brevis',/flexor pollicis brevis/],['Adductor pollicis',/adductor pollicis/],['Flexor hallucis brevis',/flexor hallucis brevis/],['Adductor hallucis',/adductor hallucis/],['Iliopsoas',/^Psoas major|^Iliacus/],['Extensor digitorum longus',/xtensor digitorum longus$/],['Digastric',/digastric/],['Iliofemoral ligament',/iliofemoral ligament/],['Medial collateral ligament',/tibial collateral/],['Medial meniscus and its roots',/edial meniscus/],['Lateral meniscus and its roots',/ateral meniscus/],['Coracoclavicular ligament',/^Conoid lig|^Trapezoid lig/],['Deltoid ligament',/^Posterior tibiotalar|^Tibiocalc|^Tibionav/]];
  // Child, then what it comes from. For veins: what it drains into.
  const T=[
    [/^(Superior|Middle|Inferior) trunk of brachial/,/^Roots of brachial/],[/division of superior trunk/,/^Superior trunk/],[/division of middle trunk/,/^Middle trunk/],[/division of inferior trunk/,/^Inferior trunk/],[/^Posterior cord/,/^Posterior division of/],
    [/^(Long thoracic|Dorsal scapular)/,/^Roots of brachial/],[/^(Suprascapular|Subclavian) nerve/,/^Superior trunk/],[/^(Radial|Axillary|Thoracodorsal|Superior subscapular|Inferior subscapular) nerve$/,/^Posterior cord/],
    [/^(Musculocutaneous|Lateral pectoral) nerve/,/^Anterior division of (superior|middle)/],[/^Median nerve$/,/^Anterior division of/],[/^(Ulnar|Medial pectoral|Medial brachial cutaneous|Medial antebrachial cutaneous) nerve$/,/^Anterior division of inferior/],
    [/^(Inferior lateral brachial|Posterior antebrachial) cut|^(Superficial|Deep|Muscular) branch\w* of radial nerve/,/^Radial nerve$/],[/^Dorsal digital branches of radial/,/^Superficial branch of radial/],[/^Posterior interosseous nerve/,/^Deep branch of radial/],
    [/^Superior lateral brachial|^Muscular branches of axillary/,/^Axillary nerve$/],[/branch of medial antebrachial/,/^Medial antebrachial cutaneous nerve$/],
    [/^(Deep|Palmar|Dorsal|Superficial|Muscular) branch\w* of ulnar nerve/,/^Ulnar nerve$/],[/^Dorsal digital branches of ulnar/,/^Dorsal branch of ulnar/],[/^Common palmar.*ulnar/,/^Superficial branch of ulnar/],[/^Proper palmar.*ulnar/,/^Common palmar.*ulnar/],
    [/^(Palmar|Muscular|Common palmar digital|Communicating) branch\w* of median|^Anterior interosseous nerve/,/^Median nerve$/],[/^Proper palmar.*median/,/^Common palmar.*median/],[/^Lateral antebrachial/,/^Musculocutaneous/],
    [/of genitofemoral nerve/,/^Genitofemoral/],[/^Anterior cutaneous branches of femoral|^Saphenous/,/^Femoral nerve$/],[/of saphenous nerve/,/^Saphenous/],[/branch of obturator nerve/,/^Obturator nerve$/],[/^Posterior femoral cutaneous/,/root of posterior femoral/],
    [/^(Tibial|Common fibular) nerve/,/^Sciatic/],[/^(Medial sural|Medial plantar|Lateral plantar)\b.*nerve$/,/^Tibial nerve/,/branches/],[/^Common plantar.*medial/,/^Medial plantar nerve/],[/^Proper plantar.*medial/,/^Common plantar digital branches of medial/],[/^Common plantar.*lateral/,/^Lateral plantar nerve/],[/^Proper plantar.*lateral/,/^Common plantar digital branches of lateral/],
    [/^Sural nerve/,/^Medial sural|^Sural comm/],[/^(Superficial|Deep) fibular nerve|^Sural comm/,/^Common fibular/],[/dorsal cutaneous nerve of foot|branches of superficial fibular/,/^Superficial fibular/],[/branches of deep fibular/,/^Deep fibular/],
    [/^Aortic arch/,/^Ascending aorta/],[/^Brachiocephalic trunk|^Left (common carotid|subclavian) artery|^Thoracic aorta/,/^Aortic arch/],[/^Right (common carotid|subclavian) artery/,/^Brachiocephalic trunk/],[/^Abdominal aorta|^(Posterior intercostal|Subcostal) arter/,/^Thoracic aorta/],
    [/^(Vertebral artery|Thyrocervical|Costocervical|Internal thoracic artery|Axillary artery)/,/subclavian artery/],[/^(Deep cervical|Supreme intercostal) artery/,/^Costocervical/],[/^(First|Second) posterior intercostal/,/^Supreme/],[/^(Transverse cervical|Suprascapular) artery/,/^Thyrocervical/],[/branch of transverse cervical/,/^Transverse cervical/],
    [/^(Lateral thoracic|Subscapular|Thoraco-acromial|Anterior circumflex humeral|Posterior circumflex humeral|Brachial) artery/,/^Axillary artery/],[/^(Thoracodorsal|Circumflex scapular) artery/,/^Subscapular artery/],[/^Pectoral branches/,/^Thoraco-acromial/],
    [/^(Radial|Ulnar|Deep brachial|(Superior|Inferior) ulnar collateral) artery/,/^Brachial artery/],[/^(Middle|Radial) collateral artery/,/^Deep brachial/],[/^(Deep palmar arch|Palmar carpal branch of radial|Dorsal carpal anast)/,/^Radial artery/],[/^Palmar metacarpal art/,/^Deep palmar arch/],[/^Dorsal metacarpal art/,/^Dorsal carpal anast/],[/^Dorsal digital arteries of hand/,/^Dorsal metacarpal art/],
    [/^(Ulnar recurrent|Common interosseous) artery|^Dorsal carpal branch of ulnar|^Superficial palmar arch/,/^Ulnar artery/],[/^Posterior interosseous artery/,/^Common interosseous/],[/^Recurrent interosseous/,/^Posterior interosseous artery/],[/^Common palmar digital art/,/^Superficial palmar arch/],[/^Proper palmar digital art/,/^Common palmar digital art/],
    [/^Common iliac artery|^Lumbar arteries|^Median sacral/,/^Abdominal aorta/],[/^(Internal|External) iliac artery/,/^Common iliac artery/],[/division of internal iliac/,/^Internal iliac artery/],[/^(Obturator|Inferior gluteal) artery/,/^Anterior division of internal/],[/^(Iliolumbar|Superior gluteal) artery/,/^Posterior division of internal/],[/branch of iliolumbar/,/^Iliolumbar artery/],
    [/^Femoral artery/,/^External iliac artery/],[/^(Deep femoral|Popliteal) artery/,/^Femoral artery/],[/^(Medial|Lateral) circumflex femoral artery|^Perforating femoral/,/^Deep femoral artery/],[/^Descending branch of lateral/,/^Lateral circumflex femoral artery/],
    [/genicular artery|^(Anterior|Posterior) tibial artery/,/^Popliteal artery/],[/^Dorsalis pedis/,/^Anterior tibial artery/],[/^(Lateral tarsal|Arcuate|Deep plantar) artery/,/^Dorsalis pedis/],[/^Dorsal metatarsal art/,/^Arcuate/],[/^Dorsal digital arteries of foot/,/^Dorsal metatarsal art/],
    [/^(Fibular|Medial plantar|Lateral plantar) artery|^Calcaneal branches of posterior/,/^Posterior tibial artery/],[/^Calcaneal branches of fib/,/^Fibular artery/],[/^Superficial branch of medial plantar/,/^Medial plantar artery/],[/^Plantar arch/,/^Lateral plantar artery/],[/^Plantar metatarsal art/,/^Plantar arch/],[/^Perforating branches of plantar|^Common plantar digital art/,/^Plantar metatarsal art/],[/^Proper plantar digital art/,/^Common plantar digital art/],
    [/^(Basilic|Cephalic|Brachial|Subscapular|Lateral thoracic|(Anterior|Posterior) circumflex humeral) veins?/,/^Axillary vein/],[/^(Radial|Ulnar) veins/,/^Brachial veins/],[/^Median cubital/,/^Basilic/],[/^(Thoracodorsal|Circumflex scapular) vein/,/^Subscapular vein/],[/^Axillary vein/,/subclavian vein/],
    [/^Right (subclavian vein)/,/^Right brachioceph/],[/^Left subclavian vein/,/^Left brachioceph/],[/brachiocephalic vein/,/^Superior vena cava/],[/^Great saphenous|^(Popliteal|Deep femoral) vein/,/^Femoral vein/],[/^Small saphenous|^Genicular veins|^(Anterior|Posterior) tibial veins/,/^Popliteal vein/],[/^Fibular veins/,/^Posterior tibial veins/],[/circumflex femoral veins|^Perforating veins/,/^Deep femoral vein/],[/^Femoral vein/,/^External iliac vein/],[/^(Internal|External) iliac vein/,/^Common iliac vein/],[/^(Superior|Inferior) gluteal veins|^Lateral sacral/,/^Internal iliac vein/],[/^Common iliac vein|^Lumbar veins/,/cava \(abd/],[/cava \(abd/,/cava \(thor/]];
  const NEXT={spine:['shoulder','hip'],shoulder:['spine','arm'],arm:['shoulder','elbow'],elbow:['arm','forearm'],forearm:['elbow','hand'],hand:['forearm'],hip:['spine','thigh'],thigh:['hip','knee'],knee:['thigh','leg'],leg:['knee','foot'],foot:['leg']};
  const AUTO={joint:'Other ligaments',muscle:'Other soft tissue',fascia:'Fascia, sheaths and bursae',nerve:'Nerves',artery:'Arteries',vein:'Veins',bone:'Other bones',skin:'Surface regions'}, ORDER=['bone','muscle','joint','nerve','artery','vein','fascia','skin'];
  // The arm hangs beside the hip: a nerve of one limb is never listed under the other.
  const LIMB=r=>r==='spine'?0:/shoulder|arm|elbow|hand/.test(r)?1:2;
  let all=null, home=new Map(), up=new Map(), down=new Map();
  function build(){ if(all) return all; const RG=Viewer.RGN, by=new Map(); all=[];
    const near=m=>{ const p=[0,1,2].map(i=>(m.b[i]+m.b[i+3])/2); let r='',d=1e9; for(const [k,g] of Object.entries(RG)){ const e=Math.hypot(p[0]-g[0],p[1]-g[1],p[2]-g[2])/g[3]; if(e<d){ d=e; r=k; } } return r; };
    // Long nerves and vessels are listed in every region they pass through.
    const runs=(m,g)=>{ const h=g[3]*.34, w=g[3]*.17; return m.b[1]<g[1]+h&&m.b[4]>g[1]-h&&m.b[0]<g[0]+w&&m.b[3]>g[0]-w&&m.b[2]<g[2]+h&&m.b[5]>g[2]-h; };
    const add=(r,n,l,m,also)=>{ const k=r+'|'+n; let g=by.get(k); if(!g){ g={id:all.length,r,n,l,ms:[]}; by.set(k,g); all.push(g); } if(!g.ms.includes(m)) g.ms.push(m); if(!also&&!home.has(m)) home.set(m,g); };
    const parts=MODELS.filter(m=>m.l!=='print');
    for(const [r,n,l,re,also] of G) for(const m of parts) if(m.l===l&&re.test(m.n)&&(also||!home.has(m))) add(r,n,l,m,also);
    for(const m of parts){ const l=m.l==='vessel'?(m.t==='v'?'vein':'artery'):m.l, had=home.has(m); if(!had) add(near(m),AUTO[l],l,m); if(m.l==='nerve'||m.l==='vessel') for(const [r,g] of Object.entries(RG)) if(home.get(m).r!==r&&(home.get(m).r==='spine'||LIMB(home.get(m).r)===LIMB(r))&&runs(m,g)) add(r,AUTO[l],l,m,1); }
    all.sort((a,b)=>ORDER.indexOf(a.l)-ORDER.indexOf(b.l)); all.forEach((g,i)=>g.id=i);
    const nv=parts.filter(m=>m.l==='nerve'||m.l==='vessel'); for(const [a,b] of T){ const kids=nv.filter(m=>a.test(m.n)); for(const k of kids) for(const p of nv) if(p!==k&&p.l===k.l&&p.t===k.t&&b.test(p.n)){ (up.get(k)||up.set(k,[]).get(k)).push(p); (down.get(p)||down.set(p,[]).get(p)).push(k); } }
    return all; }
  return {NEXT,all:build,of:m=>(build(),home.get(m)),region:r=>build().filter(g=>g.r===r),up:m=>(build(),up.get(m)||[]),down:m=>(build(),down.get(m)||[]),
    whole:m=>{ const w=W.find(([,re])=>re.test(m.n)); if(!w) return null; const ms=MODELS.filter(q=>q.l===m.l&&w[1].test(q.n)); return ms.length>1?{n:w[0],ms}:null; },dead:()=>({g:G.filter(([,,l,re])=>!MODELS.some(m=>m.l===l&&re.test(m.n))).map(g=>g[1]),t:T.filter(([a,b])=>!MODELS.some(m=>a.test(m.n))||!MODELS.some(m=>b.test(m.n))).map(String)})};
})();
