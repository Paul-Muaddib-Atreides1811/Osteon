// Spine and roots
{
const r=(name,motor,sensory,reflex)=>add('root','spine',name,{motor,sensory,reflex});
r('C5','Shoulder abduction and elbow flexion','Lateral arm','Biceps');
r('C6','Wrist extension','Thumb and lateral forearm','Brachioradialis');
r('C7','Elbow extension','Middle finger','Triceps');
r('C8','Finger flexion','Little finger','None');
r('T1','Finger abduction','Medial elbow','None');
r('L2','Hip flexion','Upper anterior thigh','None');
r('L3','Knee extension','Medial femoral condyle','Contributes to the knee reflex');
r('L4','Ankle dorsiflexion','Medial malleolus','Knee');
r('L5','Great toe extension','Dorsum of the foot','None reliable');
r('S1','Ankle plantarflexion','Lateral heel','Ankle');
const a=(name,o)=>add('approach','spine',name,o);
a('Anterior cervical (Smith-Robinson)',{use:'Discectomy, corpectomy and fusion, C3 to T1',position:'Supine, neck slightly extended',plane:'Superficially sternocleidomastoid (accessory) and strap muscles (ansa cervicalis); deep between the two longus colli muscles',layers:['Transverse incision at the chosen level','Split platysma','Incise fascia in front of sternocleidomastoid','Carotid sheath laterally, trachea and oesophagus medially','Open prevertebral fascia in the midline','Lift longus colli from both sides and place retractors beneath it','Confirm the level on X-ray'],danger:['Recurrent laryngeal nerve','Sympathetic chain on longus colli (Horner syndrome)','Oesophagus','Carotid sheath contents','Vertebral artery if too lateral','Superior laryngeal nerve at upper levels'],extend:'Longitudinal incision for several levels.',see:['fact-cervical-landmarks','fact-vertebral-artery','fact-cervical-and-lumbar-root-exit']});
a('Posterior lumbar midline',{use:'Decompression, discectomy and instrumentation',position:'Prone, abdomen free',plane:'None in the midline: paraspinals on both sides are supplied segmentally by dorsal rami',layers:['Midline incision over the spinous processes','Divide thoracolumbar fascia beside the midline','Strip multifidus subperiosteally to the facets','Confirm the level on X-ray','Remove ligamentum flavum and lamina as needed','Protect dura and root, then reach the disc'],danger:['Dura and nerve roots','Facet capsules at levels not being fused','Pars, if decompression is too lateral','Great vessels if the front of the annulus is breached'],extend:'Wiltse muscle-splitting approach between multifidus and longissimus for far lateral access.',see:['fact-cervical-and-lumbar-root-exit','fact-lumbar-pedicle-entry','root-l5','root-s1']});
const f=(name,prompt,answer,pearl)=>add('fact','spine',name,{prompt,answer,pearl});
f('Cervical and lumbar root exit','Which root exits at C5/6 and at L4/5, and which is usually hit by a disc there?','C6 exits at C5/6, above its pedicle, and is the root compressed. L4 exits at L4/5, below its pedicle, but a paracentral disc usually compresses the traversing L5 root. A far lateral disc hits L4.','C8 exits at C7/T1, where the numbering changes.');
f('Cervical landmarks','Which vertebral levels match the anterior neck landmarks?','Hyoid C3, thyroid cartilage C4 to C5, cricoid C6 and carotid tubercle C6, approximately.','Guides the skin incision; always confirm on X-ray.');
f('Vertebral artery','Where does the vertebral artery enter the transverse foramina, and how does it leave?','It usually enters at C6 and runs up to C1, then turns behind the lateral mass on the C1 posterior arch. The C7 foramen usually carries no artery.','Stay within about 1.5 cm of the midline on the back of C1, and closer on its upper surface.');
f('Lumbar pedicle entry','What is the entry point for a lumbar pedicle screw?','Where the pars, the middle of the transverse process and the lateral edge of the superior facet meet.','The nerve root hugs the medial and lower pedicle wall, so breaches there matter most.');
f('Spinal cord end','Where do the spinal cord and dural sac end in adults?','Conus at about L1 to L2; dural sac at about S2.','Below the conus, a compressive lesion gives cauda equina syndrome with lower motor neurone signs.');
f('Anterior spinal artery','What does the anterior spinal artery supply, and what does its loss cause?','The front two thirds of the cord. Loss gives paralysis with pain and temperature loss below the level, while vibration and position sense survive.','The artery of Adamkiewicz usually arises on the left between T8 and L1.');
}
