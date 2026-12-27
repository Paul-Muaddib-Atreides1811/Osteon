// The anatomy database layer: other names, class, blood supply, variations and their sources, laid over the entries by name.
// Nothing here changes an id. A gap stays a gap until a source fills it; tools/report.js lists them.
{
const N=p=>'Netter '+p, by=(type,name)=>{ const e=BASE.find(e=>e.type===type&&e.name===name); if(!e) throw Error('db.js: no '+type+' '+name); return e; };
const list=s=>s.split(';').map(x=>x.trim()).filter(Boolean), src=(e,...s)=>e.src=[...new Set([...(e.src||[]),...s.filter(Boolean)])];

// New entries, condensed in new words. Printed Netter page first. Treatment is left out, as in clinical.js.
const inj=(r,t)=>t.trim().split('\n').forEach(l=>{ const [netter,name,why,classes,risk,pearl]=l.split('|').map(s=>s.trim()); add('injury',r,name,{netter,why,...(classes&&{classes:list(classes)}),risk,pearl}); });
const fac=(r,netter,name,prompt,answer,pearl,s)=>add('fact',r,name,{...(netter&&{netter}),prompt,answer,pearl,...(s&&{src:[s]})});
inj('spine',`
72|Scoliosis|The spine bends sideways and rotates, so the ribs turn with it.|Congenital: abnormal vertebrae;Idiopathic infantile: under 3 years;Idiopathic juvenile: 3 to 10 years;Idiopathic adolescent: the most common, mostly girls, right curves;Neuromuscular|Progression, which depends on the size of the curve and on skeletal maturity.|Forward bending test and Cobb angle. A left curve makes a neurological cause more likely.
72|Congenital muscular torticollis|Contracture of sternocleidomastoid tilts the head to that side and turns the chin away.||Asymmetry of the skull and face if it persists.|A lump in the muscle in infancy. Linked to position in the womb.`);
inj('shoulder',`
105|Sprengel deformity|The scapula is small and never descended. An omovertebral bone may tie it to a cervical spinous process.||Abduction is limited. Linked to Klippel-Feil syndrome, scoliosis and kidney disease.|A neck that looks short and full, and an omovertebral bone on the film.`);
inj('elbow',`
136|Congenital radioulnar synostosis|The radius and ulna fail to separate, so the forearm cannot rotate.||Both sides in about 60%.|No pronation or supination. The radius looks thick and the ulna thin.
136|Panner disease|Disordered ossification of the capitellum under repeated valgus or axial load.||Loose bodies are rare, and most children recover.|A child of about 10 in throwing sports or gymnastics, with lateral elbow pain and an irregular capitellum.`);
inj('hand',`
179|Madelung deformity|The volar ulnar part of the distal radial physis stops growing, so the radius tilts more to the front and to the ulnar side.||Dorsal subluxation of the ulna.|Girls of 6 to 12 years, with wrist pain and a prominent ulnar head.
179|Radial club hand|The radius fails to form, in part or completely, so the hand loses its support on the radial side.|Stages I to IV by how much radius is missing|Associated syndromes, such as TAR and VATER. The thumb may be missing too.|A bowed ulna with the hand in radial deviation.
216|Syndactyly|The tissue between the fingers fails to separate.|Simple: soft tissue;Complex: bone;Complete: to the fingertip;Incomplete|Skin cover between the fingers after separation.|The most common congenital hand anomaly. A film shows whether the bones are joined.
217|Thumb duplication|An extra thumb, or part of one, on the radial side of the hand.|Wassel, seven types: type IV is the most common|Stability of the thumb that is kept, usually the ulnar one.|A bifid or extra phalanx on the film.`);
inj('hip',`
279|Developmental dysplasia of the hip|A lax capsule and the position in the womb let the femoral head sit partly or wholly out of the acetabulum.|Dysplasia;Subluxation;Dislocation;Teratologic: fixed, with syndromes or neuromuscular disease|Osteonecrosis of the femoral head, during reduction or from the position held afterwards.|Barlow test, Ortolani test and Galeazzi sign, with less abduction. Girls, breech, first born, family history. Ultrasound before the head ossifies.
280|Perthes disease|The growing femoral head loses its blood supply for no known reason and has to revascularise.|Catterall;Herring: lateral pillar|A misshapen head and arthritis in adult life. Outlook is better before 6 years.|A boy of 4 to 8 who limps, with hip, thigh or knee pain and less internal rotation and abduction.
280|Transient synovitis of the hip|A sterile effusion in the hip joint, sometimes after a viral illness or overuse.||Missing a septic hip, which looks similar.|A child of 2 to 5 with a limp of gradual onset and little abduction.`);
inj('knee',`
332|Blount disease|Growth of the medial proximal tibia falls behind, so the tibia goes into varus.|Infantile: under 3 years, early walkers, overweight;Adolescent: over 8 years|Bow legs are normal up to 2 years, and knock knees from 2 to 5.|Metadiaphyseal angle: about 9 degrees is normal, 16 or more points to Blount.
334|Osgood-Schlatter disease|Repeated pull of the patellar tendon on the ossification centre of the tibial tubercle.||An ossicle that never fuses may stay painful.|An active adolescent with a tender, swollen tibial tubercle.`);
inj('leg',`
333|Congenital bowing of the tibia|The direction of the bow tells the outlook: posteromedial corrects with growth, anterolateral may go on to pseudarthrosis.|Posteromedial;Anterolateral|Posteromedial: leg length difference. Anterolateral: fracture and pseudarthrosis.|Look for signs of neurofibromatosis, such as cafe au lait spots, in anterolateral bowing.`);
inj('foot',`
381|Pes cavus|Muscle imbalance raises the arch: tibialis anterior is weak while peroneus longus and tibialis posterior are strong.||A neuromuscular cause, such as Charcot-Marie-Tooth disease or a spinal lesion.|A child of 8 to 10 with ankle pain, toe walking and sometimes claw toes.
381|Metatarsus adductus|The forefoot is held in adduction on a normal hindfoot.||Most correct by themselves.|A kidney bean shape and an in-toeing gait. The most common foot problem in children.
382|Flexible flatfoot|The arch flattens only under load and returns without it.||A rigid flat foot is something else: look for a coalition.|The arch comes back, and the heel swings into varus, on heel rise. Nearly always both sides.
382|Tarsal coalition|Two tarsal bones are joined by bone, cartilage or fibrous tissue, which stiffens the subtalar joint.|Calcaneonavicular: the most common, younger children;Talocalcaneal: older children|Repeated pain as the bridge stiffens in late childhood.|A rigid flat foot with peroneal spasm. Anteater sign on the film; CT shows the bridge best.
382|Congenital vertical talus|The talus points into the sole and the navicular is fixed on its dorsal side.||A neuromuscular disorder may be behind it.|A stiff rocker-bottom foot. The talonavicular joint does not reduce on a plantarflexion view.`);
fac('hip','278','Hip replacement, structures at risk','Which structures are at risk in hip replacement, and where?','Sciatic nerve, mainly its peroneal part: retraction in the posterior approach. Femoral nerve: retraction in the anterolateral approach. Obturator vessels: under the transverse acetabular ligament. External iliac vessels: anterosuperior screws. Medial circumflex femoral artery: under quadratus femoris.','A foot drop after a posterior approach points to the peroneal part of the sciatic nerve.');
fac('knee','331','Knee replacement, release order','In which order are tight structures released in knee replacement?','Varus knee, medial side: deep MCL, posteromedial capsule with semimembranosus, superficial MCL. Valgus knee, lateral side: lateral capsule, then iliotibial band if tight in extension or popliteus if tight in flexion, then LCL.','Release the concave side of the deformity. Straightening a valgus knee stretches the common peroneal nerve.');
fac('knee','331','Knee replacement, femoral rotation','Which landmarks set the rotation of the femoral component?','The epicondylar axis, the posterior condylar axis, and the front to back axis of the trochlea.','About 3 degrees of external rotation matches a tibial cut at a right angle, as the joint line normally lies in 3 degrees of varus.');
fac('thigh','','Surgical staging of sarcoma','What do the three surgical stages of a musculoskeletal sarcoma mean?','I: low grade. II: high grade. III: metastasis. Letter A: inside one anatomical compartment. Letter B: spread beyond it into fascial planes and spaces.','This is why compartment walls matter in oncology. Margins are named against them too: intralesional, marginal, wide and radical.','Enneking, Spanier and Goodman, Clin Orthop Relat Res 1980 (PubMed 7449206)');
fac('knee','329','Bone tumours around the knee','Which bone tumours lead at the knee, by age?','Adolescents: osteosarcoma. Adults: chondrosarcoma. Benign, in young adults: giant cell tumour.','Night pain, or pain at rest in a young knee, needs a film.');

// StatPearls facts were read in search excerpts, not in the full articles, so the entry says so.
// Muscles by compartment: class | blood supply | source | muscles. One line can hold a class, a supply, or both.
const mus=t=>t.trim().split('\n').forEach(l=>{ const [cls,blood,s,names]=l.split('|').map(x=>x.trim()); for(const n of list(names)){ const e=by('muscle',n); if(cls) e.cls=cls; if(blood) e.blood=blood; src(e,...list(s)); } });
mus(`
Rotator cuff|Suprascapular artery|Netter 101|Supraspinatus;Infraspinatus
Rotator cuff|Circumflex scapular and posterior circumflex humeral arteries|StatPearls, search excerpt|Teres minor
Rotator cuff|||Subscapularis
Shoulder girdle|Posterior circumflex humeral artery and the deltoid branch of the thoracoacromial artery|StatPearls, search excerpt|Deltoid
Shoulder girdle|Thoracodorsal or circumflex scapular artery, both from the subscapular|StatPearls, search excerpt|Teres major
Chest to arm|Pectoral branch of the thoracoacromial, and the superior thoracic artery|Netter 101|Pectoralis major;Pectoralis minor
Chest to arm|Clavicular branch of the thoracoacromial artery|Sobotta 218|Subclavius
Chest to scapula|Lateral thoracic and superior thoracic arteries|Netter 101|Serratus anterior
Back to arm|Thoracodorsal artery|StatPearls, search excerpt|Latissimus dorsi
Back to scapula|Transverse cervical artery, with the dorsal scapular artery|StatPearls, search excerpt|Trapezius
Back to scapula|Dorsal scapular artery, or the deep branch of the transverse cervical|StatPearls, search excerpt|Rhomboid major and minor
Back to scapula|Dorsal scapular and transverse cervical arteries|StatPearls, search excerpt|Levator scapulae
Anterior compartment of the arm|Muscular branches of the brachial artery|Netter 133|Biceps brachii;Coracobrachialis;Brachialis
Posterior compartment of the arm|Muscular branches of the brachial artery|Netter 133|Triceps brachii
Anterior compartment of the forearm, superficial|Group supply: muscular branches of the radial and ulnar arteries|Netter 173|Pronator teres;Flexor carpi radialis;Flexor carpi ulnaris;Palmaris longus
Anterior compartment of the forearm, intermediate|Group supply: muscular branches of the radial and ulnar arteries|Netter 173|Flexor digitorum superficialis
Anterior compartment of the forearm, deep|Group supply: muscular branches of the radial and ulnar arteries, and the interosseous arteries|Netter 133, 173|Flexor digitorum profundus;Flexor pollicis longus;Pronator quadratus
Mobile wad|Group supply: muscular branches of the radial and ulnar arteries|Netter 173|Brachioradialis;Extensor carpi radialis longus;Extensor carpi radialis brevis
Posterior compartment of the forearm, superficial|Group supply: the interosseous arteries, and muscular branches of the radial and ulnar arteries|Netter 133, 173|Extensor carpi ulnaris;Extensor digitorum communis;Extensor digiti minimi;Anconeus
Posterior compartment of the forearm, deep|Group supply: the interosseous arteries, and muscular branches of the radial and ulnar arteries|Netter 133, 173|Supinator;Abductor pollicis longus;Extensor pollicis longus;Extensor pollicis brevis;Extensor indicis proprius
Thenar|Superficial palmar branch of the radial artery|StatPearls, search excerpt|Abductor pollicis brevis;Flexor pollicis brevis;Opponens pollicis
Adductor compartment of the hand|||Adductor pollicis
Hypothenar|Ulnar artery, with the deep palmar arch|StatPearls, search excerpt|Abductor digiti minimi;Flexor digiti minimi brevis;Opponens digiti minimi;Palmaris brevis
Intrinsic, interosseous|Dorsal metacarpal arteries; the first muscle from the radial artery directly|StatPearls, search excerpt|Dorsal interossei
Intrinsic, interosseous|Palmar metacarpal arteries, from the deep palmar arch|StatPearls, search excerpt|Palmar interossei
Intrinsic, lumbrical|Superficial palmar arch, with the deep arch|StatPearls, search excerpt|Lumbricals
Hip flexors|Iliolumbar artery|Netter 244|Iliopsoas
Hip flexors|||Psoas minor
Gluteal|Inferior gluteal artery, with the superior gluteal|Netter 244;StatPearls, search excerpt|Gluteus maximus
Gluteal|Superior gluteal artery|StatPearls, search excerpt|Gluteus medius
Gluteal|Superior gluteal artery, deep branch|StatPearls, search excerpt|Gluteus minimus;Tensor fasciae latae
Short external rotators|Superior gluteal, inferior gluteal and internal pudendal arteries|StatPearls, search excerpt|Piriformis
Short external rotators|Obturator, gluteal and internal pudendal arteries|StatPearls, search excerpt|Obturator internus
Short external rotators|Inferior gluteal artery|StatPearls, search excerpt|Superior and inferior gemelli
Short external rotators|Obturator artery, or the medial circumflex femoral, or both|StatPearls, search excerpt|Obturator externus
Short external rotators|||Quadratus femoris
Anterior compartment of the thigh|Group supply: muscular branches of the profunda femoris|Netter 273|Rectus femoris;Sartorius;Vastus lateralis;Vastus medialis;Vastus intermedius
Medial compartment of the thigh|Group supply: muscular branches of the profunda femoris|Netter 273|Adductor longus;Adductor magnus;Adductor brevis;Gracilis;Pectineus
Posterior compartment of the thigh|Group supply: perforating branches of the profunda femoris|Netter 273|Semitendinosus;Semimembranosus;Biceps femoris
Deep posterior compartment of the leg|Posterior tibial artery|Netter 322|Popliteus;Tibialis posterior;Flexor hallucis longus;Flexor digitorum longus
Superficial posterior compartment of the leg|Posterior tibial artery|Netter 322|Gastrocnemius;Soleus;Plantaris
Anterior compartment of the leg|Anterior tibial artery|Netter 322|Tibialis anterior;Extensor hallucis longus;Extensor digitorum longus;Peroneus tertius
Lateral compartment of the leg|Peroneal artery|Netter 322|Peroneus longus;Peroneus brevis
Dorsum of the foot|Lateral tarsal branch of dorsalis pedis|Netter 374|Extensor digitorum brevis
Sole, first layer|Medial plantar artery|StatPearls, search excerpt|Abductor hallucis
Sole, first layer|Group supply: medial and lateral plantar arteries|StatPearls, search excerpt|Flexor digitorum brevis;Abductor digiti minimi of the foot
Sole, second layer|Lateral plantar artery|StatPearls, search excerpt|Quadratus plantae
Sole, second layer|Medial and lateral plantar arteries|StatPearls, search excerpt|Lumbricals of the foot
Sole, third layer|Group supply: medial and lateral plantar arteries and the plantar arch|StatPearls, search excerpt|Flexor hallucis brevis;Adductor hallucis;Flexor digiti minimi brevis of the foot
Sole, fourth layer|Group supply: the plantar arch and plantar metatarsal arteries|StatPearls, search excerpt|Plantar interossei of the foot
Sole, fourth layer|||Dorsal interossei of the foot
Side of the neck|Occipital and superior thyroid arteries|StatPearls, search excerpt|Sternocleidomastoid
Side of the neck|||Scalenes, anterior and middle
Front of the neck|Vertebral, ascending cervical and ascending pharyngeal arteries|StatPearls, search excerpt|Longus colli
Front of the neck|||Platysma
Suboccipital|Branches of the vertebral artery|StatPearls, search excerpt|Suboccipital muscles
Superficial intrinsic back|Group supply by level: deep cervical, posterior intercostal, subcostal and lumbar arteries|StatPearls, search excerpt|Splenius capitis and cervicis
Intermediate intrinsic back|Group supply by level: deep cervical, posterior intercostal, subcostal and lumbar arteries|StatPearls, search excerpt|Erector spinae
Deep intrinsic back|Group supply by level: deep cervical, posterior intercostal, subcostal and lumbar arteries|StatPearls, search excerpt|Multifidus;Semispinalis
Posterior abdominal wall|Lumbar arteries and the lumbar branch of the iliolumbar artery|StatPearls, search excerpt|Quadratus lumborum`);

// Class of nerves by plexus and cord or division (Netter 100, 109, 241, 242), and of bones by shape (Sobotta 14).
const cls=(type,s,t)=>t.trim().split('\n').forEach(l=>{ const [c,names]=l.split('|').map(x=>x.trim()); for(const n of list(names)){ const e=by(type,n); e.cls=c; src(e,s); } });
cls('nerve',N('98 to 100'),`
Brachial plexus, posterior cord|Axillary nerve;Radial nerve;Thoracodorsal nerve;Subscapular nerves
Brachial plexus, upper trunk|Suprascapular nerve
Brachial plexus, lateral cord|Musculocutaneous nerve
Brachial plexus, medial and lateral cords|Median nerve;Medial and lateral pectoral nerves
Brachial plexus, medial cord|Ulnar nerve;Medial cutaneous nerve of the forearm
Brachial plexus, roots|Dorsal scapular nerve;Long thoracic nerve
Branch of the radial nerve|Posterior interosseous nerve;Superficial radial nerve
Branch of the median nerve|Anterior interosseous nerve
Branch of the musculocutaneous nerve|Lateral cutaneous nerve of the forearm
Cranial nerve XI|Spinal accessory nerve`);
cls('nerve',N('241 to 243'),`
Lumbar plexus, posterior division|Femoral nerve;Lateral femoral cutaneous nerve
Lumbar plexus, anterior division|Obturator nerve;Genitofemoral nerve
Sacral plexus, anterior and posterior divisions|Sciatic nerve
Sacral plexus, posterior division|Superior gluteal nerve;Inferior gluteal nerve
Sacral plexus, anterior division|Pudendal nerve
Sacral plexus|Posterior femoral cutaneous nerve`);
cls('nerve',N('320, 321, 370'),`
Tibial part of the sciatic nerve|Tibial nerve
Peroneal part of the sciatic nerve|Common peroneal nerve
Branch of the common peroneal nerve|Deep peroneal nerve;Superficial peroneal nerve
Joined from tibial and common peroneal branches|Sural nerve
Branch of the femoral nerve|Saphenous nerve
Terminal branch of the tibial nerve|Medial plantar nerve;Lateral plantar nerve`);
cls('bone','Sobotta 14',`
Long bone|Clavicle;Humerus;Radius;Ulna;Femur;Tibia;Fibula
Flat bone|Scapula;Pelvis
Short bones|Carpal bones;Talus;Calcaneus
Sesamoid bone|Patella
Irregular bones|Typical vertebrae`);

// Names: type | entry | anatomical name if it differs | also called | includes. The anatomical name follows Terminologia Anatomica, as in the 3D model.
`muscle|Pectoralis minor||Pec minor
muscle|Pectoralis major||Pec major|clavicular head;sternal head;sternocostal head
muscle|Latissimus dorsi||Lats;latissimus
muscle|Biceps brachii||Biceps|long head of biceps;short head of biceps
muscle|Triceps brachii||Triceps|long head of triceps;lateral head of triceps;medial head of triceps
muscle|Flexor carpi radialis||FCR
muscle|Flexor carpi ulnaris||FCU
muscle|Flexor digitorum superficialis||FDS;Flexor digitorum sublimis
muscle|Flexor digitorum profundus||FDP
muscle|Flexor pollicis longus||FPL
muscle|Pronator teres||PT
muscle|Pronator quadratus||PQ
muscle|Brachioradialis||BR
muscle|Extensor carpi radialis longus||ECRL
muscle|Extensor carpi radialis brevis||ECRB
muscle|Extensor carpi ulnaris||ECU
muscle|Extensor digitorum communis|Extensor digitorum|EDC
muscle|Extensor digiti minimi||EDM;EDQ;Extensor digiti quinti
muscle|Extensor indicis proprius|Extensor indicis|EIP
muscle|Abductor pollicis longus||APL
muscle|Extensor pollicis longus||EPL
muscle|Extensor pollicis brevis||EPB
muscle|Abductor pollicis brevis||APB
muscle|Flexor pollicis brevis||FPB|superficial head of FPB;deep head of FPB
muscle|Opponens pollicis||OP
muscle|Adductor pollicis||AdP
muscle|Palmaris longus||PL
muscle|Abductor digiti minimi|Abductor digiti minimi of hand|ADM;ADQ
muscle|Flexor digiti minimi brevis|Flexor digiti minimi of hand|FDMB
muscle|Opponens digiti minimi|Opponens digiti minimi of hand|ODM
muscle|Dorsal interossei|Dorsal interossei of hand|Interossei;first dorsal interosseous
muscle|Palmar interossei||Volar interossei;Interossei
muscle|Lumbricals|Lumbricals of hand|Lumbrical muscles
muscle|Rhomboid major and minor||Rhomboids|rhomboid major;rhomboid minor
muscle|Iliopsoas||Hip flexor|psoas major;psoas;iliacus
muscle|Gluteus medius||Glut med
muscle|Gluteus minimus||Glut min
muscle|Gluteus maximus||Glut max
muscle|Tensor fasciae latae||TFL
muscle|Superior and inferior gemelli||Gemelli|superior gemellus;inferior gemellus
muscle|Vastus medialis||VMO;Vastus medialis obliquus
muscle|Biceps femoris|||short head of biceps femoris;long head of biceps femoris;short head of biceps
muscle|Gastrocnemius||Calf muscle|medial head of gastrocnemius;lateral head of gastrocnemius
muscle|Tibialis anterior||TA;Anterior tibialis;anterior tibial tendon
muscle|Tibialis posterior||Posterior tibialis;posterior tibial tendon
muscle|Extensor hallucis longus||EHL
muscle|Extensor digitorum longus||EDL
muscle|Flexor hallucis longus||FHL
muscle|Flexor digitorum longus||FDL
muscle|Peroneus longus|Fibularis longus
muscle|Peroneus brevis|Fibularis brevis
muscle|Peroneus tertius|Fibularis tertius
muscle|Extensor digitorum brevis||EDB|extensor hallucis brevis
muscle|Flexor digitorum brevis||FDB
muscle|Quadratus plantae||Flexor accessorius
muscle|Flexor hallucis brevis||FHB
muscle|Abductor hallucis||AbH
muscle|Abductor digiti minimi of the foot|Abductor digiti minimi of foot|Abductor digiti minimi
muscle|Lumbricals of the foot|Lumbricals of foot|Lumbricals;Lumbrical muscles
muscle|Flexor digiti minimi brevis of the foot|Flexor digiti minimi of foot|Flexor digiti minimi brevis
muscle|Plantar interossei of the foot|Plantar interossei|Interossei
muscle|Dorsal interossei of the foot|Dorsal interossei of foot|Dorsal interossei;Interossei
muscle|Sternocleidomastoid||SCM;Sternomastoid
muscle|Scalenes, anterior and middle||Scalenes;Scalene muscles|anterior scalene;middle scalene;scalenus anterior;scalenus medius
muscle|Erector spinae||Sacrospinalis;Paraspinal muscles;Paraspinals|iliocostalis;longissimus;spinalis
muscle|Suboccipital muscles|||rectus capitis posterior major;rectus capitis posterior minor;obliquus capitis superior;obliquus capitis inferior
muscle|Splenius capitis and cervicis|||splenius capitis;splenius cervicis
muscle|Quadratus lumborum||QL
nerve|Axillary nerve||Circumflex nerve
nerve|Posterior interosseous nerve||PIN|deep branch of the radial nerve
nerve|Anterior interosseous nerve||AIN
nerve|Superficial radial nerve|Superficial branch of radial nerve|SRN;Superficial branch of the radial nerve
nerve|Median nerve|||recurrent motor branch;palmar cutaneous branch of the median nerve
nerve|Ulnar nerve|||deep branch of the ulnar nerve;dorsal cutaneous branch of the ulnar nerve;ulnar neurovascular bundle
nerve|Superior gluteal nerve||SGN|superior gluteal bundle
nerve|Inferior gluteal nerve||IGN
nerve|Lateral femoral cutaneous nerve||LFCN;Lateral cutaneous nerve of the thigh
nerve|Common peroneal nerve|Common fibular nerve|CPN;Peroneal nerve
nerve|Deep peroneal nerve|Deep fibular nerve|DPN
nerve|Superficial peroneal nerve|Superficial fibular nerve|SPN
nerve|Spinal accessory nerve|Accessory nerve (XI)|Accessory nerve;Cranial nerve XI
nerve|Long thoracic nerve||Nerve of Bell
nerve|Medial and lateral pectoral nerves|||medial pectoral nerve;lateral pectoral nerve
nerve|Subscapular nerves|||upper subscapular nerve;lower subscapular nerve
nerve|Thoracodorsal nerve||Middle subscapular nerve
nerve|Lateral cutaneous nerve of the forearm|Lateral antebrachial cutaneous nerve|LABC;Lateral antebrachial cutaneous nerve
nerve|Medial cutaneous nerve of the forearm|Medial antebrachial cutaneous nerve|MABC;Medial antebrachial cutaneous nerve
nerve|Posterior femoral cutaneous nerve||Posterior cutaneous nerve of the thigh
nerve|Saphenous nerve|||infrapatellar branch of the saphenous nerve
nerve|Obturator nerve|||divisions of the obturator nerve
nerve|Lateral plantar nerve|||first branch of the lateral plantar nerve
vessel|Axillary artery||Axillary vessels|anterior circumflex humeral artery;posterior circumflex humeral artery;posterior circumflex artery;anterior circumflex humeral vessels;thoracoacromial artery;lateral thoracic artery;subscapular artery;circumflex scapular artery;thoracodorsal artery
vessel|Brachial artery||Brachial vessels|profunda brachii artery;profunda brachii
vessel|Radial and ulnar arteries|||radial artery;ulnar artery;anterior interosseous artery;posterior interosseous artery
vessel|Internal iliac artery branches in the buttock|||internal iliac artery;superior gluteal artery;inferior gluteal artery;internal pudendal artery;obturator artery;obturator vessels
vessel|Femoral artery||Superficial femoral artery;SFA;Femoral vessels
vessel|Profunda femoris artery||Profunda femoris;Deep femoral artery;Deep artery of thigh|medial circumflex femoral artery;medial femoral circumflex artery;lateral circumflex femoral artery;lateral femoral circumflex artery;lateral femoral circumflex vessels;perforating arteries;perforating branches of the profunda femoris;MFCA;LFCA
vessel|Popliteal artery||Popliteal vessels|superior lateral genicular artery;middle genicular artery;genicular arteries
vessel|Leg arteries|||anterior tibial artery;posterior tibial artery;peroneal artery;fibular artery
vessel|Palmar arterial arches||Palmar arches|superficial palmar arch;deep palmar arch
vessel|Dorsalis pedis artery|Dorsalis pedis artery|Dorsalis pedis;Dorsal artery of the foot
ligament|Coracoclavicular ligaments|Coracoclavicular ligament|CC ligaments|conoid ligament;trapezoid ligament;trapezoid;conoid
ligament|Coracoacromial ligament||CA ligament
ligament|Superior glenohumeral ligament||SGHL
ligament|Middle glenohumeral ligament||MGHL
ligament|Inferior glenohumeral ligament||IGHL
ligament|Coracohumeral ligament||CHL
ligament|Sternoclavicular ligaments||SC ligaments
ligament|Medial collateral ligament of the elbow, anterior bundle|Ulnar collateral ligament of elbow|MCL;UCL;Medial collateral ligament;Medial collateral ligament of the elbow
ligament|Medial collateral ligament of the elbow, posterior bundle||Bardinet ligament
ligament|Lateral ulnar collateral ligament||LUCL
ligament|Annular ligament|Annular ligament of radius
ligament|Lacertus fibrosus|Bicipital aponeurosis|Biceps aponeurosis
ligament|Radioscaphocapitate ligament||RSC ligament
ligament|Ligament of Testut||Radioscapholunate ligament;RSL
ligament|Dorsal radiocarpal ligament||Dorsal radiotriquetral ligament;Radiolunotriquetral ligament
ligament|Scapholunate ligament||SL ligament
ligament|Lunotriquetral ligament||LT ligament
ligament|Ulnolunate and ulnotriquetral ligaments||Ulnocarpal ligaments|ulnolunate ligament;ulnotriquetral ligament
ligament|Radioulnar ligaments of the TFCC||Radioulnar ligaments
ligament|Anterior oblique ligament of the thumb||Beak ligament;AOL
ligament|Ulnar collateral ligament of the thumb MCP joint||UCL of the thumb;Thumb UCL
ligament|PIP joint collateral ligaments and volar plate|||volar plate;PIP collateral ligaments
ligament|Oblique retinacular ligament||Ligament of Landsmeer
ligament|Iliofemoral ligament||Y ligament of Bigelow
ligament|Transverse acetabular ligament||TAL
ligament|Anterior cruciate ligament||ACL;Anterior cruciate|anteromedial bundle;posterolateral bundle
ligament|Posterior cruciate ligament||PCL;Posterior cruciate|anterolateral bundle;posteromedial bundle
ligament|Meniscofemoral ligaments|||ligament of Humphrey;ligament of Wrisberg
ligament|Lateral collateral ligament of the knee|Fibular collateral ligament|LCL;Lateral collateral ligament
ligament|Superficial medial collateral ligament|Tibial collateral ligament|MCL;Superficial MCL;Medial collateral ligament
ligament|Deep medial collateral ligament||MCL;Deep MCL
ligament|Posterior oblique ligament||POL
ligament|Medial patellofemoral ligament||MPFL
ligament|Popliteofibular ligament||PFL
ligament|Arcuate ligament|Arcuate popliteal ligament
ligament|Anterior inferior tibiofibular ligament|Anterior tibiofibular ligament|AITFL;Syndesmosis
ligament|Posterior inferior tibiofibular ligament|Posterior tibiofibular ligament|PITFL;Syndesmosis
ligament|Anterior talofibular ligament||ATFL
ligament|Calcaneofibular ligament||CFL
ligament|Posterior talofibular ligament||PTFL
ligament|Superficial deltoid ligament||Deltoid ligament;Deltoid;Medial collateral ligament of the ankle
ligament|Deep deltoid ligament||Deep deltoid
ligament|Spring ligament|Plantar calcaneonavicular ligament|Calcaneonavicular ligament, plantar
ligament|Bifurcate ligament||Ligament of Chopart
ligament|Long and short plantar ligaments|||long plantar ligament;short plantar ligament;plantar calcaneocuboid ligament
ligament|Plantar plate of the great toe MTP joint||Plantar plate
ligament|Transverse atlantal ligament|Transverse ligament of atlas|Transverse ligament
ligament|Anterior longitudinal ligament||ALL
ligament|Posterior longitudinal ligament||PLL
ligament|Ligamentum flavum||Ligamenta flava;Yellow ligament
ligament|Supraspinous and interspinous ligaments|||supraspinous ligament;interspinous ligament
joint|Glenohumeral joint|Glenohumeral joint|Shoulder joint;GH joint
joint|Acromioclavicular joint||AC joint;ACJ
joint|TFCC|Articular disc of distal radio-ulnar joint|Triangular fibrocartilage complex
joint|Wrist joint|Radiocarpal joint|Radiocarpal joint
joint|Sacroiliac joint||SI joint;SIJ
joint|Knee joint||Tibiofemoral joint
joint|Ankle joint||Tibiotalar joint;Talocrural joint
joint|Subtalar joint||Talocalcaneal joint
joint|Atlantoaxial joint||C1-2 joint
bone|Clavicle||Collar bone
bone|Scapula||Shoulder blade|coracoid;coracoid process;acromion;glenoid;scapular spine;suprascapular notch
bone|Humerus|||humeral head;humeral shaft;greater tuberosity;lesser tuberosity;surgical neck;spiral groove;medial epicondyle;lateral epicondyle;capitellum;bicipital groove
bone|Radius|||radial head;radial neck;radial tuberosity;radial shaft;distal radius;radial styloid;Lister tubercle
bone|Ulna|||olecranon;coronoid;ulnar styloid;ulnar head;sublime tubercle;supinator crest
bone|Carpal bones|||scaphoid;lunate;triquetrum;pisiform;trapezium;trapezoid;capitate;hamate
bone|Pelvis|Hip bone|Innominate bone|ilium;ischium;pubis;acetabulum;iliac crest;iliac fossa;ischial tuberosity;ischial spine;ASIS;AIIS;pubic ramus;pubic tubercle;pubic symphysis
bone|Femur||Thigh bone|femoral head;femoral neck;femoral shaft;distal femur;proximal femur;greater trochanter;lesser trochanter;intertrochanteric line;linea aspera;adductor tubercle;femoral condyle;lateral femoral condyle;medial femoral condyle;medial epicondyle;lateral epicondyle
bone|Patella||Kneecap
bone|Tibia||Shin bone|tibial plateau;tibial tubercle;tibial shaft;distal tibia;proximal tibia;Gerdy tubercle;medial malleolus;posterior malleolus;tibial eminence
bone|Fibula|||fibular head;fibular neck;distal fibula;lateral malleolus
bone|Talus||Astragalus|talar neck;talar body;talar head;talar dome
bone|Calcaneus||Heel bone;Os calcis|sustentaculum;sustentaculum tali;calcaneal tuberosity
bone|Typical vertebrae|Vertebra|Vertebrae|vertebral bodies;transverse processes;spinous processes;lamina;pedicle;atlas;axis (C2);dens
space|Quadrangular space||Quadrilateral space
space|Guyon canal|Ulnar canal|Ulnar tunnel
space|Adductor canal||Hunter canal;Subsartorial canal
space|Cubital tunnel
space|Sites of PIN compression||Radial tunnel|arcade of Frohse;leash of Henry
space|Forearm compartments||Volar compartment
space|Neural foramen|Intervertebral foramen|Intervertebral foramen
test|Straight leg raise||SLR;Lasegue sign
test|Jobe test||Empty can test
test|O'Brien test||Active compression test
test|FABER test||Patrick test
test|FADIR test||Hip impingement test
test|OK sign||Kiloh-Nevin sign
test|Watson scaphoid shift||Watson test
test|Durkan test||Carpal compression test
test|Galeazzi sign||Allis sign;Galeazzi test
test|Belly press test||Napoleon sign
test|Thompson test||Simmonds test;Calf squeeze test
test|External rotation stress of the ankle||Kleiger test
test|Squeeze test of the leg||Hopkins test
test|Cross-body adduction test||Scarf test
injury|Atlas fracture||C1 fracture;Jefferson fracture
injury|Odontoid fracture||Dens fracture;C2 fracture
injury|Traumatic spondylolisthesis of the axis||Hangman fracture
injury|Lumbar disc herniation||Slipped disc;HNP
injury|Acromioclavicular separation||Shoulder separation;AC separation
injury|Glenohumeral dislocation||Shoulder dislocation;Bankart lesion;Hill-Sachs lesion
injury|Rotator cuff tear||Cuff tear
injury|Humeral shaft fracture|||Holstein-Lewis fracture
injury|Supracondylar fracture in children||Supracondylar fracture;Supracondylar fractures
injury|Radial head subluxation||Nursemaid elbow;Pulled elbow
injury|Lateral epicondylitis||Tennis elbow
injury|Cubital tunnel syndrome||Ulnar neuropathy at the elbow
injury|Distal radius fracture||Colles fracture;Smith fracture;Barton fracture
injury|Both-bone forearm fracture||Radius and ulna fracture
injury|Gamekeeper thumb||Skier thumb
injury|Jersey finger||FDP avulsion
injury|Metacarpal neck fracture||Boxer fracture
injury|De Quervain tenosynovitis||De Quervain disease
injury|Carpal tunnel syndrome||CTS
injury|Trigger finger||Stenosing tenosynovitis
injury|Femoroacetabular impingement||FAI
injury|Femoral head osteonecrosis||AVN of the hip;Avascular necrosis
injury|Slipped capital femoral epiphysis||SCFE;SUFE
injury|Developmental dysplasia of the hip||DDH;Congenital hip dislocation
injury|Perthes disease||Legg-Calve-Perthes disease;LCPD
injury|Transient synovitis of the hip||Irritable hip
injury|Anterior cruciate rupture||ACL tear;ACL rupture
injury|Meniscal tear||Meniscus tear
injury|Pilon fracture||Plafond fracture
injury|Fifth metatarsal base fracture||Jones fracture
injury|Lateral ankle sprain||Ankle sprain
injury|Achilles rupture||Achilles tendon rupture
injury|Hallux valgus||Bunion
injury|Tibialis posterior dysfunction||PTTD;Adult acquired flatfoot
injury|Morton neuroma||Interdigital neuroma
injury|Clubfoot||Talipes equinovarus;CTEV
injury|Blount disease||Tibia vara
injury|Metatarsus adductus||Metatarsus varus
injury|Flexible flatfoot||Pes planus;Pes planovalgus
injury|Tarsal coalition||Rigid flatfoot;Peroneal spastic flatfoot
injury|Pes cavus||High arched foot
injury|Radial club hand||Radial hemimelia;Radial longitudinal deficiency
injury|Thumb duplication||Preaxial polydactyly
injury|Panner disease||Osteochondrosis of the capitellum
injury|Congenital bowing of the tibia||Congenital pseudarthrosis of the tibia`.split('\n').forEach(l=>{ const [type,name,formal,aka,parts]=l.split('|').map(s=>s.trim()), e=by(type,name); if(formal&&formal!==name) e.formal=formal; if(aka) e.aka=list(aka); if(parts) e.parts=list(parts); });

// Variations that matter at surgery or on examination: type | entry | source | variation.
`muscle|Palmaris longus|Netter 163;Sobotta 175|Missing on one or both sides in about 10 to 20% of people: check before planning a graft.
muscle|Psoas minor|Netter 238|Present in about half of people.
muscle|Flexor pollicis longus|Sobotta 179|An extra head from the medial epicondyle or coronoid in up to 40%.
muscle|Abductor pollicis longus|Netter 155, 167|Often several tendon slips in the first compartment, all to be released in De Quervain disease.
muscle|Pectoralis major|Sobotta 84|A sternalis muscle may lie on top of it.
nerve|Median nerve|Netter 154, 211|The motor branch may leave through or under the transverse carpal ligament instead of beyond it.
nerve|Superficial radial nerve|Netter 211|The border with the ulnar nerve on the back of the hand often lies at the middle finger, not the ring finger.
nerve|Sciatic nerve|Sobotta 332;Netter 223|Its two parts leave the pelvis separately in about 12%; the peroneal part often pierces piriformis.
nerve|Inferior gluteal nerve|Netter 223|May leave the pelvis above or through piriformis.
nerve|Posterior femoral cutaneous nerve|Netter 223|May leave the pelvis above or through piriformis.
nerve|Obturator nerve|Netter 241|An accessory obturator nerve is present in some people.
vessel|Brachial artery|Sobotta 215|A superficial brachial artery can run beside the veins in the cubital fossa: feel for a pulse before a needle goes in.
vessel|Radial and ulnar arteries|Sobotta 238|The radial artery sometimes crosses over the thumb extensors instead of under them.
vessel|Palmar arterial arches|Netter 212|The superficial arch is complete in about 80% and the deep arch in 98%. The superficial arch dominates in two thirds.
ligament|Middle glenohumeral ligament|Netter 86|Buford complex: a thick cord with no labrum at the front and top of the glenoid.
ligament|Meniscofemoral ligaments|Netter 298|Variably present, and rarely both in one knee.
ligament|Arcuate ligament|Netter 299|Variably present.
ligament|Ligament of Struthers|Netter 121|Exists only with a supracondylar process, itself an anomaly.
bone|Patella|Netter 287|Bipartite: the upper outer part never fuses and can pass for a fracture.
bone|Talus|Netter 340, 341|Os trigonum: an unfused lateral tubercle at the back.
bone|Typical vertebrae|Sobotta 47|A cervical rib on C7 in about 1%.
space|Carpal tunnel|Netter 154|A persistent median artery or an extra muscle belly can crowd it.
space|Lateral layers of the knee|Netter 299|The fabellofibular and arcuate ligaments are variably present.
space|Greater sciatic foramen|Netter 223|The sciatic, inferior gluteal and posterior cutaneous nerves can leave above or through piriformis.
space|Extensor compartments of the wrist|Netter 155|The first compartment may hold several slips of abductor pollicis longus.`.split('\n').forEach(l=>{ const [type,name,s,v]=l.split('|').map(x=>x.trim()), e=by(type,name); e.vary=v; src(e,...list(s)); });
for(const e of BASE) if(e.src) e.src=e.src.join('; ');
}

