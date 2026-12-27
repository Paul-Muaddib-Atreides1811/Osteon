// Ties the words used in entries to the 3D structures. One line: layers | words in the text | model names (both are patterns).
// Layers: b bone, m muscle, f fascia and bursae, n nerve, v vessel, j joint and ligament, k bony landmark.
// Words that arm and leg share. In an entry about that limb the word means the phrase beside it, or nothing in the model.
const SAME={leg:{'medial epicondyle':'medial epicondyle of the femur','lateral epicondyle':'lateral epicondyle of the femur',trochlea:'patellar surface','interosseous membrane':'interosseous membrane of the leg',
  'extensor retinaculum':'extensor retinaculum of the ankle','flexor retinaculum':'laciniate ligament','lateral intermuscular septum':'lateral intermuscular septum of the thigh','medial intermuscular septum':'medial intermuscular septum of the thigh',
  biceps:'biceps femoris','short head of biceps':'short head of biceps femoris','long head of biceps':'long head of biceps femoris',deltoid:'deltoid ligament',lumbrical:'lumbricals of the foot',lumbricals:'lumbricals of the foot',interossei:'plantar interossei; dorsal interossei of the foot','dorsal interossei':'dorsal interossei of the foot','abductor digiti minimi':'abductor digiti minimi of the foot','digital nerve':'digital nerves of the foot','digital nerves':'digital nerves of the foot'},
 arm:{mcl:'UCL of the elbow',lcl:'LUCL',fovea:'',sesamoid:'',sesamoids:'',cord:'','extensor mechanism':'triceps'}};
