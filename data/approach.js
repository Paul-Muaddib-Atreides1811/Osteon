// Surgical approaches: the learning fields laid over the built-in approaches, and approaches added from Campbell.
// Condensed in new words. campbell = printed page, 14th edition. A field nobody has a source for stays empty and the page says so.
// Block: id, or "+region|Name" for a new one, then "field: text". " / " separates the items of a list. deep = number of the first deep layer.
{
const S={
  hip:'Hip approaches: Onyemaechi 2014, doi 10.4103/2141-9248.139278',
  post:'Posterior acetabulum: Staresinic 2024, doi 10.1007/s00402-024-05583-0',
  ant:'Anterior acetabulum: Pohlemann 2020, doi 10.1302/2058-5241.5.190061',
  spn:'Superficial peroneal nerve: Shin 2025, doi 10.1016/j.tcr.2025.101209',
  fib:'Peroneal nerve distances: Hohenberger 2026, doi 10.1016/j.aanat.2025.152757',
  mal:'Posterior malleolus: Hoogendoorn 2017, doi 10.2106/JBJS.ST.17.00016',
  cot:'Costotransversectomy: Scoscina 2023, doi 10.4103/jcvjs.jcvjs_146_22',
  axn:'Axillary nerve distances: Junior 2011, doi 10.1016/S2255-4971(15)30201-9',
  gle:'Glenoid exposure: Nove-Josserand 2019, doi 10.1302/2058-5241.4.180057',
  dp:'Deltopectoral nerve distances: Farias 2025, doi 10.1055/s-0044-1800921',
  lto:'Lesser tuberosity osteotomy: Knudsen 2021, doi 10.2106/JBJS.ST.19.00031',
  rad:'Radial nerve and triceps: Patra 2020, doi 10.5115/acb.20.075',
  pin:'PIN distances: Calfee 2011, doi 10.2106/JBJS.I.01242',
  ctr:'Muscle over the carpal ligament: Clinics in Orthopedic Surgery 2018, doi 10.4055/cios.2018.10.1.89',
  mot:'Motor branch injury: Lundeen 2025, doi 10.1016/j.jhsg.2024.11.009',
  acd:'Anterior cervical complications: Yee 2020, doi 10.21037/jss.2020.01.14',
  lum:'Multifidus: Klinger 2019, doi 10.7759/cureus.6366',
  lis:'Lisfranc incisions: Zhao 2022, doi 10.1016/j.cjtee.2022.07.003',
  cal:'Calcaneus, two approaches: Ma 2021, doi 10.21037/atm-21-1226',
  sin:'Sinus tarsi results: Park 2017, doi 10.4103/ortho.IJOrtho_143_16'};
const LIST=['surface','bounds','protect','compl','layers','danger'];
const blocks=`
deltopectoral
campbell: 105
deep: 4
surface: Coracoid process / Deltopectoral groove / Front edge of the acromioclavicular joint, for the long version / Deltoid insertion
incision: From the coracoid along the deltopectoral groove towards the deltoid insertion. The long version starts over the acromioclavicular joint and follows the outer third of the clavicle first.
bounds: Lateral: deltoid / Medial: pectoralis major, then the conjoint tendon / Deep: subscapularis and the anterior capsule
protect: Cephalic vein: found in the groove and moved aside, or tied if it is damaged / Musculocutaneous nerve: no hard pull on the conjoint tendon. It lay 2.5 to 2.7 cm from the medial glenoid rim in cadavers / Axillary nerve: the lowest fibres of subscapularis shield it. It lies 1 to 2.5 cm from the glenoid / Anterior circumflex vessels: three run along the lower border of subscapularis and may need tying
compl: Rupture of the repaired subscapularis / Neurapraxia of the musculocutaneous nerve / Neurapraxia of the axillary nerve
pearl: Subscapularis has to be opened to reach the joint and repaired at the end. A lesser tuberosity osteotomy is the version that heals bone to bone. An osteotomy of the coracoid tip opens the front of the glenoid further.
src: gle, dp, lto

lateral-deltoid-split
campbell: 106, 107
deep: 4
surface: Front corner of the acromion / Lateral edge of the acromion / Greater tuberosity
incision: From the anterolateral tip of the acromion, about 5 cm straight down over the deltoid.
bounds: Front: anterior third of deltoid / Behind: middle third of deltoid / Lower limit: axillary nerve / Deep: subdeltoid bursa, then the cuff and greater tuberosity
protect: Axillary nerve: the split ends before it. Campbell stops at 3.8 cm from the deltoid origin / Axillary nerve: long, hard retraction also stretches it
compl: Paralysis of the anterior deltoid if the split runs into the axillary nerve
vary: In cadavers the axillary nerve crossed 5.5 to 7 cm below the acromion, with a difference between the two sides.
pearl: The raphe between the anterior and middle thirds of deltoid is 4 to 5 cm long and bleeds little.
src: axn

posterior-shoulder
campbell: 111
deep: 3
surface: Tip of the acromion / Spine of the scapula
incision: From just lateral to the tip of the acromion, along its border and the scapular spine to the base of the spine. A simpler version runs 10 cm straight down from the back of the acromion.
bounds: Above: infraspinatus / Below: teres minor / Deep: posterior capsule
protect: Axillary nerve and posterior circumflex vessels: stay above the lower border of teres minor, and do not pull deltoid below it / Suprascapular nerve: do not enter infraspinatus
pearl: With the arm abducted to 90 degrees the posterior deltoid rises to the level of the joint, so much of it can stay attached. Carried medially, the same interval shows the lower half of the scapula.

anterolateral-humerus
campbell: 114, 116
deep: 3
surface: Front border of deltoid / Deltoid insertion / Lateral border of biceps
incision: Along the front border of deltoid from halfway between its origin and insertion, then along the lateral border of biceps to about 7.5 cm above the elbow.
bounds: Proximal: deltoid laterally, biceps medially / Distal: the two halves of brachialis
protect: Radial nerve: the lateral half of brachialis stays between it and the retractor / Lateral cutaneous nerve of the forearm: looked for when biceps is moved medially / Anterior circumflex humeral vessels: may need tying proximally
compl: Painful scar or numbness from cut branches of the lower lateral cutaneous nerve of the arm: 62% of 30 patients in one series with the original incision
pearl: Brachialis has two nerve supplies, so it can be split without paralysing it. Bending the elbow to 90 degrees slackens it. Also a route for biopsy and tumour work.

posterior-humerus
campbell: 114, 118
deep: 3
surface: Back of the acromion / Olecranon
incision: Midline of the back of the arm, towards the olecranon.
bounds: Proximal: long head of triceps medially, lateral head laterally / Deep: medial head, then the shaft
protect: Radial nerve: found before any deep dissection. In cadavers it lay about 3.6 cm above the point where the triceps aponeurosis begins, and never less than 3 cm / Profunda brachii artery: runs with the radial nerve / Ulnar nerve: medial side, distally
vary: Another cadaver study put the radial nerve about 2.3 cm above the top of the triceps tendon in the midline: use the landmark to find the nerve, not to skip looking for it.
pearl: The distance to the nerve did not follow the length of the arm, so the triceps is a better guide than a measurement from the acromion.
src: rad

kocher
campbell: 130
deep: 3
surface: Lateral epicondyle / Olecranon / Posterior border of the ulna
incision: Oblique, from the back of the lateral condyle to the posterior border of the ulna, 3 to 5 cm distal to the tip of the olecranon.
bounds: Behind: anconeus / In front: extensor carpi ulnaris / Distal limit: annular ligament
protect: PIN: keep the forearm fully pronated and stay above the annular ligament / Lateral ulnar collateral ligament: open the capsule in front of it
vary: The PIN crossed the radius at a mean of 5.6 cm from the joint in pronation and 3.2 cm in supination. After a displaced proximal shaft fracture, pronation moved it by only 0.2 cm.
pearl: The plane is easier to find at the distal end, because the two muscles blend at their origin. It also spares the nerve to anconeus.
src: pin

posterior-elbow-with-olecranon-osteotomy
campbell: 123
deep: 3
surface: Olecranon / Medial epicondyle
incision: From 5 cm distal to the tip of the olecranon to 10 to 12 cm above it, just medial to the midline.
bounds: Medial: ulnar nerve / Upper limit: radial nerve / Deep: the joint surface of the distal humerus
protect: Ulnar nerve: freed from its bed and held in a soft sling before the bone is cut / Radial nerve: do not lift triceps far up the shaft
compl: Nonunion of the osteotomy / Prominent plate or screw that has to come out later
pearl: It shows more of the joint surface than a triceps-reflecting approach. The drill hole is made and tapped before the cut, about 2 cm from the tip. A chevron cut gives more bone contact and controls rotation.

posterior-elbow-triceps-reflecting-bryan-morrey
campbell: 123, 124
deep: 3
surface: Olecranon / Medial border of triceps
incision: Straight, in the posterior midline, from 9 cm above the tip of the olecranon to 7 cm below it.
bounds: Medial: ulnar nerve and the medial intermuscular septum / Lateral: the reflected triceps with anconeus / Deep: posterior capsule
protect: Ulnar nerve: freed from the medial border of triceps down to its first motor branch / Triceps: lifted in one piece with the fascia and periosteum. The weakest point is where the medial tendon joins them
compl: Failure of the triceps repair
pearl: No bone is cut, so nonunion is not a worry, but the view is not as good as with an osteotomy. Extending the elbow to 20 to 30 degrees slackens the tendon while it is lifted.

volar-henry
campbell: 132, 133
deep: 5
surface: Biceps tendon / Medial border of brachioradialis / Radial styloid
incision: From just lateral to the biceps tendon, along the medial border of brachioradialis, as far as the radial styloid. Usually only a part of it is needed.
bounds: Lateral: brachioradialis / Medial: pronator teres proximally, flexor carpi radialis distally / Deep, from top to bottom: supinator, pronator teres, flexor pollicis longus, pronator quadratus
protect: PIN: supinate, then strip supinator from the radius and move it laterally with the nerve inside / Superficial radial nerve: found beneath brachioradialis and kept with it / Radial recurrent vessels: isolated and tied early. If the cut ends slip back, the haematoma can cause a Volkmann contracture / Radial artery: moved medially
compl: Haematoma from the radial recurrent vessels, with ischaemic contracture of the flexors
pearl: The volar surface of the distal radius is broad and flat, a better bed for a plate than the curved dorsal side. Also used for osteotomy and biopsy.

dorsal-thompson
campbell: 131
deep: 3
surface: Lateral epicondyle / Middle of the back of the wrist / Lister tubercle
incision: On the line from the middle of the back of the wrist to 1.5 cm in front of the lateral epicondyle.
bounds: Radial side: extensor carpi radialis brevis / Ulnar side: extensor digitorum communis / Distal: abductor pollicis longus crosses the field / Deep: supinator proximally
protect: PIN: either followed through supinator, or lifted off the radius inside the muscle, which is safer when there is enough room
vary: The PIN crossed the radius at a mean of 4.2 cm from the joint in neutral, 5.6 cm in pronation and 3.2 cm in supination, and anywhere from 1.7 to 7.4 cm.
pearl: The proximal third is the hard part: the PIN crosses it inside supinator.
src: pin

open-carpal-tunnel-release
campbell: 3862, 3863
deep: 3
surface: Thenar crease / Axis of the ring finger / Kaplan cardinal line / Distal wrist crease
incision: Lengthwise in the palm, on the radial border of the ring finger axis and ulnar to the thenar crease.
bounds: Radial: thenar muscles and the recurrent motor branch / Ulnar: ulnar nerve and artery / Distal: superficial palmar arch / Deep: median nerve and flexor tendons
protect: Recurrent motor branch: divide the ligament on its ulnar side, in full view / Superficial palmar arch: lies only 5 to 8 mm beyond the distal edge of the ligament / Palmar cutaneous branch: keep the incision lengthwise and ulnar to the thenar crease
compl: Painful neuroma of the palmar cutaneous branch / Injury to the recurrent motor branch, with a wasted thenar eminence and weak opposition / Fibres of the ligament left uncut distally
vary: The motor branch may pierce the ligament. Muscle lay across the distal ligament in 25 of 192 hands (13%), often with a branch leaving on an unusual side.
src: ctr, mot

dorsal-wrist
campbell: 137
deep: 3
surface: Lister tubercle / Head of the ulna
incision: Curved lengthwise incision of about 10 cm, centred over Lister tubercle.
bounds: Radial side: extensor pollicis longus and the radial wrist extensors / Ulnar side: extensor digitorum communis / Deep: dorsal capsule
protect: Extensor pollicis longus: at risk when the retinaculum is opened over the tubercle / Superficial radial nerve: kept in the skin flap / Terminal PIN: a sensory branch to the capsule in the fourth compartment
pearl: For the ulnar half, open the retinaculum between extensor digiti minimi and the common extensors. Also used for proximal row carpectomy.

volar-finger-bruner
campbell: 3406, 3468
deep: 3
surface: Flexion creases of the finger / Midlateral lines
incision: Zigzag, with the corners at the ends of the flexion creases.
bounds: Each side: digital nerve and artery / Deep: flexor sheath
protect: Digital nerve and artery: one bundle lies on each side of the sheath. Neither has to be freed / Skin flaps: wide and thick enough to live
compl: Death of the flap tips / Scar contracture, if a straight cut crosses a crease at a right angle
pearl: Fingers are cut so that no scar crosses a flexion crease at a right angle.

direct-anterior-smith-petersen
site: hip
campbell: 69, 70
deep: 5
surface: Iliac crest / Anterior superior iliac spine
incision: Full version: from the middle of the iliac crest to the ASIS, then 10 to 12 cm distally and slightly laterally. Shorter versions use only the lower part.
bounds: Medial: sartorius, then rectus femoris / Lateral: tensor fasciae latae, then gluteus medius / Deep: anterior capsule
protect: Lateral femoral cutaneous nerve: crosses sartorius about 2.5 cm below the ASIS. Find it, then move it medially / Ascending branch of the lateral femoral circumflex artery: tied, about 5 cm distal to the hip joint / Femoral nerve: no hard medial retraction
compl: Numb outer thigh from the lateral femoral cutaneous nerve / Femoral nerve injury from a medial retractor
pearl: The interval is easiest to find 5 to 8 cm below the ASIS. Good reach to the front of the hip and the ilium, poor reach to the posterior column.
src: hip

anterolateral-watson-jones
site: hip
campbell: 73
deep: 4
surface: Anterior superior iliac spine / Greater trochanter / Femoral shaft
incision: From 2.5 cm below and lateral to the ASIS, curving over the greater trochanter and down the outer side of the femur.
bounds: Front: tensor fasciae latae / Behind: gluteus medius / Deep: capsule on the front of the femoral neck
protect: Superior gluteal nerve: its lower branch crosses the top of the interval on the way to tensor fasciae latae / Femoral nerve and vessels: under the anterior retractor
compl: Weak abductors, because the front fibres often have to be released
pearl: Find the interval midway between the ASIS and the trochanter, before tensor fasciae latae blends with its fascia. Gluteus medius has the coarser fibres. The view of the acetabulum is limited.
src: hip

direct-lateral-hardinge
site: hip
campbell: 75, 77
deep: 3
surface: Greater trochanter / Femoral shaft
incision: Lazy J centred over the greater trochanter, with the upper end pointing backwards.
bounds: Front: the anterior part of gluteus medius with vastus lateralis / Behind: the part of gluteus medius left on the trochanter / Deep: gluteus minimus and the capsule / Upper limit: superior gluteal nerve and artery
protect: Superior gluteal nerve and artery: split gluteus medius no further than 4 to 5 cm from the tip of the trochanter. Others found the nerve as close as 3 cm / Femoral nerve: under the anterior retractor
compl: Weak abductors and a limp, if the repair fails or the nerve is hurt
pearl: The trochanter is not cut. Netter rates the risk of dislocation lower than from behind, and does not advise it for revisions.
src: hip

posterior-moore
site: hip
campbell: 82
deep: 3
surface: Posterior superior iliac spine / Greater trochanter / Femoral shaft
incision: From about 10 cm distal to the PSIS to the back of the greater trochanter, then 10 to 13 cm along the femur.
bounds: Above: gluteus medius / Below: quadratus femoris / Medial: sciatic nerve under the reflected rotators / Deep: posterior capsule
protect: Sciatic nerve: the divided rotators are folded back over it / Inferior gluteal nerve and artery: split gluteus maximus no more than 7 cm from the trochanter / Medial femoral circumflex artery: leave quadratus femoris alone when the head is kept
compl: Sciatic nerve injury, 0.7 to 1% in one review / Dislocation, more often than with the other approaches
vary: The sciatic nerve can pass through or above piriformis instead of below it.
pearl: Repair of the capsule and the short rotators is part of the approach.
src: hip

kocher-langenbeck
site: pelvis
campbell: 91, 92
deep: 3
surface: Posterior superior iliac spine / Greater trochanter / Femoral shaft
incision: From within 6 cm of the PSIS to the greater trochanter, then about 10 cm down the outer thigh.
bounds: Above: superior gluteal nerve and vessels at the greater sciatic notch / Below: quadratus femoris / Deep: posterior wall and posterior column
protect: Sciatic nerve: found on the back of quadratus femoris. Keep the knee bent at least 45 degrees / Inferior gluteal nerve: split gluteus maximus no more than 7 cm / Medial femoral circumflex artery: its ascending branch lies under quadratus femoris and obturator externus, so both stay in place / Superior gluteal nerve and vessels: identified where they leave the greater notch
compl: Heterotopic ossification, the most common / Sciatic nerve injury, 8 to 10% in the series reviewed / Infection, 2 to 5% / Osteonecrosis of the femoral head, about 5%
vary: The sciatic nerve can pass through or above piriformis instead of below it.
pearl: Gibson goes in front of gluteus maximus and leaves it whole. A trochanteric osteotomy with a safe dislocation shows the whole acetabulum.
src: post

ilioinguinal
site: pelvis
campbell: 87, 88, 90
deep: 4
surface: Iliac crest / Anterior superior iliac spine / Pubic symphysis
incision: From 3 cm above the pubic symphysis across the lower abdomen to the ASIS, then along the front two thirds of the iliac crest.
bounds: Lateral window, lateral to iliopsoas: iliac fossa, sacroiliac joint and pelvic brim / Middle window, between iliopsoas and the external iliac vessels: pelvic brim, anterior wall and quadrilateral surface / Medial window, medial to the vessels: superior pubic ramus and symphysis
protect: Femoral nerve and lateral femoral cutaneous nerve: kept with iliopsoas in one sling / External iliac vessels and lymphatics: moved together, never stripped apart / Corona mortis: looked for behind the superior ramus, then tied and divided / Bladder: emptied with a catheter
vary: Corona mortis, a link between the obturator and the external iliac or inferior epigastric vessels, is present in some people only.
pearl: The iliopectineal fascia divides the muscle and nerve side from the vessel side. It has to be cut to reach the true pelvis. The joint surface itself is not seen, so reduction is judged from the outside.
src: ant

medial-hip-ludloff
site: hip
campbell: 83, 84
deep: 3
surface: Pubic tubercle / Adductor longus
incision: Lengthwise on the inner thigh, from about 2.5 cm below the pubic tubercle, over the gap between adductor longus and gracilis.
bounds: Front: adductor longus, then adductor brevis / Behind: gracilis, then adductor magnus / Deep: lesser trochanter, psoas tendon and capsule
protect: Obturator nerve: the anterior division lies on adductor brevis, the posterior on adductor magnus / Medial femoral circumflex artery: crosses near the psoas tendon
compl: Osteonecrosis of the femoral head if the medial femoral circumflex artery is hurt
vary: Authors differ on the plane. The one given here is Ferguson's. Ludloff worked further forward, and his exact interval is still argued over.
pearl: With the hip flexed, abducted and turned out, the lesser trochanter is about half as far from the skin. Good reach to psoas and the transverse acetabular ligament, poor reach to the acetabulum.
src: hip

lateral-femur
campbell: 63, 64
deep: 3
surface: Greater trochanter / Lateral femoral condyle
incision: On the line from the greater trochanter to the lateral femoral condyle, as long as needed.
bounds: Front: vastus lateralis / Behind: lateral intermuscular septum / Deep: the shaft
protect: Perforating vessels: found and tied close to the septum / Lateral femoral circumflex artery: a branch crosses the proximal quarter and can be tied / Superior lateral genicular artery: crosses the distal quarter and can be tied
pearl: Campbell prefers to go behind vastus lateralis along the septum rather than split the muscle.

medial-parapatellar
campbell: 47
deep: 3
surface: Quadriceps tendon / Patella / Tibial tubercle
incision: Midline over the patella, or along the medial border of the quadriceps tendon from 7 to 10 cm above the patella to the tibial tubercle.
bounds: Medial: vastus medialis and the medial soft tissue sleeve / Lateral: the patella with its tendon
protect: Infrapatellar branch of the saphenous nerve: its course varies, so no incision on this side avoids it for certain / Patellar tendon: watch its insertion while the patella is moved aside
compl: Numb patch or a painful neuroma of the infrapatellar branch
pearl: Netter calls it the most used approach, with the best view of the knee.

anterolateral-proximal-tibia
site: tibia
campbell: 39, 41
deep: 3
surface: Gerdy tubercle / Tibial tubercle / Patella / Fibular head
incision: From 2 to 3 cm above the joint line, across Gerdy tubercle, to about 3 cm below the tibial tubercle.
bounds: Above: lateral meniscus, lifted / Behind: iliotibial band / Below: tibialis anterior, reflected from the tibia
protect: Common peroneal nerve: divided 3.3 cm below the tip of the fibular head on average / Lateral meniscus: cut only the ligament that ties it to the tibia, leave the anterior horn, and hold it with three or four sutures
vary: The common peroneal nerve divided anywhere from 1.6 cm above to 8.2 cm below the tip of the fibular head.
pearl: The sutures that lift the meniscus are used again to repair it. Most plateau fractures involve the lateral side.
src: fib

posterolateral-tibia-harmon
campbell: 39, 40
deep: 3
surface: Lateral border of gastrocnemius / Fibula
incision: Along the lateral border of gastrocnemius, as long as needed.
bounds: Behind: gastrocnemius, soleus and flexor hallucis longus / In front: the peroneals / Deep: interosseous membrane, then the back of the tibia
protect: Posterior tibial artery and tibial nerve: tibialis posterior and flexor hallucis longus lie between them and the dissection / Short saphenous vein and sural nerve: in the superficial layer
pearl: Useful for the middle two thirds of the tibia when the skin in front is poor. The proximal quarter cannot be reached, because popliteus and the vessels lie there.

lateral-fibula
site: ankle
campbell: 2818
deep: 3
surface: Lateral malleolus / Fibular shaft
incision: Lengthwise over the lateral side of the distal fibula, or just behind it.
bounds: Front: peroneus tertius / Behind: peroneus brevis / Deep: the fibula, with its periosteum left on
protect: Superficial peroneal nerve: looked for in the upper part of the wound / Sural nerve: behind the fibula
compl: Painful neuroma after the superficial peroneal nerve is cut
vary: The superficial peroneal nerve comes through the fascia anywhere from 3 to 24 cm above the tip of the malleolus. In 10 to 15% of legs a branch crosses the fibula 5 to 7 cm above the tip.
pearl: A cut slightly further back keeps the scar off the plate, but makes the syndesmosis harder to see.
src: spn, fib

posterolateral-ankle
site: ankle
campbell: 35, 36
deep: 4
surface: Achilles tendon / Posterior edge of the fibula / Lateral malleolus
incision: Lengthwise, between the lateral border of the Achilles tendon and the posteromedial border of the fibula.
bounds: Lateral: the peroneals / Medial: flexor hallucis longus / Deep: posterior malleolus with the posterior inferior tibiofibular ligament
protect: Tibial nerve and posterior tibial vessels: stay lateral to flexor hallucis longus, which covers them / Sural nerve: dissected out in the superficial layer / Peroneal artery: lift flexor hallucis longus bluntly from the interosseous membrane
pearl: One incision reaches both bones: the fibula lateral to the peroneals, the tibia medial to them.
src: mal

anterolateral-ankle
site: ankle
campbell: 33
deep: 4
surface: Fibula / Ankle joint line / Base of the fourth metatarsal
incision: From 5 cm above the ankle, medial to the fibula, over the joint and the talus to the base of the fourth metatarsal.
bounds: Medial: the long extensors, dorsalis pedis artery and deep peroneal nerve / Lateral: the peroneals / Deep: ankle capsule, then the talonavicular and calcaneocuboid joints
protect: Superficial peroneal nerve: its intermediate dorsal cutaneous branch crosses the wound / Deep peroneal nerve and dorsalis pedis artery: moved medially with the extensor tendons
pearl: The anterolateral malleolar and lateral tarsal arteries are usually divided. Keeping the fat pad of the sinus tarsi helps the wound heal.

anterior-cervical-smith-robinson
site: cervical
campbell: 1653, 1654
deep: 4
surface: Hyoid at C3 / Thyroid cartilage at C4 to C5 / Cricoid at C6 / Medial border of sternocleidomastoid
incision: Transverse over the medial border of sternocleidomastoid for one or two levels, lengthwise for three or more. Three to four fingerbreadths above the clavicle shows C3 to C5, two to three shows C5 to C7.
bounds: Lateral: sternocleidomastoid and the carotid sheath / Medial: trachea, oesophagus and thyroid / Deep: longus colli on both sides
protect: Recurrent laryngeal nerve: runs a steadier and more protected course on the left, so many approach from there / Sympathetic chain: retractors sit under longus colli, not on it / Vertebral artery: stop at the uncovertebral joints / Thyroid vessels: limit the wound above and below
compl: Dysphagia, 5.3% in one review of the literature / C5 palsy, 3% / Recurrent laryngeal nerve palsy, 1.3% / Haematoma, 1%, which can close the airway / Vertebral artery injury, 0.4% / Oesophageal perforation, 0.2%
pearl: Rates of dysphagia run from 2 to 88% between studies, depending on when and how it is asked about.
src: acd

posterior-cervical-midline
site: cervical
campbell: 1674, 1675
deep: 3
surface: Spinous process of C2 / Spinous process of C7
incision: Midline, over the levels to be exposed.
bounds: Each side: trapezius, splenius and semispinalis, lifted out to the lateral edge of the facet joints / Deep: laminae and ligamentum flavum
protect: Vertebral artery: below C2 the lateral edge of the facets is the limit. At C1 stay within 1.5 cm of the midline / Dura: exposed above and below the thin ring of C1
pearl: The midline raphe bleeds little but wanders, so follow it instead of a straight line. In children, expose no level that is not needed, or it may fuse.

posterior-lumbar-midline
site: lumbar
campbell: 1677, 1678
deep: 3
surface: Lumbar spinous processes
incision: Midline, over the spinous processes of the levels involved.
bounds: Each side: multifidus, stripped to the facets / Deep: laminae and ligamentum flavum
protect: Exiting nerve roots: lie just in front of the transverse processes, so do not go past them / Lumbar segmental vessels: cross above the base of the transverse processes / Facet capsules: left whole at levels that are not fused
compl: Wasting of multifidus and lasting back pain after it is stripped
pearl: Stripping from distal to proximal follows the muscle fibres and bleeds less. A free abdomen empties the epidural veins.
src: lum

+spine|Posterior thoracic midline
site: thoracic
campbell: 1675
use: Back of the thoracic vertebrae, T1 to T12
position: Prone on a padded frame
plane: None in the midline: paraspinals on both sides are supplied segmentally by dorsal rami
layers: Long midline incision over the levels to be exposed / Divide the superficial and thoracolumbar fascia down to the tips of the spinous processes / Lift erector spinae off the bone, from distal to proximal, out to the tips of the transverse processes / Pack each level as soon as it is clear / Confirm the level on X-ray
danger: Muscle vessels, if stripping runs against the direction of the fibres / Thoracic nerve roots, in front of the transverse processes
deep: 3
surface: Thoracic spinous processes
incision: Long midline incision over the levels to be exposed.
bounds: Each side: tips of the transverse processes / Deep: laminae and facets
protect: Muscle vessels: strip from distal to proximal, along the fibres, and pack each level / Thoracic nerve roots: stay behind the transverse processes
pearl: The vertebral bodies are out of reach. A costotransversectomy or a transthoracic approach gets to them.
extend: Up or down in the midline, or sideways as a costotransversectomy.

+spine|Thoracic costotransversectomy
site: thoracic
campbell: 1675, 1676
use: Biopsy and local debridement; thoracic disc herniation
position: Prone on a padded frame
plane: None: trapezius and latissimus dorsi are divided lengthwise, and the paraspinals are moved medially
layers: Lengthwise incision about 6 cm lateral to the spinous processes, centred on the level / Divide trapezius, latissimus dorsi and the thoracolumbar fascia lengthwise / Release erector spinae from the ribs and transverse processes and move it medially / Bare the transverse process and rib, and remove 5 to 7.5 cm of the rib / Stay outside the pleura and find the intercostal nerve and vessels / Follow the pedicle forwards to the vertebral body / Lift the pleura and sympathetic trunk off the side of the body
danger: Parietal pleura / Intercostal nerves and vessels / Sympathetic trunk / Thoracic nerve roots and spinal cord
deep: 3
surface: Thoracic spinous processes / Angle of the rib / Groove between the paraspinal muscles and the ribs
incision: Straight, about 6 cm lateral to the spinous processes, or curved with its peak away from the midline. A midline incision is also used.
bounds: Medial: the paraspinal muscles / Lateral: the cut rib / Front: parietal pleura / Deep: pedicle and side of the vertebral body
protect: Pleura: stay on the bone, beneath the periosteum. At the end, fill the wound with saline and inflate the lungs to look for bubbles / Intercostal nerve: followed inwards, it leads to the foramen and the pedicle
compl: Air in the pleural space, looked for on a chest X-ray
pearl: The path along the pedicle is nearly free of large vessels and nerves. It gives less room than going through the chest.
extend: Take away the transverse process, pedicle and facet for more room.
src: cot

+spine|Transthoracic anterior thoracic
site: thoracic
campbell: 1661
use: Vertebral bodies of T2 to T12: corpectomy, strut graft, debridement
position: Lateral, right side down for a left thoracotomy
plane: None: the chest is entered through the bed of a rib
layers: Incision over the rib of the level, or the one just above / Bare the rib and free it from the transverse process and vertebral body / Keep the intercostal nerve along the lower edge of the rib / Open the parietal pleura and lift it off the spine, one vertebra above and one below / Tie the segmental vessels at the middle of each vertebral body / Lift the periosteum to show the bodies and discs of the thoracic spine / Remove the pedicle to see the dura
danger: Lung and pleura / Intercostal nerves and vessels / Segmental vessels at the middle of each body / Subclavian and carotid arteries, high on the left / Spinal cord
deep: 4
surface: The rib of the level involved
incision: Along the rib of the level involved, or the upper one when several levels are exposed.
bounds: Behind: transverse processes and rib heads / Front: lung, heart and great vessels
protect: Intercostal nerve: kept, because it leads to the foramen of its level / Segmental vessels: tied at the middle of the body, away from the discs
pearl: The middle of the thoracic spine is seen best. Dissection is easier from above downwards. The risk is higher than from behind.

+spine|Anterior retroperitoneal lumbar
site: lumbar
campbell: 1664, 1666
use: Vertebral bodies of L1 to L5: resection, debridement, grafting
position: Lateral, usually right side down, table flexed and hips slightly bent
plane: None: the abdominal wall muscles are divided. The deep space lies behind the kidney, in front of quadratus lumborum and iliopsoas
layers: Oblique incision over the twelfth rib for L1 and L2, or below the costal margin for L3 to L5 / Divide external oblique and the two muscles beneath it in line with the skin / Push the peritoneum forwards with blunt dissection / Find psoas, and let the ureter fall forwards with the fat / Hold the great vessels in front of the spine under a retractor / Lift psoas off the lumbar vertebrae and move it back to the transverse process / Tie the segmental vessels over the vertebra
danger: Peritoneum / Ureter / Aorta and inferior vena cava / Genitofemoral nerve on the front of psoas / Sympathetic chain between psoas and the vertebral bodies / Lumbar segmental vessels
deep: 4
surface: Twelfth rib / Costal margin / Iliac crest
incision: Oblique, from the lateral border of quadratus lumborum to the lateral border of rectus abdominis.
bounds: Behind: quadratus lumborum and psoas / Front: kidney, ureter, peritoneum and great vessels
protect: Vena cava: approached from the left, because it is harder to repair than the aorta / Peritoneum: a hole is repaired at once / Segmental vessels: they cross the middle of each body. The discs on each side bleed little
pearl: Bending the hips slackens psoas.

+hip|Modified Stoppa
site: pelvis
campbell: 85, 87
use: Anterior column and quadrilateral surface of the acetabulum
position: Supine
plane: None: between the two halves of rectus abdominis, through the linea alba
layers: Transverse incision above the pubic symphysis, or a midline one / Split the linea alba and move both halves of rectus abdominis apart / Stay in front of the peritoneum, with a wet sponge over the bladder / Lift the periosteum from the superior pubic ramus and follow the pelvic brim laterally / Find the corona mortis and tie it / Free the iliopectineal fascia so that the femoral vessels and nerve can be lifted / Lift obturator internus to show the quadrilateral surface
danger: Corona mortis / Obturator nerve and vessels, crossing the quadrilateral surface / External iliac vein, close to the retractors / Bladder / Peritoneum
deep: 4
surface: Pubic symphysis / Umbilicus
incision: Pfannenstiel, or midline from just below the symphysis to 2 to 3 cm below the umbilicus.
bounds: Lateral and above: external iliac vessels / Below: obturator nerve and vessels / Medial: bladder
protect: Obturator nerve and vessels: held away with a flat retractor / Bladder: covered with a wet sponge behind the pubis
vary: Corona mortis, a link between the obturator and the external iliac or inferior epigastric vessels, is present in some people only.
pearl: It avoids the middle window of the ilioinguinal approach, and with it the femoral vessels, nerve and lymphatics.
extend: Add the lateral window of the ilioinguinal approach.

+knee|Direct posterior knee
site: knee
campbell: 58, 60
use: Posterior capsule, back of the menisci and condyles, origin of the posterior cruciate ligament
position: Prone (Campbell prints supine, which reads as a misprint)
plane: None: through the popliteal fossa, between the two heads of gastrocnemius
layers: Curved incision of 10 to 15 cm, along semitendinosus, across the back of the joint, then down over the lateral head of gastrocnemius / Open the popliteal fascia / Find the sural nerve between the heads of gastrocnemius and follow it up to the tibial nerve / Follow the tibial nerve to where it meets the common peroneal nerve, along biceps femoris / Find the popliteal artery and vein, in front of and medial to the tibial nerve / Detach the medial head of gastrocnemius and turn it laterally to cover the vessels and nerves / Open the posterior capsule
danger: Popliteal artery and vein / Tibial nerve / Common peroneal nerve / Sural nerve / Genicular vessels
deep: 4
surface: Tendon of semitendinosus / Flexion crease of the knee / Lateral head of gastrocnemius
incision: Curved, 10 to 15 cm: down semitendinosus, 5 cm across the joint, then down over the lateral head of gastrocnemius.
bounds: Above, medial: semimembranosus and semitendinosus / Above, lateral: biceps femoris / Below: the two heads of gastrocnemius
protect: Popliteal vessels and tibial nerve: the turned medial head of gastrocnemius is the retractor / Common peroneal nerve: followed along the medial border of biceps femoris
pearl: The sural nerve is the clue: it leads to the tibial nerve, and from there everything else can be found. The groove between semimembranosus and the medial head is the safer way in.

+knee|Posteromedial proximal tibia
site: tibia
campbell: 41
use: Shear fractures of the medial tibial plateau
position: Supine, hip turned out and knee slightly bent
plane: None: between the pes anserinus tendons and the medial head of gastrocnemius
layers: Lengthwise incision along the posteromedial border of the tibia, from 3 cm above the joint line / Free the pes anserinus tendons and move them out of the way / Move the medial head of gastrocnemius and soleus backwards / See semimembranosus and the medial collateral ligament / Lift popliteus off the back of the tibia beneath the periosteum
danger: Saphenous nerve and great saphenous vein, in front of the incision / Popliteal artery and vein, behind popliteus
deep: 3
surface: Medial joint line / Posteromedial border of the tibia
incision: Along the posteromedial border of the tibia, from 3 cm above the joint line, as long as needed.
bounds: Front: pes anserinus and the medial collateral ligament / Behind: medial head of gastrocnemius and soleus / Deep: popliteus on the back of the tibia
protect: Saphenous nerve and great saphenous vein: kept in front of the incision
pearl: The pes tendons can go forwards and up, or backwards and down. A medial approach further forward takes them off the bone instead.

+foot|Anterior ankle
site: ankle
campbell: 33
use: Ankle fusion, and work that needs both malleoli in view
position: Supine
plane: None: extensor hallucis longus and extensor digitorum longus are both deep peroneal
layers: Incision on the front of the leg, from 7.5 to 10 cm above the ankle to 5 cm below it / Divide the deep fascia in line with the skin / Tie the anterolateral malleolar and lateral tarsal arteries / Between extensor hallucis longus and extensor digitorum longus, moving the nerve and vessels medially / Open the periosteum, capsule and synovium in the same line
danger: Deep peroneal nerve / Anterior tibial artery, becoming dorsalis pedis
deep: 4
surface: Front of the ankle joint / Both malleoli
incision: Lengthwise over the front of the ankle, from 7.5 to 10 cm above the joint to 5 cm below it.
bounds: Medial: extensor hallucis longus with the nerve and vessels / Lateral: extensor digitorum longus / Deep: anterior capsule
protect: Deep peroneal nerve and anterior tibial artery: exposed on purpose, then moved medially as one bundle
vary: Some go between tibialis anterior and extensor hallucis longus instead. The nerve and vessels then move laterally.
pearl: It shows the space between the medial malleolus and the talus, which is hard to reach from the anterolateral side.

+foot|Extensile lateral calcaneus
site: foot
campbell: 29, 31
use: Intra-articular calcaneus fractures
position: Prone, or supine with the hip turned in
plane: None: one full-thickness flap is lifted from the bone
layers: L-shaped incision, down beside the Achilles tendon and forwards just above the heel pad / Cut straight to bone at the corner, without separating the layers / Lift the peroneal tendons and sural nerve inside one full-thickness flap / Hold the flap up with K-wires in the talus / Open the subtalar joint over the calcaneus
danger: Skin flap, thin and easily killed / Sural nerve / Peroneus longus and peroneus brevis tendons
deep: 3
surface: Lateral border of the Achilles tendon / Edge of the smooth skin above the heel pad / Base of the fifth metatarsal
incision: From a few centimetres above the heel, just lateral to the Achilles tendon, down to the smooth skin above the heel pad, then curving forwards below the base of the fifth metatarsal.
bounds: Above: subtalar joint / Front: calcaneocuboid joint / In the flap: peroneal tendons and sural nerve
protect: Sural nerve and peroneal tendons: both stay inside the flap / Skin: held by wires, not by pulling on the edge
compl: Death of the wound edge / Superficial or deep infection / Sural nerve injury / Peroneal tendon injury / Subtalar arthritis
pearl: Skin condition decides the timing: swelling and bruising lead to infection. Smoking and an inexperienced surgeon raise the risk too.
src: cal

+foot|Sinus tarsi
site: foot
campbell: 31
use: Intra-articular calcaneus fractures, through a small wound
position: Lateral
plane: None: the peroneal tendons are moved down
layers: Oblique incision from just under the tip of the lateral malleolus towards the base of the fourth metatarsal / Deepen it while keeping the sural nerve safe / Move the peroneus longus and peroneus brevis tendons down / Open the subtalar joint / Divide the calcaneofibular ligament if more room is needed
danger: Sural nerve, below the incision / Peroneus longus and peroneus brevis tendons
deep: 3
surface: Tip of the lateral malleolus / Base of the fourth metatarsal / Sinus tarsi
incision: Oblique, from just under the tip of the lateral malleolus towards the base of the fourth metatarsal.
bounds: Below: peroneal tendons and sural nerve / Deep: posterior facet of the subtalar joint
protect: Sural nerve: runs below the incision, so keep the lower flap intact
compl: Passing sural nerve symptoms, 2 of 20 feet in one series / Pain from prominent screw heads
pearl: Campbell now prefers it to the extensile approach, because fewer wounds break down.
extend: Forwards towards the fourth metatarsal.
src: cal, sin

+foot|Dorsal midfoot
site: foot
campbell: 4467
use: Lisfranc injuries of the tarsometatarsal joints
position: Supine
plane: None: beside extensor hallucis longus, with the nerve and vessels moved aside
layers: Lengthwise incision lateral to extensor hallucis longus, over the gap between the first and second metatarsals / Keep the dorsal cutaneous branch of the superficial peroneal nerve at the distal end / Free the dorsalis pedis artery and deep peroneal nerve, and hold them in a loop / Move them medially or laterally to see each tarsometatarsal joint / Clear the space between the second metatarsal and the medial cuneiform / Add a second, more lateral incision for the fourth and fifth joints
danger: Dorsalis pedis artery / Deep peroneal nerve / Superficial peroneal nerve, its medial dorsal branch
deep: 3
surface: Extensor hallucis longus / First and second metatarsal bases
incision: Over the gap between the first and second metatarsal bases, slightly more lateral if the third joint is needed too.
bounds: Medial: extensor hallucis longus / In the middle: dorsalis pedis artery and deep peroneal nerve / Deep: first to third tarsometatarsal joints
protect: Dorsalis pedis artery and deep peroneal nerve: looped, so they can go to either side
compl: Death of the skin between two incisions / Slow healing / Infection
vary: Three-incision version: one long cut along the second ray and two short ones, to avoid a narrow strip of skin.
pearl: The key gap is between the second metatarsal base and the medial cuneiform, where the Lisfranc ligament runs.
src: lis

+hand|Volar wrist
site: wrist
netter: 180
campbell: 137
use: Dislocated lunate, distal radius and scaphoid fixation, tendon repair
position: Supine, hand table
plane: None over the wrist. Higher up, brachioradialis (radial) and FCR (median)
layers: Transverse incision in the distal wrist crease, or a curved lengthwise one / Open the superficial and deep fascia and find palmaris longus / Find the median nerve, deep to palmaris longus and slightly to its radial side / Move flexor pollicis longus and palmaris longus to the radial side / Move flexor digitorum superficialis and profundus to the ulnar side / Open the capsule over the distal radius and lunate
danger: Median nerve / Palmar cutaneous branch of the median nerve / Recurrent motor branch / Superficial palmar arch
deep: 4
surface: Distal wrist crease / Palmaris longus tendon
incision: Transverse in the distal wrist crease. A lengthwise one shows more but scars across the crease.
bounds: Radial: flexor pollicis longus / Ulnar: finger flexors / Deep: volar capsule
protect: Median nerve: isolated before anything is moved
vary: Without a palmaris longus, the median nerve is the most superficial lengthwise structure at the front of the wrist.
pearl: The transverse carpal ligament has to be divided to reach the carpal bones, and pronator quadratus detached to reach the distal radius.
extend: Proximally as the distal Henry approach, distally as a carpal tunnel release.

+hand|Mid-lateral finger
site: wrist
netter: 218
campbell: 3405, 3406
use: Phalangeal fractures, flexor sheath
position: Supine, hand table
plane: None
layers: Incision along the midlateral line, just dorsal to the ends of the flexion creases / Go deep to the digital nerve and artery, so that they move forwards with the flap / Or stay superficial and find the bundle at the middle of the middle phalanx / Expose the flexor sheath or the side of the phalanx
danger: Digital nerve / Digital artery / Joint capsule, which is easily opened because the tissue is thin
deep: 2
surface: Ends of the flexion creases
incision: On the midlateral line, just dorsal to the ends of the flexion creases.
bounds: Volar: digital nerve and artery in the flap / Deep: phalanx and flexor sheath
protect: Digital nerve and artery: either carried in the volar flap, or found and kept under it
compl: A flap that is too thin, if it is raised superficial to the bundle
pearl: The line joining the ends of the creases does not stretch or fold, so the scar does not contract.
extend: Into the palm proximally, or obliquely into the pulp.`;
for(const b of blocks.trim().split(/\n\s*\n/)){
  const [head,...lines]=b.trim().split('\n'), o=Object.fromEntries(lines.map(l=>{ const i=l.indexOf(': '); return [l.slice(0,i),l.slice(i+2).trim()]; }));
  for(const f of LIST) if(o[f]) o[f]=o[f].split(' / '); if(o.src) o.src=o.src.split(', ').map(k=>{ if(!S[k]) throw Error('approach.js source '+k); return S[k]; }).join('; ');
  if(head[0]==='+'){ const [r,n]=head.slice(1).split('|'); add('approach',r,n,o); }
  else { const e=BASE.find(e=>e.id==='approach-'+head); if(!e) throw Error('approach.js: no '+head); if(e.src&&o.src) o.src=e.src+'; '+o.src; Object.assign(e,o); }
}
}

