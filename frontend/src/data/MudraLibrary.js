export const asamyuktaMudras = [
    {
        id: 'pataka',
        name: 'Pataka',
        sanskritName: 'पताक',
        category: 'Asamyukta',
        orderIndex: 0,
        shortDescription: 'All four fingers held straight and close together, thumb slightly bent. The hand is held flat and upright, resembling a flag or banner.',
        significance: 'Pataka is the most foundational mudra in Bharatanatyam and is used at the commencement of Natya (classical dance).',
        meanings: [
            { context: 'Nature & Elements', meaning: 'Clouds, forest, night, river, sea, wind, moonlight, fierce heat, a drizzly day' },
            { context: 'Actions & Gestures', meaning: 'Denial, cutting, sweeping with a broom, smearing oneself, feeling objects, opening doors, grasping a sword, stepping forward, taking a pledge, silence' }
        ],
        illustrationAssetName: 'mudra_pataka.png',
        poseTarget: {
            dominantHand: 'right',
            jointTargets: [
                { finger: 'index', joint: 'pip', minAngle: 0, maxAngle: 15, tolerance: 15, hint: 'Straighten your index finger' },
                { finger: 'middle', joint: 'pip', minAngle: 0, maxAngle: 15, tolerance: 15, hint: 'Straighten your middle finger' },
                { finger: 'ring', joint: 'pip', minAngle: 0, maxAngle: 15, tolerance: 15, hint: 'Straighten your ring finger' },
                { finger: 'little', joint: 'pip', minAngle: 0, maxAngle: 15, tolerance: 15, hint: 'Straighten your little finger' },
                { finger: 'thumb', joint: 'mcp', minAngle: 25, maxAngle: 65, tolerance: 25, hint: 'Tuck your thumb flat across your palm' }
            ]
        }
    },
    {
        id: 'tripataka',
        name: 'Tripataka',
        sanskritName: 'त्रिपताक',
        category: 'Asamyukta',
        orderIndex: 1,
        shortDescription: 'From the Pataka pose, the ring finger is bent more than halfway down while all other fingers — index, middle, and little — remain straight. The thumb is slightly tucked.',
        significance: 'Tripataka is derived from Pataka and carries rich symbolic meaning in both Nritta and Abhinaya.',
        meanings: [
            { context: 'Royalty & Nature', meaning: 'A crown, a tree, Indra (king of celestials), thunder and Vajrayudha' },
            { context: 'Fire & Light', meaning: 'A lamp, flames of fire' },
            { context: 'Birds & Writing', meaning: 'A pigeon, putting marks, writing' }
        ],
        illustrationAssetName: 'mudra_tripataka.png',
        poseTarget: {
            dominantHand: 'right',
            jointTargets: [
                { finger: 'thumb', joint: 'mcp', minAngle: 20, maxAngle: 55, tolerance: 20, hint: 'Bend thumb toward your ring finger' },
                { finger: 'index', joint: 'pip', minAngle: 0, maxAngle: 12, tolerance: 12, hint: 'Keep index finger straight' },
                { finger: 'middle', joint: 'pip', minAngle: 0, maxAngle: 12, tolerance: 12, hint: 'Keep middle finger straight' },
                { finger: 'little', joint: 'pip', minAngle: 0, maxAngle: 12, tolerance: 12, hint: 'Keep little finger straight' },
                { finger: 'ring', joint: 'pip', minAngle: 60, maxAngle: 100, tolerance: 15, hint: 'Bend ring finger down toward your thumb' }
            ]
        }
    },
    {
        id: 'ardhachandra',
        name: 'Ardhachandra',
        sanskritName: 'अर्धचन्द्र',
        category: 'Asamyukta',
        orderIndex: 5,
        shortDescription: 'From Pataka, the thumb is stretched outward while all other fingers are held straight and together. The open arc of thumb and fingers depicts the half moon.',
        significance: 'Ardhachandra is defined in the Abhinaya Darpana as the Pataka hand with the thumb outstretched. Its crescent shape captures the essence of the moon on the eighth night.',
        meanings: [
            { context: 'Cosmic & Sacred', meaning: 'The digit of moon on the eighth night, consecrating, invocation, meditation' },
            { context: 'Action & Body', meaning: 'Grabbing and pushing by neck, touching one\'s own limbs' },
            { context: 'Objects & Places', meaning: 'A lance, a dining vessel, source of origin, waist' }
        ],
        illustrationAssetName: 'mudra_ardhachandra.png',
        poseTarget: {
            dominantHand: 'right',
            jointTargets: [
                { finger: 'thumb', joint: 'mcp', minAngle: 0, maxAngle: 25, tolerance: 25, hint: 'Spread your thumb up and outward' },
                { finger: 'index', joint: 'pip', minAngle: 0, maxAngle: 12, tolerance: 15, hint: 'Extend your index finger fully straight' },
                { finger: 'middle', joint: 'pip', minAngle: 0, maxAngle: 12, tolerance: 15, hint: 'Extend your middle finger fully straight' },
                { finger: 'ring', joint: 'pip', minAngle: 0, maxAngle: 12, tolerance: 15, hint: 'Extend your ring finger fully straight' },
                { finger: 'little', joint: 'pip', minAngle: 0, maxAngle: 12, tolerance: 15, hint: 'Extend your little finger fully straight' }
            ]
        }
    }
];