// Muscles that end or begin in one tendon: name | words that mean it | muscles | Netter page.
const TENDONS=[
  ['Achilles tendon',['achilles tendon','achilles','calcaneal tendon','tendo calcaneus'],['Gastrocnemius','Soleus'],'318'],
  ['Conjoined tendon of the coracoid',['conjoint tendon','conjoined tendon'],['Biceps brachii','Coracobrachialis'],'128'],
  ['Quadriceps tendon',['quadriceps tendon','quadriceps','quads'],['Rectus femoris','Vastus lateralis','Vastus medialis','Vastus intermedius'],'304'],
  ['Pes anserinus',['pes anserinus','the pes'],['Sartorius','Gracilis','Semitendinosus'],'286'],
  ['Common flexor tendon',['common flexor tendon','common flexor origin','common flexors'],['Pronator teres','Flexor carpi radialis','Palmaris longus','Flexor carpi ulnaris','Flexor digitorum superficialis'],'163'],
  ['Common extensor tendon',['common extensor tendon','common extensor origin','common extensors'],['Extensor carpi radialis brevis','Extensor digitorum communis','Extensor digiti minimi','Extensor carpi ulnaris'],'166'],
  ['Iliotibial band',['iliotibial band','iliotibial tract','IT band','ITB'],['Tensor fasciae latae','Gluteus maximus'],'250'],
];
// Words that stand for several muscles at once.
const TEAMS=[['rotator cuff|cuff',['Supraspinatus','Infraspinatus','Teres minor','Subscapularis']],['hamstrings|hamstring',['Semitendinosus','Semimembranosus','Biceps femoris']],['peroneals|peroneal tendons',['Peroneus longus','Peroneus brevis']],['adductors',['Adductor longus','Adductor brevis','Adductor magnus']],['vasti',['Vastus lateralis','Vastus medialis','Vastus intermedius']],['thenar muscles',['Abductor pollicis brevis','Flexor pollicis brevis','Opponens pollicis']],['hypothenar muscles',['Abductor digiti minimi','Flexor digiti minimi brevis','Opponens digiti minimi']],['short external rotators',['Piriformis','Obturator internus','Superior and inferior gemelli','Quadratus femoris']],['triceps surae',['Gastrocnemius','Soleus']]];