// The way in, between two sides or through one: id|label: side A / side B, or label: one structure. Words as in data/links.js.
// The 3D walk colours these structures. It draws no opening of its own.
const CORRIDOR=Object.fromEntries(`
deltopectoral|Between: deltoid / pectoralis major
lateral-deltoid-split|Through: deltoid
posterior-shoulder|Between: infraspinatus / teres minor
anterolateral-humerus|Proximal: deltoid / pectoralis major|Distal, through: brachialis
posterior-humerus|Through: triceps
kocher|Between: anconeus / extensor carpi ulnaris
posterior-elbow-triceps-reflecting-bryan-morrey|Lifted: triceps; anconeus
volar-henry|Proximal: brachioradialis / pronator teres|Distal: brachioradialis / flexor carpi radialis
dorsal-thompson|Proximal: extensor carpi radialis brevis / extensor digitorum communis|Distal: extensor carpi radialis brevis / extensor pollicis longus
dorsal-wrist|Between: extensor pollicis longus / extensor digitorum communis
direct-anterior-smith-petersen|Superficial: sartorius / tensor fasciae latae|Deep: rectus femoris / gluteus medius
anterolateral-watson-jones|Between: tensor fasciae latae / gluteus medius
direct-lateral-hardinge|Through: gluteus medius; vastus lateralis
posterior-moore|Through: gluteus maximus
kocher-langenbeck|Through: gluteus maximus
ilioinguinal|Middle window: iliopsoas / external iliac
medial-hip-ludloff|Superficial: adductor longus / gracilis|Deep: adductor brevis / adductor magnus
lateral-femur|Through or behind: vastus lateralis
medial-parapatellar|Between: vastus medialis / rectus femoris
anterolateral-proximal-tibia|Between: iliotibial band / tibialis anterior
posterolateral-tibia-harmon|Between: gastrocnemius; soleus; flexor hallucis longus / peroneus longus; peroneus brevis
lateral-fibula|Between: peroneus tertius / peroneus brevis
posterolateral-ankle|Between: peroneus brevis / flexor hallucis longus
anterolateral-ankle|Between: extensor digitorum longus; peroneus tertius / peroneus longus; peroneus brevis
anterior-cervical-smith-robinson|Between: sternocleidomastoid / strap muscles
posterior-cervical-midline|Each side: trapezius; splenius; semispinalis
posterior-lumbar-midline|Each side: erector spinae; multifidus
posterior-thoracic-midline|Each side: erector spinae
thoracic-costotransversectomy|Medial side: erector spinae
anterior-retroperitoneal-lumbar|Back wall: iliopsoas; quadratus lumborum
modified-stoppa|Between its halves: rectus abdominis
direct-posterior-knee|Between its heads: gastrocnemius
posteromedial-proximal-tibia|Between: sartorius; gracilis; semitendinosus / gastrocnemius; soleus
anterior-ankle|Between: extensor hallucis longus / extensor digitorum longus
extensile-lateral-calcaneus|Lifted in the flap: peroneus longus; peroneus brevis
sinus-tarsi|Moved down: peroneus longus; peroneus brevis
dorsal-midfoot|Between: extensor hallucis longus / dorsalis pedis
volar-wrist|Proximal: brachioradialis / flexor carpi radialis`.trim().split('\n').map(l=>{ const [id,...rows]=l.split('|'); return ['approach-'+id,rows.map(r=>{ const [n,s]=r.split(': '); return {n,sides:s.split(' / ')}; })]; }));