const LEX = `
m|supraspinatus|^Supraspinatus
m|infraspinatus|^Infraspinatus
m|teres minor|^Teres minor
m|teres major|^Teres major
m|subscapularis|^Subscapularis
m|deltoid(?! (ligament|tuberosity|branch))|deltoid muscle
m|pectoralis major|pectoralis major
m|pectoralis minor|^Pectoralis minor
m|latissimus|^Latissimus
m|serratus anterior|^Serratus anterior
m|trapezius|trapezius muscle
m|rhomboids?( major| minor)?|^Rhomboid
m|levator scapulae|^Levator scapulae
m|subclavius|^Subclavius
m|short head of (the )?biceps(?! fem)|^Short head of biceps brachii
m|long head of (the )?biceps(?! fem)|^Long head of biceps brachii
m|biceps(?! (femoris|reflex))( brachii)?|biceps brachii
m|coracobrachialis|^Coracobrachialis
m|conjoint tendon|^(Coracobrachialis|Short head of biceps b)
m|brachialis|^Brachialis
m|triceps|triceps brachii
m|anconeus|^Anconeus
m|pronator teres|pronator teres
m|pronator quadratus|^Pronator quadratus
m|flexor carpi radialis|FCR|^Flexor carpi radialis
m|flexor carpi ulnaris|FCU|flexor carpi ulnaris
m|palmaris longus|^Palmaris longus
m|flexor digitorum superficialis|FDS|flexor digitorum superficialis
m|flexor digitorum profundus|FDP|flexor digitorum profundus
m|flexor pollicis longus|FPL|^Flexor pollicis longus
m|brachioradialis|^Brachioradialis
m|extensor carpi radialis longus|ECRL|^Extensor carpi radialis longus
m|extensor carpi radialis brevis|ECRB|^Extensor carpi radialis brevis
m|extensor carpi ulnaris|ECU|extensor carpi ulnaris
m|extensor digitorum communis|EDC|^Extensor digitorum$
m|extensor digiti minimi|EDM|EDQ|^Extensor digiti minimi
m|supinator(?! crest)|^Supinator
m|abductor pollicis longus|APL|^Abductor pollicis longus
m|extensor pollicis longus|EPL|^Extensor pollicis longus
m|extensor pollicis brevis|EPB|^Extensor pollicis brevis
m|extensor indicis|EIP|^Extensor indicis
m|abductor pollicis brevis|APB|^Abductor pollicis brevis
m|adductor pollicis|adductor pollicis
m|flexor pollicis brevis|FPB|flexor pollicis brevis
m|opponens pollicis|^Opponens pollicis
m|thenar(?! crease)|(Abductor|Opponens|flexor) pollicis( brevis| muscle)
m|hypothenar|digiti minimi.*(hand)
m|dorsal interossei(?! of the foot)|interossei(?! of the foot)|^Dorsal interossei muscles of hand
m|palmar interossei|^Palmar interossei
m|lumbricals?(?! of the foot)|^Lumbrical muscles of hand
m|iliopsoas|psoas(?! minor)|^(Psoas major|Iliacus)
m|iliacus|^Iliacus
m|gluteus maximus|^Gluteus maximus
m|gluteus medius|abductor muscles|hip abductors|^Gluteus medius
m|gluteus minimus|hip abductors|^Gluteus minimus
m|tensor fasciae latae|TFL|^Tensor fasciae
m|iliotibial (band|tract)|IT band|^Iliotibial tract
m|piriformis|^Piriformis
m|obturator internus|^Obturator internus
m|obturator externus|^Obturator externus
m|gemell(i|us)|gemellus
m|short external rotators|^(Piriformis|Obturator internus|.*gemellus|Quadratus femoris)
m|quadratus femoris|^Quadratus femoris
m|quadriceps|^(Rectus femoris|Vastus)
m|rectus femoris|^Rectus femoris
m|vastus lateralis|^Vastus lateralis
m|vastus medialis|VMO|^Vastus medialis
m|vastus intermedius|^Vastus intermedius
m|sartorius|^Sartorius
m|pectineus|^Pectineus
m|adductor longus|^Adductor longus
m|adductor brevis|^Adductor brevis
m|adductor magnus|^Adductor magnus
m|gracilis|^Gracilis
m|semitendinosus|^Semitendinosus
m|semimembranosus|^Semimembranosus
m|hamstrings?|^(Semi(tend|membr)|Long head of biceps femoris)
m|biceps femoris|biceps femoris
m|short head of biceps femoris|^Short head of biceps femoris
m|long head of biceps femoris|^Long head of biceps femoris
m|pes anserinus|^(Sartorius|Gracilis|Semitendinosus)
m|popliteus|^Popliteus
m|gastrocnemius|gastrocnemius
m|soleus|^Soleus
m|plantaris|^Plantaris
m|achilles|triceps surae|^(Calcaneal tendon|Soleus|.*gastrocnemius)
m|tibialis anterior|^Tibialis anterior
m|tibialis posterior|^Tibialis posterior
m|extensor hallucis longus|EHL|^Extensor hallucis longus
m|extensor digitorum longus|EDL|xtensor digitorum longus
m|peroneus longus|^Fibularis longus
m|peroneus brevis|^Fibularis brevis
m|peroneus tertius|^Fibularis tertius
m|peroneals|peroneal tendons|peronei|^Fibularis (longus|brevis)
m|flexor hallucis longus|FHL|^Flexor hallucis longus
m|flexor digitorum longus|FDL|^Flexor digitorum longus
m|extensor digitorum brevis|EDB|^Extensor (digitorum|hallucis) brevis
m|abductor hallucis|^Abductor hallucis
m|flexor digitorum brevis|FDB|^Flexor digitorum brevis
m|quadratus plantae|^Quadratus plantae
m|flexor hallucis brevis|flexor hallucis brevis
m|adductor hallucis|adductor hallucis
m|abductor digiti minimi of the foot|abductor digiti minimi pedis|^Abductor digiti minimi of foot
m|lumbricals of the foot|^Lumbrical muscles of foot
m|flexor digiti minimi brevis of the foot|^Flexor digiti minimi of foot
m|plantar interossei|^Plantar interossei
m|dorsal interossei of the foot|^Dorsal interossei muscles of foot
m|abductor digiti minimi(?! (of the foot|pedis))|ADM|^Abductor digiti minimi of hand
m|flexor digiti minimi brevis(?! of the foot)|^Flexor digiti minimi of hand
m|opponens digiti minimi|^Opponens digiti minimi muscle of hand
m|sternocleidomastoid|^Sternocleidomastoid
m|longus colli|^Longus colli
m|multifidus|^Multifidus
m|erector spinae|paraspinals?|sacrospinalis|^(Iliocostalis|Longissimus|Spinalis)
m|quadratus lumborum|^Quadratus lumborum
m|platysma|^Platysma
m|scalen(us|es?|i|e)|^Scalenus
m|suboccipital muscles|capitis muscle$
m|splenius|^Splenius
m|semispinalis|^Semispinalis
m|strap muscles|^(Sternohyoid|Sternothyroid|Thyrohyoid|Omohyoid)
m|omohyoid|^Omohyoid
m|diaphragm|^Diaphragm
m|external oblique|^External abdominal oblique
m|rectus abdominis|^Rectus abdominis
f|subacromial (bursa|space)|^(Subacromial|Subdeltoid) bursa
f|clavipectoral fascia|^Clavipectoral
f|fascia lata|^Fascia lata
f|flexor retinaculum(?! of the ankle)|transverse carpal ligament|^Flexor retinaculum of wrist
f|extensor retinaculum|^Extensor retinaculum of wrist
f|extensor retinaculum of the ankle|^(Superior|Inferior) extensor retinaculum of ankle
f|lateral intermuscular septum of the thigh|^Lateral femoral intermuscular septum
f|medial intermuscular septum of the thigh|^Medial femoral intermuscular septum
n|digital nerves of the foot|plantar digital branches
k|medial epicondyle of the femur|^Medial epicondyle of femur
k|lateral epicondyle of the femur|^Lateral epicondyle of femur
k|patellar surface|^Patellar surface of femur
f|laciniate ligament|^Flexor retinaculum of ankle
f|palmar (fascia|aponeurosis)|^Palmar aponeurosis
f|plantar (fascia|aponeurosis)|^Plantar aponeurosis
f|medial retinaculum|MPFL|^Medial patellar retinaculum
f|thoracolumbar fascia|lumbodorsal fascia|^Posterior layer of thoracolumbar
f|trochanteric bursa|^Trochanteric bursa
f|(medial|lateral) intermuscular septum|intermuscular septum of arm
n|axillary nerve|axillary nerve
n|suprascapular nerve|^Suprascapular nerve
n|musculocutaneous nerve|^Musculocutaneous nerve
n|(?<!superficial )radial nerve|^(Radial nerve|Deep branch of radial)
n|(superficial radial nerve|superficial branch of the radial nerve|SRN)|^(Superficial branch of radial|Dorsal digital branches of radial)
n|posterior interosseous nerve|PIN|^(Posterior interosseous nerve|Deep branch of radial)
n|median nerve|^(Median nerve|Common palmar digital branches of median)
n|recurrent motor branch|motor branch of the median|^Muscular branches of median
n|palmar cutaneous branch|^Palmar branch of median
n|anterior interosseous nerve|AIN|^Anterior interosseous nerve
n|(?<!deep )ulnar nerve|^(Ulnar nerve|Superficial branch of ulnar|Deep branch of ulnar)
n|deep (branch of the ulnar|ulnar) nerve|^Deep branch of ulnar
n|dorsal (cutaneous )?branch of the ulnar|^Dorsal (digital )?branch(es)? of ulnar
n|digital nerves?(?! of the foot)|roper palmar digital branches
n|superior gluteal nerve|^Superior gluteal nerve
n|sciatic nerve|^Sciatic nerve
n|lateral femoral cutaneous nerve|LFCN|lateral cutaneous nerve of the thigh|^Lateral femoral cutaneous
n|(?<!cutaneous )(?<!posterior )femoral nerve|^(Femoral nerve|Anterior cutaneous branches of femoral)
n|obturator nerve|obturator nerve
n|tibial nerve|^Tibial nerve
n|(?<!(deep|superficial) )(?:common )?peroneal nerve|^Common fibular nerve
n|deep peroneal nerve|^(Deep fibular|Muscular branches of deep fib|Dorsal digital branches of deep fib)
n|superficial peroneal nerve|SPN|^(Superficial fibular|.*dorsal cutaneous nerve of foot|Dorsal digital branches of superficial fib)
n|sural nerve|^(Sural nerve|Medial sural|Sural comm)
n|(spinal )?accessory nerve|^Accessory nerve
n|dorsal scapular nerve|^Dorsal scapular nerve
n|long thoracic nerve|^Long thoracic
n|pectoral nerves?|pectoral nerve$
n|thoracodorsal nerve|^Thoracodorsal nerve
n|subscapular nerves?|subscapular nerve$
n|lateral (ante?brachial cutaneous|cutaneous nerve of the forearm)|LABC|^Lateral antebrachial
n|medial (ante?brachial cutaneous|cutaneous nerve of the forearm)|MABC|edial antebrachial cutaneous
n|pudendal nerve|^Pudendal nerve
n|posterior femoral cutaneous nerve|osterior femoral cutaneous
n|genitofemoral nerve|genitofemoral
n|saphenous nerve|saphenous nerve
n|medial plantar nerve|medial plantar nerve
n|lateral plantar nerve|lateral plantar nerve
n|brachial plexus|(trunk|division|cord|Roots).*brachial plexus
n|(spinal )?(?<!spermatic )cord(?! of| or round)|^White matter of spinal cord
n|cauda equina|thecal sac|dura|^(Cauda equina|Spinal dura)
n|nerve roots?|(exiting|traversing) root|^(Anterior|Posterior) root of spinal nerve|^Spinal ganglion
n|intercostal nerves?|^Intercostal nerves
n|ilioinguinal nerve|^Ilio-inguinal
v|cephalic vein|^Cephalic vein
v|basilic vein|^Basilic vein
v|(great |long )saphenous vein|^Great saphenous
v|small saphenous vein|short saphenous|^Small saphenous
v|axillary (artery|vessels)|^Axillary (artery|vein)
v|subclavian (artery|vessels|vein)|ubclavian (artery|vein)
v|thoracoacromial|^Thoraco-acromial
v|anterior (humeral circumflex|circumflex humeral)|^Anterior circumflex humeral artery
v|posterior (humeral circumflex|circumflex humeral)|^Posterior circumflex humeral artery
v|suprascapular artery|^Suprascapular artery
v|circumflex scapular|^Circumflex scapular artery
v|subscapular artery|^Subscapular artery
v|profunda brachii|deep brachial artery|^(Deep brachial artery|Radial collateral|Middle collateral)
v|brachial (artery|vessels)|^Brachial (artery|veins)
v|radial (artery|and ulnar arteries)|^Radial artery
v|ulnar (artery|arteries)|^Ulnar artery
v|anterior interosseous artery|^Common interosseous artery
v|posterior interosseous artery|^Posterior interosseous artery
v|superficial (palmar )?arch|palmar arches|palmar arterial arches|^Superficial palmar arch
v|deep (palmar )?arch|palmar arches|palmar arterial arches|^Deep palmar arch
v|digital arter(y|ies)|roper palmar digital arteries
v|external iliac|^External iliac (artery|vein)
v|internal iliac|^Internal iliac (artery|vein)
v|superior gluteal (artery|vessels)|^Superior gluteal artery
v|inferior gluteal (artery|vessels)|^Inferior gluteal artery
v|obturator (artery|vessels)|corona mortis|^Obturator artery
v|(?<!profunda )femoral (artery|vessels|vein)|^Femoral (artery|vein)
v|profunda femoris|^Deep femoral artery|^Perforating femoral
v|perforating (arteries|branches)|^Perforating femoral
v|lateral (femoral circumflex|circumflex femoral)|LFCA|ateral circumflex femoral artery
v|medial (femoral circumflex|circumflex femoral)|MFCA|^Medial circumflex femoral artery
v|popliteal (artery|vessels|vein)|^Popliteal (artery|vein)
v|genicular|genicular artery$
v|anterior tibial (artery|vessels)|^Anterior tibial artery
v|posterior tibial (artery|vessels)|^Posterior tibial artery
v|peroneal artery|^Fibular artery
v|dorsalis pedis|^Dorsalis pedis
v|plantar arter(y|ies)|^(Medial|Lateral) plantar artery
v|vertebral arter(y|ies)|^Vertebral artery
v|carotid (sheath|artery)|(common carotid artery|^Internal jugular vein)$
v|aorta|^Abdominal aorta
v|vena cava|^Inferior vena cava
v|common iliac|^Common iliac
j|glenoid labrum|labrum(?= .*glen)|SLAP|superior labrum|^Glenoid labrum
j|acetabular labrum|hip labrum|^Acetabular labrum
j|superior glenohumeral ligament|SGHL|^Superior glenohumeral
j|middle glenohumeral ligament|MGHL|^Middle glenohumeral
j|inferior glenohumeral ligament|IGHL|^Inferior glenohumeral
j|coracohumeral ligament|^Coracohumeral
j|coracoclavicular ligaments?|conoid|trapezoid ligament|^(Conoid|Trapezoid) ligament
j|coracoacromial ligament|^Coraco-?acromial
j|acromioclavicular (ligaments?|joint|capsule)|cromioclavicular
j|costoclavicular ligament|^Costoclavicular
j|sternoclavicular (ligaments?|joint)|sternoclavicular
j|superior transverse scapular ligament|^(Superior )?transverse scapular
j|(glenohumeral|shoulder) (joint )?capsule|glenohumeral joint|^Articular capsule of glenohumeral
j|elbow (joint )?capsule|elbow joint|^Articular capsule of elbow
j|medial collateral ligament of the elbow|UCL of the elbow|^Ulnar collateral ligament$
j|(lateral )?ulnar collateral ligament(?! of the thumb)|LUCL|^Radial collateral ligament$
j|annular ligament|^Annular ligament of radius
j|interosseous membrane(?! of the leg)|^Interosseous membrane of forearm
j|oblique cord|^Oblique cord
j|quadrate ligament|^Quadrate lig
j|TFCC|radioulnar ligaments|triangular fibrocartilage|(adio-ulnar ligament|disc of distal radio)
j|radioscaphocapitate|^Radioscaphocapitate
j|long radiolunate|^Radiate carpal
j|ulnolunate|^Ulno(lunate|triquetral)
j|dorsal radiocarpal|^Dorsal radiocarpal
j|dorsal intercarpal|^Dorsal (intercarpal|scaphotriq)
j|scapholunate ligament|scapholunate|^Dorsal intercarpal
j|lunotriquetral|^(Lunotriq|Palmar lunotriq)
j|MCP collateral|MCP joint|^Collateral metacarpophalangeal
j|PIP joint collateral|volar plate|^(Palmar|Collateral) interphalangeal ligaments( of hand)?$
j|hip capsule|hip joint|^Articular capsule of hip
j|iliofemoral ligament|iliofemoral
j|pubofemoral|^Pubofemoral
j|ischiofemoral|^Ischiofemoral
j|transverse acetabular ligament|^Transverse acetabular
j|ligamentum teres|^Ligament of head of femur
j|posterior sacroiliac|^(Posterior|Interosseous) sacro-iliac
j|anterior sacroiliac|^Anterior sacro-iliac
j|sacrospinous|^Sacrospinous
j|sacrotuberous|^Sacrotuberous
j|iliolumbar ligament|^Iliolumbar ligament
j|pubic symphysis|symphysis|^(Pubic symphysis|Interpubic disc)
j|anterior cruciate|ACL|^Anterior cruciate
j|posterior cruciate|PCL|^Posterior cruciate
j|meniscofemoral|^Posterior cruciate
j|medial menisc(us|al)|menisci|meniscal|^Medial meniscus
j|lateral menisc(us|al)|menisci|meniscal|^Lateral meniscus
j|lateral collateral ligament of the knee|LCL|^Fibular collateral
j|popliteofibular|^Popliteofibular
j|arcuate (ligament|popliteal)|^Arcuate popliteal
j|superficial (medial collateral|MCL)|(?<!deep )MCL|^Superficial part of tibial collateral
j|deep (medial collateral|MCL)|^Deep part of tibial collateral
j|posterior oblique ligament|^Oblique popliteal
m|patellar (ligament|tendon)|extensor mechanism|^Rectus femoris
j|knee capsule|knee joint|^Articular capsule of knee
j|anterior inferior tibiofibular|AITFL|syndesmo(sis|tic)|^Anterior tibiofibular
j|posterior inferior tibiofibular|PITFL|syndesmo(sis|tic)|^(Posterior|Transverse) tibiofibular
j|interosseous membrane of the leg|^Interosseous membrane of leg
j|anterior talofibular|ATFL|^Anterior talofibular
j|calcaneofibular|CFL|^Calcaneofibular
j|posterior talofibular|PTFL|^Posterior talofibular
j|(superficial )?deltoid ligament|^Tibio(calcaneal|navicular)
j|deep deltoid|deltoid ligament|tibiotalar
j|spring ligament|^Plantar calcaneonavicular
j|bifurcate|^Calcaneo(cuboid|navicular) ligament
j|(long|short) plantar ligament|^(Long plantar|Plantar calcaneocuboid)
j|lisfranc ligament|^(Cuneometatarsal interosseous|Dorsal tarsometatarsal)
j|plantar plate|^Plantar metatarsophalangeal
j|interosseous talocalcaneal|^Talocalcaneal interosseous
j|anterior longitudinal|^Anterior longitudinal
j|posterior longitudinal|^Posterior longitudinal
j|ligamentum flavum|ligamenta flava|^Ligamenta flava
j|supraspinous(?! fossa)|^Supraspinous
j|interspinous|^Interspinous
j|(intervertebral |lumbar )?discs?(?! of distal)|^Intervertebral disc L
j|nucleus|^Nucleus pulposus L
j|cervical discs?|^Intervertebral disc C
b|clavicle|^Clavicle
b|scapula|acromion|coracoid|glenoid|^Scapula
b|humerus|humeral|tuberosity of the humerus|epicondyle(?! of the femur)|capitellum|trochlea(?! of the talus)|^Humerus
b|radius|radial head|radial styloid|lister|^Radius
b|ulna|olecranon|coronoid process|^Ulna$
b|carpal bones|carpus|^(Scaphoid|Lunate|Triquetrum|Pisiform|Trapezium|Trapezoid|Capitate|Hamate)
b|scaphoid|^Scaphoid
b|lunate|^Lunate
b|triquetr(um|al)|^Triquetrum
b|pisiform|^Pisiform
b|trapezium|^Trapezium
b|trapezoid(?! lig)|^Trapezoid
b|capitate|^Capitate
b|hamate|^Hamate
b|metacarpals?|metacarpal bone
b|thumb metacarpal|first metacarpal|^First metacarpal
b|fifth metacarpal|^Fifth metacarpal
b|(finger|hand) phalanges|phalanx of .* finger of hand
b|pelvis|ilium|ischi(um|al)|pub(is|ic)|acetabul(um|ar)|iliac (crest|spine)|ASIS|^Hip bone
b|sacrum|sacral|^Sacrum
b|coccyx|^Coccyx
b|femur|femoral (head|neck|shaft|condyle)|trochanter|^Femur
b|patella|^Patella
b|tibia|tibial (plateau|tubercle|shaft)|medial malleolus|pilon|^Tibia
b|fibula(r head|r neck)?|lateral malleolus|^Fibula$
b|talus|talar|^Talus
b|calcaneus|calcaneal|sustentaculum|^Calcaneus
b|navicular|^Navicular
b|cuboid|^Cuboid
b|cuneiforms?|cuneiform
b|metatarsals?|metatarsal bone
b|fifth metatarsal|^Fifth metatarsal
b|(second|2nd) metatarsal|^Second metatarsal
b|(first|1st) metatarsal|^First metatarsal
b|sesamoids?|^Sesamoid
b|great toe|hallux|first finger of foot
b|toes|finger of foot
b|atlas|C1|^Atlas
b|axis|C2|dens|odontoid|^Axis
b|cervical (spine|vertebrae)|C[3-7]|^Vertebra C
b|thoracic (spine|vertebrae)|^Vertebra T
b|lumbar (spine|vertebrae)|pedicle|lamina|facet joints?|lumbar facets?|^Vertebra L
b|skull|occiput|^(Occipital|Temporal|Parietal|Frontal|Mandible)
b|ribs?|rib$
b|sternum|^(Manubrium|Body of sternum)
k|greater tuberosity|^Greater tubercle
k|lesser tuberosity|^Lesser tubercle
k|bicipital groove|^Intertubercular sulcus
k|spiral groove|radial groove|^Radial groove
k|deltoid tuberosity|^Deltoid tuberosity
k|surgical neck|^Surgical neck
k|anatomic(al)? neck|^Anatomical neck
k|medial epicondyle|^Medial epicondyle of humerus
k|lateral epicondyle|^Lateral epicondyle of humerus
k|olecranon|^Olecranon$
k|sublime tubercle|^Sublime
k|radial tuberosity|^Radial tuberosity
k|lister|^Dorsal radial tubercle
k|supinator crest|^Supinator crest
k|coracoid|^Coracoid process
k|spinoglenoid|^Spinoglenoid notch
k|suprascapular notch|^Scapular notch
k|supraglenoid|^Supraglenoid
k|infraglenoid|^Infraglenoid
k|hook of (the )?hamate|^Hook of hamate
k|ASIS|anterior superior iliac spine|^Anterior superior iliac
k|AIIS|anterior inferior iliac spine|^Anterior inferior iliac
k|ischial spine|^Ischial spine
k|ischial tuberosity|^Ischial tuberosity
k|greater trochanter|^Greater trochanter
k|lesser trochanter|^Lesser trochanter
k|linea aspera|^Linea aspera
k|adductor tubercle|^Adductor tubercle
k|gluteal tuberosity|^Gluteal tuberosity
k|fovea|^Fovea for lig
k|tibial (tubercle|tuberosity)|^Tibial tuberosity
k|gerdy|^Tubercle of iliotibial
k|fibular head|head of the fibula|^Head of fibula
k|fibular neck|neck of the fibula|^Neck of fibula
k|soleal line|^Soleal line
k|medial malleolus|^Medial malleolus
k|lateral malleolus|^Lateral malleolus
k|sustentaculum|^Sustentaculum
k|(talar neck|neck of the talus)|^Neck of talus
k|sinus tarsi|^Tarsal sinus
k|pars|^Pars inter
k|foramen transversarium|transverse foramen|^Foramen trans
`.trim().split('\n').map(l=>{ const p=l.split('|'), layer=p.shift(); /* last pattern may itself contain | inside brackets */ let i=p.length-1, model=p[i]; while((model.match(/\)/g)||[]).length>(model.match(/\((?!\?)|\(\?/g)||[]).length&&i>0) model=p[--i]+'|'+model; return {layer,words:p.slice(0,i).join('|'),model}; });

// What to show for entries whose own name is not a structure. Same words as above; v = view to open with.
const SCENES = Object.fromEntries(`
approach-deltopectoral|front|deltoid; pectoralis major; cephalic vein; conjoint tendon; subscapularis; humerus; scapula; clavicle; axillary nerve; musculocutaneous nerve
approach-lateral-deltoid-split|side|deltoid; supraspinatus; axillary nerve; humerus; scapula; clavicle
approach-posterior-shoulder|back|deltoid; infraspinatus; teres minor; axillary nerve; suprascapular nerve; scapula; humerus
approach-anterolateral-humerus|front|deltoid; pectoralis major; brachialis; biceps; brachioradialis; radial nerve; lateral antebrachial cutaneous; humerus
approach-posterior-humerus|back|triceps; radial nerve; profunda brachii; ulnar nerve; humerus
approach-kocher|side|anconeus; extensor carpi ulnaris; posterior interosseous nerve; annular ligament; LUCL; humerus; radius; ulna
approach-volar-henry|front|brachioradialis; pronator teres; flexor carpi radialis; supinator; flexor pollicis longus; pronator quadratus; radial artery; superficial radial nerve; posterior interosseous nerve; radius; ulna
approach-dorsal-thompson|back|extensor carpi radialis brevis; extensor digitorum communis; supinator; posterior interosseous nerve; abductor pollicis longus; extensor pollicis brevis; radius; ulna
approach-open-carpal-tunnel-release|front|flexor retinaculum; palmar fascia; median nerve; recurrent motor branch; palmar cutaneous branch; superficial arch; carpal bones; metacarpals; ulnar nerve
approach-direct-anterior-smith-petersen|front|sartorius; tensor fasciae latae; rectus femoris; gluteus medius; lateral femoral cutaneous nerve; femoral nerve; femoral artery; lateral femoral circumflex; pelvis; femur
approach-anterolateral-watson-jones|side|tensor fasciae latae; gluteus medius; vastus lateralis; superior gluteal nerve; pelvis; femur
approach-direct-lateral-hardinge|side|iliotibial band; gluteus medius; gluteus minimus; vastus lateralis; superior gluteal nerve; pelvis; femur
approach-posterior-moore|back|gluteus maximus; piriformis; obturator internus; gemelli; quadratus femoris; sciatic nerve; inferior gluteal artery; pelvis; femur; sacrum
approach-kocher-langenbeck|back|gluteus maximus; piriformis; obturator internus; gemelli; sciatic nerve; superior gluteal artery; superior gluteal nerve; pelvis; femur; sacrum
approach-ilioinguinal|front|external oblique; iliopsoas; femoral nerve; femoral vessels; external iliac; lateral femoral cutaneous nerve; obturator nerve; corona mortis; pelvis; sacrum
approach-lateral-femur|side|iliotibial band; vastus lateralis; profunda femoris; femur
approach-medial-parapatellar|front|quadriceps; patellar tendon; medial retinaculum; saphenous nerve; femur; patella; tibia; fibula
approach-anterolateral-proximal-tibia|side|iliotibial band; tibialis anterior; lateral meniscus; common peroneal nerve; tibia; fibula; femur
approach-lateral-fibula|side|peroneus longus; peroneus brevis; superficial peroneal nerve; sural nerve; fibula; tibia; talus; calcaneus
approach-posterolateral-ankle|back|peroneus brevis; peroneus longus; flexor hallucis longus; achilles; sural nerve; posterior inferior tibiofibular; tibia; fibula; talus; calcaneus
approach-anterior-cervical-smith-robinson|front|platysma; sternocleidomastoid; strap muscles; longus colli; carotid sheath; cervical vertebrae; atlas; axis; cervical discs
approach-posterior-lumbar-midline|back|thoracolumbar fascia; erector spinae; multifidus; ligamentum flavum; cauda equina; nerve roots; lumbar vertebrae; sacrum
approach-posterior-cervical-midline|back|trapezius; splenius; semispinalis; vertebral artery; cervical vertebrae; atlas; axis; cord
approach-posterior-elbow-with-olecranon-osteotomy|back|triceps; anconeus; ulnar nerve; radial nerve; humerus; ulna; radius
approach-posterior-elbow-triceps-reflecting-bryan-morrey|back|triceps; anconeus; ulnar nerve; humerus; ulna; radius
approach-dorsal-wrist|back|extensor retinaculum; extensor pollicis longus; extensor digitorum communis; extensor carpi radialis brevis; superficial radial nerve; posterior interosseous nerve; radius; ulna; carpal bones; metacarpals
approach-volar-finger-bruner|front|flexor digitorum profundus; flexor digitorum superficialis; digital nerves; digital arteries; metacarpals; hand phalanges
approach-medial-hip-ludloff|front|adductor longus; gracilis; adductor brevis; adductor magnus; pectineus; obturator nerve; medial femoral circumflex; iliopsoas; pelvis; femur
approach-posterolateral-tibia-harmon|back|gastrocnemius; soleus; flexor hallucis longus; tibialis posterior; peroneus longus; peroneal artery; sural nerve; tibia; fibula
approach-anterolateral-ankle|front|extensor digitorum longus; peroneus tertius; extensor digitorum brevis; superficial peroneal nerve; deep peroneal nerve; dorsalis pedis; tibia; fibula; talus; calcaneus; navicular; cuboid
approach-posterior-thoracic-midline|back|trapezius; thoracolumbar fascia; erector spinae; multifidus; ligamentum flavum; thoracic vertebrae; ribs; nerve roots
approach-thoracic-costotransversectomy|back|trapezius; latissimus dorsi; erector spinae; intercostal nerves; thoracic vertebrae; ribs; spinal cord
approach-transthoracic-anterior-thoracic|side|intercostal nerves; aorta; thoracic vertebrae; ribs; spinal cord
approach-anterior-retroperitoneal-lumbar|front|external oblique; quadratus lumborum; iliopsoas; aorta; inferior vena cava; genitofemoral nerve; lumbar vertebrae; discs; pelvis
approach-modified-stoppa|front|rectus abdominis; obturator internus; obturator nerve; obturator vessels; external iliac; femoral nerve; pelvis; sacrum
approach-direct-posterior-knee|back|semitendinosus; semimembranosus; biceps femoris; gastrocnemius; popliteal artery; tibial nerve; common peroneal nerve; sural nerve; femur; tibia; fibula
approach-posteromedial-proximal-tibia|inside|sartorius; gracilis; semitendinosus; semimembranosus; gastrocnemius; soleus; popliteus; saphenous nerve; great saphenous vein; popliteal artery; tibia; fibula; femur
approach-anterior-ankle|front|tibialis anterior; extensor hallucis longus; extensor digitorum longus; deep peroneal nerve; anterior tibial artery; dorsalis pedis; tibia; fibula; talus; calcaneus; navicular
approach-extensile-lateral-calcaneus|side|achilles; peroneus longus; peroneus brevis; sural nerve; calcaneofibular ligament; fibula; tibia; talus; calcaneus; cuboid
approach-sinus-tarsi|side|peroneus longus; peroneus brevis; sural nerve; calcaneofibular ligament; fibula; tibia; talus; calcaneus; cuboid
approach-dorsal-midfoot|front|extensor hallucis longus; dorsalis pedis; deep peroneal nerve; superficial peroneal nerve; talus; navicular; cuneiforms; cuboid; metatarsals
approach-volar-wrist|front|palmaris longus; flexor carpi radialis; flexor pollicis longus; flexor digitorum superficialis; flexor digitorum profundus; pronator quadratus; median nerve; palmar cutaneous branch; recurrent motor branch; superficial arch; radius; ulna; carpal bones
approach-mid-lateral-finger|side|flexor digitorum profundus; flexor digitorum superficialis; digital nerves; digital arteries; metacarpals; hand phalanges
space-quadrangular-space|back|teres minor; teres major; long head of triceps; axillary nerve; posterior circumflex humeral; humerus; scapula
space-triangular-space|back|teres minor; teres major; triceps; circumflex scapular; scapula; humerus
space-triangular-interval|back|teres major; triceps; radial nerve; profunda brachii; humerus; scapula
space-carpal-tunnel|front|flexor retinaculum; median nerve; flexor pollicis longus; flexor digitorum superficialis; flexor digitorum profundus; carpal bones; metacarpals; radius; ulna
space-guyon-canal|front|ulnar nerve; ulnar artery; pisiform; hamate; flexor retinaculum; carpal bones; metacarpals
space-extensor-compartments-of-the-wrist|back|APL; EPB; ECRL; ECRB; EPL; EDC; EIP; EDM; ECU; extensor retinaculum; radius; ulna; carpal bones; metacarpals
space-greater-sciatic-foramen|back|piriformis; sciatic nerve; superior gluteal nerve; pudendal nerve; superior gluteal artery; inferior gluteal artery; sacrospinous; sacrotuberous; pelvis; sacrum
space-femoral-triangle|front|sartorius; adductor longus; iliopsoas; pectineus; femoral nerve; femoral vessels; profunda femoris; pelvis; femur
space-adductor-canal|front|sartorius; vastus medialis; adductor longus; adductor magnus; femoral vessels; saphenous nerve; femur
space-popliteal-fossa|back|biceps femoris; semimembranosus; semitendinosus; gastrocnemius; tibial nerve; common peroneal nerve; popliteal vessels; femur; tibia; fibula
space-leg-compartments|front|tibialis anterior; EHL; EDL; peroneus longus; peroneus brevis; gastrocnemius; soleus; tibialis posterior; FHL; FDL; interosseous membrane of the leg; deep peroneal nerve; tibial nerve; tibia; fibula
space-tarsal-tunnel|inside|tibialis posterior; FDL; FHL; posterior tibial artery; tibial nerve; laciniate ligament; tibia; talus; calcaneus; navicular
space-rotator-interval|front|supraspinatus; subscapularis; long head of biceps; coracohumeral ligament; superior glenohumeral ligament; scapula; humerus
space-cubital-tunnel|inside|ulnar nerve; flexor carpi ulnaris; medial collateral ligament of the elbow; humerus; ulna; radius
space-arm-compartments|front|biceps; brachialis; coracobrachialis; triceps; musculocutaneous nerve; radial nerve; median nerve; ulnar nerve; brachial artery; humerus
space-forearm-compartments|front|FDS; FDP; FPL; FCR; FCU; pronator teres; EDC; ECU; brachioradialis; ECRL; interosseous membrane; radius; ulna
space-sites-of-median-nerve-compression-in-the-forearm|front|median nerve; anterior interosseous nerve; pronator teres; FDS; biceps; humerus; radius; ulna
space-sites-of-pin-compression|front|posterior interosseous nerve; radial nerve; supinator; ECRB; humerus; radius; ulna
space-flexor-tendon-zones|front|FDS; FDP; FPL; carpal bones; metacarpals; hand phalanges; radius; ulna
space-extensor-tendon-zones|back|EDC; EPL; EIP; EDM; carpal bones; metacarpals; hand phalanges; radius; ulna
space-deep-spaces-of-the-hand|front|FDP; adductor pollicis; lumbricals; carpal bones; metacarpals; hand phalanges
space-hand-compartments|front|thenar; hypothenar; dorsal interossei; palmar interossei; adductor pollicis; metacarpals; carpal bones; hand phalanges
space-anatomic-snuffbox|back|EPL; EPB; APL; radial artery; superficial radial nerve; scaphoid; trapezium; radius; metacarpals
space-thigh-compartments|front|quadriceps; sartorius; adductor longus; adductor magnus; gracilis; hamstrings; femoral nerve; sciatic nerve; obturator nerve; femur
space-medial-layers-of-the-knee|inside|sartorius; gracilis; semitendinosus; superficial MCL; deep MCL; saphenous nerve; femur; tibia; patella
space-lateral-layers-of-the-knee|side|iliotibial band; biceps femoris; LCL; popliteofibular; arcuate ligament; popliteus; common peroneal nerve; femur; tibia; fibula; patella
space-plantar-layers-of-the-foot|under|plantar fascia; abductor hallucis; FDB; quadratus plantae; FDL; FHL; flexor hallucis brevis; adductor hallucis; medial plantar nerve; lateral plantar nerve; calcaneus; metatarsals; toes; cuboid; navicular; cuneiforms
space-foot-compartments|under|abductor hallucis; FDB; quadratus plantae; adductor hallucis; plantar interossei; calcaneus; metatarsals; toes; cuboid; navicular; cuneiforms
space-neural-foramen|side|lumbar vertebrae; nerve roots; discs; ligamentum flavum; cauda equina
fact-humeral-head-blood-supply|front|humerus; anterior circumflex humeral; posterior circumflex humeral; axillary artery
fact-radial-nerve-distances|back|radial nerve; humerus
fact-elbow-ossification-centres|front|humerus; radius; ulna
fact-lucl-attachments|side|LUCL; annular ligament; humerus; radius; ulna; supinator crest
fact-scaphoid-blood-supply|back|scaphoid; radial artery; radius; carpal bones
fact-flexor-pulleys|front|FDS; FDP; metacarpals; hand phalanges
fact-femoral-head-blood-supply|back|medial femoral circumflex; lateral femoral circumflex; profunda femoris; femur; pelvis
fact-corona-mortis|front|obturator artery; external iliac; pelvis; symphysis; sacrum
fact-acetabular-screw-quadrants|side|pelvis; sciatic nerve; external iliac; obturator nerve; obturator artery; sacrum
fact-subtrochanteric-deformity|front|femur; iliopsoas; gluteus medius; adductor longus; short external rotators; pelvis
fact-cruciate-attachments|front|ACL; PCL; femur; tibia; medial meniscus; lateral meniscus
fact-posterolateral-corner|side|LCL; popliteus; popliteofibular; arcuate ligament; biceps femoris; femur; tibia; fibula
fact-mcl-anatomy|inside|superficial MCL; deep MCL; femur; tibia; medial meniscus
fact-talus-blood-supply|inside|talus; posterior tibial artery; anterior tibial artery; peroneal artery; tibia; fibula; calcaneus
fact-lisfranc-ligament|front|lisfranc ligament; cuneiforms; metatarsals; navicular; cuboid
fact-syndesmosis-ligaments|front|syndesmosis; interosseous membrane of the leg; tibia; fibula; talus
fact-cervical-and-lumbar-root-exit|side|nerve roots; cervical vertebrae; lumbar vertebrae; sacrum; atlas; axis
fact-cervical-landmarks|front|cervical vertebrae; atlas; axis; skull; sternocleidomastoid
fact-vertebral-artery|side|vertebral artery; cervical vertebrae; atlas; axis
fact-lumbar-pedicle-entry|back|lumbar vertebrae; sacrum
fact-spinal-cord-end|back|spinal cord; cauda equina; lumbar vertebrae; thoracic vertebrae; sacrum
fact-anterior-spinal-artery|front|spinal cord; aorta; thoracic vertebrae; lumbar vertebrae
fact-scapulohumeral-rhythm|back|scapula; humerus; clavicle; serratus anterior; trapezius; deltoid; ribs
fact-proximal-humerus-insertions|front|humerus; supraspinatus; infraspinatus; teres minor; subscapularis; pectoralis major; latissimus; teres major
fact-digital-neurovascular-order|front|digital nerves; digital arteries; metacarpals; hand phalanges
fact-palmar-arches|front|superficial arch; deep arch; radial artery; ulnar artery; carpal bones; metacarpals; hand phalanges
fact-finger-joint-movers|front|FDS; FDP; EDC; lumbricals; dorsal interossei; metacarpals; hand phalanges
fact-thumb-and-hypothenar-supply|front|thenar; hypothenar; adductor pollicis; median nerve; ulnar nerve; carpal bones; metacarpals; hand phalanges
fact-nerves-below-piriformis|back|piriformis; sciatic nerve; pudendal nerve; posterior femoral cutaneous nerve; pelvis; sacrum; femur
fact-femoral-neck-arterial-ring|back|medial femoral circumflex; lateral femoral circumflex; femur; pelvis
fact-femoral-head-supply-in-childhood|back|medial femoral circumflex; ligamentum teres; femur; pelvis
fact-patellar-tracking|front|patella; quadriceps; medial retinaculum; femur; tibia
fact-patellar-height|side|patella; patellar tendon; femur; tibia
fact-transverse-tarsal-locking|front|talus; calcaneus; navicular; cuboid
fact-fhl-course|back|FHL; tibia; fibula; talus; calcaneus; sustentaculum; toes; metatarsals
fact-spinal-cord-tracts|back|spinal cord; cervical vertebrae; thoracic vertebrae
fact-facet-orientation|side|cervical vertebrae; thoracic vertebrae; lumbar vertebrae
fact-atlantodental-interval|front|atlas; axis; cervical vertebrae
fact-distal-radius-angles|front|radius; ulna; carpal bones
fact-judet-views|front|pelvis; sacrum
fact-q-angle|front|pelvis; femur; patella; tibia; patellar tendon
fact-shoulder-movement|front|scapula; humerus; clavicle; deltoid; supraspinatus
fact-hip-movement|front|pelvis; femur; iliopsoas; gluteus maximus; gluteus medius
fact-ankle-and-foot-movement|side|tibia; fibula; talus; calcaneus; navicular; cuboid; cuneiforms; metatarsals
root-c4|front|trapezius; levator scapulae; nerve roots; cervical vertebrae
root-c5|front|deltoid; biceps; brachial plexus; axillary nerve; cervical vertebrae
root-c6|front|biceps; ECRL; ECRB; brachioradialis; brachial plexus; cervical vertebrae
root-c7|back|triceps; EDC; FCR; radial nerve; brachial plexus; cervical vertebrae
root-c8|front|FDP; FPL; brachial plexus; ulnar nerve; cervical vertebrae
root-t1|front|dorsal interossei; ulnar nerve; brachial plexus; cervical vertebrae
root-l1|front|iliopsoas; ilioinguinal nerve; lumbar vertebrae; pelvis
root-l2|front|iliopsoas; femoral nerve; lumbar vertebrae; pelvis
root-l3|front|quadriceps; femoral nerve; obturator nerve; lumbar vertebrae; pelvis; femur
root-l4|front|tibialis anterior; quadriceps; femoral nerve; lumbar vertebrae; pelvis; femur; tibia
root-l5|front|EHL; gluteus medius; deep peroneal nerve; sciatic nerve; lumbar vertebrae; pelvis; tibia
root-s1|back|gastrocnemius; soleus; peroneus longus; sciatic nerve; tibial nerve; sacrum; tibia; fibula; calcaneus
root-s2-to-s4|back|sacrum; pudendal nerve; pelvis
injury-felon|front|flexor digitorum profundus; digital nerves; hand phalanges
injury-flexor-tenosynovitis|front|FDS; FDP; hand phalanges; metacarpals
injury-femoroacetabular-impingement|front|pelvis; femur; acetabular labrum
injury-slipped-capital-femoral-epiphysis|front|femur; pelvis; medial femoral circumflex
injury-syndactyly|front|hand phalanges; metacarpals
injury-thumb-duplication|front|APB; opponens pollicis; trapezium; metacarpals; hand phalanges
injury-perthes-disease|front|femur; pelvis; medial femoral circumflex
injury-osgood-schlatter-disease|front|patellar ligament; patella; tibia; femur
injury-metatarsus-adductus|front|metatarsals; cuboid; navicular; talus; calcaneus
injury-flexible-flatfoot|inside|spring ligament; tibialis posterior; navicular; talus; calcaneus; metatarsals
injury-tarsal-coalition|side|calcaneus; navicular; talus; cuboid
injury-scoliosis|back|cervical vertebrae; thoracic vertebrae; lumbar vertebrae; pelvis
injury-congenital-muscular-torticollis|front|sternocleidomastoid; clavicle; skull
fact-knee-replacement-femoral-rotation|front|femur; tibia
fact-bone-tumours-around-the-knee|front|femur; tibia; fibula
fact-surgical-staging-of-sarcoma|front|quadriceps; adductor longus; adductor magnus; femur
injury-spinal-and-neurogenic-shock|back|spinal cord; cervical vertebrae; thoracic vertebrae
ligament-medial-patellofemoral-ligament|front|medial retinaculum; patella; femur; vastus medialis
ligament-long-and-short-plantar-ligaments|under|long plantar ligament; calcaneus; cuboid; metatarsals
ligament-transverse-atlantal-ligament|back|atlas; axis
ligament-alar-ligaments|back|atlas; axis; skull
ligament-tectorial-membrane|back|atlas; axis; posterior longitudinal
test-spurling-test|side|cervical vertebrae; nerve roots; atlas; axis
test-straight-leg-raise|back|sciatic nerve; nerve roots; lumbar vertebrae; pelvis; sacrum; femur
test-hoffmann-sign|front|spinal cord; cervical vertebrae
test-hawkins-test|side|supraspinatus; subacromial bursa; coracoacromial ligament; scapula; humerus
test-o-brien-test|front|glenoid labrum; long head of biceps; scapula; humerus
test-apprehension-and-relocation-test|front|IGHL; glenoid labrum; scapula; humerus
test-jerk-test|back|glenoid labrum; scapula; humerus
test-elbow-flexion-test|inside|ulnar nerve; humerus; ulna; radius
test-durkan-test|front|median nerve; flexor retinaculum; carpal bones; radius; ulna
test-finkelstein-test|back|APL; EPB; radius; scaphoid; metacarpals
test-piano-key-sign|back|TFCC; radius; ulna; carpal bones
test-allen-test|front|radial artery; ulnar artery; palmar arches; radius; ulna; carpal bones; metacarpals
test-elson-test|back|EDC; metacarpals; hand phalanges
test-fadir-test|front|acetabular labrum; pelvis; femur
test-thomas-test|front|iliopsoas; pelvis; femur; lumbar vertebrae
test-barlow-test|front|hip joint; pelvis; femur
test-valgus-and-varus-stress-of-the-knee|front|superficial MCL; LCL; femur; tibia; fibula
test-coleman-block-test|side|calcaneus; first metatarsal; peroneus longus; tibialis posterior
fact-shoulder-trauma-views|front|scapula; humerus; clavicle
fact-dermatome-landmarks|front|nerve roots; brachial plexus; cervical vertebrae; lumbar vertebrae; thoracic vertebrae
fact-vincula|front|FDS; FDP; hand phalanges
bone-pelvis|front|pelvis; sacrum; coccyx; symphysis
bone-typical-vertebrae|side|cervical vertebrae; thoracic vertebrae; lumbar vertebrae; atlas; axis
joint-glenohumeral-joint|front|glenohumeral joint; glenoid labrum; SGHL; MGHL; IGHL; coracohumeral ligament; humerus; scapula
joint-acromioclavicular-joint|front|acromioclavicular joint; coracoclavicular ligaments; coracoacromial ligament; clavicle; scapula
joint-elbow-joint|front|medial collateral ligament of the elbow; LUCL; annular ligament; humerus; radius; ulna
joint-wrist-joint|front|radioscaphocapitate; long radiolunate; ulnolunate; dorsal radiocarpal; TFCC; carpal bones; radius; ulna; metacarpals
joint-tfcc|front|TFCC; ulnolunate; radius; ulna; carpal bones
joint-hip-joint|front|iliofemoral ligament; pubofemoral; ischiofemoral; acetabular labrum; pelvis; femur
joint-sacroiliac-joint|back|posterior sacroiliac; anterior sacroiliac; sacrospinous; sacrotuberous; pelvis; sacrum
joint-knee-joint|front|ACL; PCL; medial meniscus; lateral meniscus; superficial MCL; LCL; patellar tendon; femur; tibia; fibula; patella
joint-ankle-joint|side|ATFL; CFL; PTFL; deltoid ligament; syndesmosis; tibia; fibula; talus; calcaneus
joint-subtalar-joint|side|interosseous talocalcaneal; CFL; talus; calcaneus; navicular; cuboid
joint-lumbar-motion-segment|side|lumbar vertebrae; discs; ligamentum flavum; anterior longitudinal; posterior longitudinal; interspinous; supraspinous
joint-atlantoaxial-joint|front|atlas; axis; cervical vertebrae
vessel-leg-arteries|back|anterior tibial artery; posterior tibial artery; peroneal artery; popliteal artery; tibia; fibula; femur
vessel-radial-and-ulnar-arteries|front|radial artery; ulnar artery; brachial artery; radius; ulna; humerus; carpal bones; metacarpals
imaging-cervical-spine-lateral-view|side|atlas; axis; cervical vertebrae; cervical discs
imaging-open-mouth-view-of-the-dens|front|atlas; axis
imaging-thoracolumbar-spine-ap-and-lateral-views|front|thoracic vertebrae; lumbar vertebrae; discs; sacrum
imaging-full-length-spine-film|back|cervical vertebrae; thoracic vertebrae; lumbar vertebrae; sacrum; pelvis; ribs
imaging-ct-of-the-spine|side|atlas; axis; cervical vertebrae; thoracic vertebrae; lumbar vertebrae
imaging-mri-of-the-spine|side|cervical vertebrae; thoracic vertebrae; lumbar vertebrae; discs; cervical discs
imaging-true-ap-view-of-the-shoulder|front|humerus; scapula; clavicle; greater tuberosity
imaging-axillary-view-of-the-shoulder|front|humerus; scapula; clavicle; lesser tuberosity; coracoid process
imaging-zanca-and-serendipity-views|front|clavicle; scapula; sternum; acromioclavicular joint; coracoclavicular ligaments
imaging-ap-view-of-the-elbow|front|humerus; radius; ulna; medial epicondyle; lateral epicondyle
imaging-ct-and-mri-of-the-elbow|front|humerus; radius; ulna; UCL of the elbow; LUCL; annular ligament; biceps; extensor carpi radialis brevis
imaging-ap-and-lateral-views-of-the-forearm|front|radius; ulna; humerus; carpal bones
imaging-pa-view-of-the-wrist|front|radius; ulna; carpal bones; metacarpals
imaging-lateral-view-of-the-wrist|side|radius; ulna; carpal bones
imaging-views-of-the-hand-and-fingers|front|carpal bones; metacarpals; finger phalanges
imaging-ap-view-of-the-pelvis|front|pelvis; sacrum; femur; symphysis; lumbar vertebrae
imaging-inlet-and-outlet-views-of-the-pelvis|front|pelvis; sacrum; symphysis; anterior sacroiliac
imaging-judet-views|side|pelvis; femur
imaging-ap-and-lateral-views-of-the-hip|front|pelvis; femur; greater trochanter; lesser trochanter
imaging-mri-of-the-hip|front|pelvis; femur; hip labrum; gluteus medius; gluteus minimus; iliopsoas; sciatic nerve
imaging-ultrasound-of-the-infant-hip|side|pelvis; femur; hip labrum
imaging-ap-and-lateral-views-of-the-femur|front|femur; pelvis; tibia; patella
imaging-ap-and-lateral-views-of-the-knee|front|femur; tibia; fibula; patella
imaging-notch-and-weight-bearing-knee-views|back|femur; tibia; fibula; ACL; PCL
imaging-long-leg-alignment-film|front|pelvis; femur; patella; tibia; fibula; talus
imaging-ct-of-the-knee|front|femur; tibia; fibula; patella; popliteal artery
imaging-mri-of-the-knee|front|femur; tibia; ACL; PCL; medial meniscus; lateral meniscus; superficial MCL; LCL; popliteus
imaging-stress-views-of-the-ankle|front|tibia; fibula; talus; syndesmosis; deltoid ligament
imaging-ct-of-the-ankle-and-foot|side|tibia; fibula; talus; calcaneus; navicular; cuboid
vessel-internal-iliac-artery-branches-in-the-buttock|back|superior gluteal artery; inferior gluteal artery; internal iliac; piriformis; pelvis; sacrum; femur
`.trim().split('\n').map(l=>{ const [id,view,s]=l.split('|'); return [id,{view,s}]; }));