// Subspecialties. An entry belongs to every one whose rule it meets, so older entries and your own are placed without being edited. One that meets none has no subspecialty.
const SUBS={trauma:'Orthopaedic trauma',spine:'Spine surgery',sports:'Sports medicine',arthro:'Arthroplasty',hand:'Hand and upper extremity',foot:'Foot and ankle',paeds:'Paediatric orthopaedics',onc:'Musculoskeletal oncology',rehab:'Orthopaedic rehabilitation'};
const subsOf=e=>{ const is=(t,re)=>e.type===t&&(!re||re.test(e.id)), use=String(e.use||''), up=/shoulder|arm|elbow|hand/.test(e.region), out=[];
  const put=(k,yes)=>yes&&out.push(k);
  // An image belongs where the injuries it is asked for in belong.
  const asked=e.type==='imaging'?String(e.used||'').split(';').flatMap(n=>BASE.filter(b=>b.type==='injury'&&b.name===n.trim())).flatMap(subsOf):[];
  put('trauma',asked.includes('trauma')||is('bone')||is('vessel')||is('nerve')||is('space',/m-compartments|thigh-comp|leg-comp|hand-comp|foot-comp|sciatic-foramen|femoral-triangle|adductor|popliteal/)||is('injury',/fracture|dislocation|separation|rupture|sprain|compartment|shock|cord-syndrome|spondylolisthesis-of|pelvic-ring|jersey|mallet|gamekeeper|subluxation|lisfranc/)||is('approach')&&/fractur|fixation|plating|malleol|column|shaft|screw|nail|tuberosity/i.test(use)||is('test',/external-rotation-stress|squeeze|allen/)||is('fact',/blood-supply|corona|judet|trauma|distances|lisfranc|syndesmosis|subtrochanteric|distal-radius|insertions|arterial-ring|atlantodental|acetabular/)||e.region==='hip'&&is('ligament'));
  put('spine',e.region==='spine'||/sacroiliac|faber/.test(e.id)); put('hand',up); put('foot',/^(leg|foot)$/.test(e.region));
  put('sports',asked.includes('sports')||is('portal')||is('approach')&&/cruciate/.test(use)||is('ligament')&&/shoulder|elbow|knee|leg|foot/.test(e.region)||is('joint')&&/shoulder|elbow|knee|foot/.test(e.region)||is('procedure')||is('test')&&(/shoulder|elbow|knee|foot/.test(e.region)||/fadir|stinchfield/.test(e.id))||is('injury',/rotator-cuff|slap|separation|glenohumeral|epicondyl|biceps|cruciate|menisc|impingement|avulsion|achilles|ankle-sprain|gamekeeper|jersey|fifth-meta|osgood|panner|knee-disloc/)||is('fact',/cruciate|corner|mcl|patellar|q-angle|syndesmosis|lucl|scapulohumeral/)||is('space',/knee|rotator/)||is('muscle')&&/supraspinatus|infraspinatus|teres-minor|subscapularis|biceps|hamstring|semi|femoris$|vastus|gastroc|soleus|gracilis|popliteus/.test(e.id));
  put('arthro',asked.includes('arthro')||is('joint')&&/shoulder|elbow|hip|knee|foot/.test(e.region)&&!/sacroiliac|subtalar|acromio/.test(e.id)||is('approach')&&/replace|arthroplasty/i.test(use)||is('injury',/femoral-neck|osteonecrosis|proximal-humerus-f|meralgia/)||is('fact',/replacement|acetabular|q-angle|patellar|hip-movement|below-piriformis/)||is('ligament',/acetabular|medial-collateral-ligament$|posterior-cruciate|collateral-ligament-of-the-knee/)||is('bone',/pelvis|femur|patella|tibia/)||is('muscle',/glute|piriformis|gemelli|quadratus-femoris|obturator|tensor-fasciae|iliopsoas/)||is('nerve',/gluteal|sciatic|femoral/)||is('test',/trendelenburg|thomas/));
  put('paeds',asked.includes('paeds')||is('injury',/scoliosis|torticollis|sprengel|synostosis|panner|madelung|club|syndactyly|duplication|developmental|perthes|transient|slipped|blount|osgood|bowing|cavus|adductus|flatfoot|coalition|vertical-talus|supracondylar|subluxation/)||is('test',/barlow|ortolani|galeazzi|coleman/)||is('fact',/childhood|ossification/)||is('approach',/ludloff/));
  put('onc',is('approach',/smith-robinson|anterolateral-humerus|volar-henry|smith-petersen|lateral-femur/)||is('space',/m-compartments|thigh-comp|leg-comp/)||is('fact',/sarcoma|tumour/));
  put('rehab',is('muscle')||is('joint')||is('root')||is('fact',/movement|range|rhythm|tracking|locking/)||is('test',/heel-rise|trendelenburg|thomas|ober|ely|coleman/));
  return out; };