export const samyuktaMudras = [
    {
        id: 'anjali',
        name: 'Anjali',
        sanskritName: 'अञ्जलि',
        category: 'Samyukta',
        orderIndex: 0,
        shortDescription: 'Anjali is the joining of two Pataka poses — both palms pressed together with all fingers straight and pointing upward.',
        significance: 'Prescribed by the wise for salutations, Anjali is the most universally recognised gesture in Indian tradition and Bharatanatyam.',
        meanings: [
            { context: 'For Deities', meaning: 'Held above the head — the highest salutation, offered to gods and the divine' },
            { context: 'For Teachers', meaning: 'Held in front of the face — salutation to gurus and spiritual guides' },
            { context: 'For Elders', meaning: 'Held in front of the chest — respectful greeting to elders and the learned' }
        ],
        illustrationAssetName: 'mudra_anjali.png',
        poseTarget: {
            dominantHand: 'both',
            requiresHandProximity: true,
            jointTargets: [
                { finger: 'index', joint: 'pip', minAngle: 0, maxAngle: 25, tolerance: 15, hint: 'Press your index fingers straight together' },
                { finger: 'middle', joint: 'pip', minAngle: 0, maxAngle: 25, tolerance: 15, hint: 'Keep your middle fingers straight' },
                { finger: 'ring', joint: 'pip', minAngle: 0, maxAngle: 25, tolerance: 15, hint: 'Keep your ring fingers straight' },
                { finger: 'little', joint: 'pip', minAngle: 0, maxAngle: 25, tolerance: 15, hint: 'Keep your little fingers straight' },
                { finger: 'thumb', joint: 'mcp', minAngle: 0, maxAngle: 45, tolerance: 20, hint: 'Keep thumbs resting against index fingers' }
            ]
        }
    },
    {
        id: 'swastika',
        name: 'Swastika',
        sanskritName: 'स्वस्तिक',
        category: 'Samyukta',
        orderIndex: 3,
        shortDescription: 'Two Pataka poses crossed and held together at the wrist. The backs of the hands face outward, forming an X at the wrist joint.',
        significance: 'Svastika (Sanskrit for well-being) is an ancient auspicious symbol. In Bharatanatyam, its primary use is to denote a crocodile.',
        meanings: [
            { context: 'Animal', meaning: 'A crocodile' },
            { context: 'Symbol', meaning: 'An auspicious cross, the four directions, well-being' }
        ],
        illustrationAssetName: 'mudra_swastika.png',
        poseTarget: {
            dominantHand: 'both',
            requiresWristCrossing: true,
            jointTargets: [
                { finger: 'index', joint: 'pip', minAngle: 0, maxAngle: 20, tolerance: 10, hint: 'Straighten your index finger' },
                { finger: 'middle', joint: 'pip', minAngle: 0, maxAngle: 20, tolerance: 10, hint: 'Straighten your middle finger' },
                { finger: 'ring', joint: 'pip', minAngle: 0, maxAngle: 20, tolerance: 10, hint: 'Straighten your ring finger' },
                { finger: 'little', joint: 'pip', minAngle: 0, maxAngle: 20, tolerance: 10, hint: 'Straighten your little finger' },
                { finger: 'thumb', joint: 'mcp', minAngle: 65, maxAngle: 95, tolerance: 12, hint: 'Press thumb flat across palm' }
            ]
        }
    }
];

export const allMudras = [...asamyuktaMudras, ...samyuktaMudras];
