// All the content that changes over time lives here. Text comes from John's current site and CV, plus Spotify for albums.
const DATA = {
  // seconds at which John strikes the drum in media/john-drum-solo.mp3
  strokes: [0.38,0.72,1.04,1.32,1.52,1.74,2.92,3.12,3.46,4.54,4.76,4.96,5.2,6.52,6.86,7.64,7.94,8.14,8.38,8.6,9.02,9.72,9.92,10.26,10.68,11.34,11.54,11.76,11.96,12.3,12.74,13.02,13.32,13.74,14.12,15,15.22,15.82,16.2,16.64,17.2,17.58,18.4,18.9,19.26,19.56,19.98,20.18,20.72,21.16,21.7,22.6,22.94,23.24,23.8,24.1,24.5,24.94,25.72,25.94,26.28,26.68,27.34,27.76,28.18,28.58,28.98,29.2,29.52,29.82,30.38,30.7,31.06,31.54,32.08,32.38,32.6,32.8,33.2,33.6,34,34.22],
  wave: [30,30,44,41,39,44,47,47,51,43,48,43,41,51,45,41,45,36,48,50,38,49,47,45,50,47,49,48,44,50,46,48,69,95,58,80,89,40,97,80,59,94,57,79,95,42,97,73,54,93,56,75,94,39,89,73,49,94,59,71,87,43,90,76,51,96,67,76,92,59,89,87,49,97,67,75,93,61,89,93,56,92,75,67,89,88,90,89,51,99,70,70,91,62,77,91,56,93,76,61,93,73,75,90,48,88,78,85,100,70,77,91,50,86,86,57,96,71,78,86,54,89,84,52,94,74,72,87,89,66,19,10,4,2,1,0,0,0,0,0],

  // pattern: 0 rest, 1 to 3 = the voices in order, starting at the top of the drum
  rhythms: [
    { place: 'Middle East', name: 'Maqsum', tempo: 100, perBeat: 2, voices: [['Dum', 'dum'], ['Tek', 'tek']], pattern: [1,2,0,2,1,0,2,0], note: 'Two strokes carry it: the deep dum at the center of the skin and the bright tek at the rim.' },
    { place: 'Cuba', name: 'Son clave', tempo: 92, perBeat: 4, voices: [['Clave', 'clave'], ['Drum', 'dum']], pattern: [1,0,0,1,0,0,1,0,0,0,1,0,1,0,0,0], note: 'Five strokes, three then two. The rest of the band organizes itself around them.' },
    { place: 'Africa', name: 'Standard bell pattern', tempo: 116, perBeat: 3, voices: [['Bell', 'bell'], ['Drum', 'dum']], pattern: [1,0,1,0,1,1,0,1,0,1,0,1], note: 'Seven bell strokes across twelve pulses, a timeline heard in much West African ensemble drumming.' },
    { place: 'India', name: 'Tintal', tempo: 132, perBeat: 1, voices: [['With bass', 'dha'], ['Without bass', 'na']], pattern: [1,1,1,1,1,1,1,1,1,2,2,2,2,1,1,1], note: 'Sixteen beats in four groups of four. The bass drops away in the third group, then returns to lead back to the first beat.' },
    { place: 'Indonesia', name: 'Lancaran', tempo: 132, perBeat: 1, voices: [['Gong', 'gong'], ['Kenong', 'kenong'], ['Kethuk', 'kethuk']], pattern: [1,3,0,3,2,3,0,3,2,3,0,3,2,3,0,3], note: 'A Javanese gamelan cycle, simplified. Each round closes on the great gong, shown here at the top.' }
  ],

  // spotify: the album's id on open.spotify.com, or '' when it isn't there
  albums: [
    { id: 'come-hidden-wisdom', title: 'Come, Hidden Wisdom', by: 'With Cyprian Consiglio and Animas Ensemble, 2026', color: '#2b6178', text: 'Music for Christmastide in 14 tracks, from “O Come O Come Emmanuel” and “In the Bleak Midwinter” to “Stelutis Alpinis” and the title piece.', spotify: '6Lp3zlN4SxnXNqXpAlNhnA' },
    { id: 'i-wake-to-sleep', title: 'I Wake to Sleep...', by: 'Animas Ensemble, 2025', color: '#4a5f86', text: 'Fourteen tracks produced by Cyprian Consiglio and John Pennington, including “Last Night As I Was Sleeping”, “Caminante” and “We Are Waiting for Peace”. Guests include Rick Modlin on piano, Joseph Hebert and Marilyn De Oliveira on cello, and Paul Tarantino on soprano saxophone.', spotify: '7ABIl9pOwK0oVFRwmYFZA7' },
    { id: 'the-circle-turns', title: 'The Circle Turns', by: 'Animas Ensemble, 2022', color: '#7a5a41', text: 'Seventeen tracks, among them “Circle Song”, “Glorioso”, “Shine on Me”, “Los Laberintos” and “Awakening”.', spotify: '60T66yrf20lEQDzVkh75Dp' },
    { id: 'arise-my-love', title: 'Arise, My Love (Live)', by: 'Cyprian Consiglio and Friends, 2019', color: '#6b4a2c', text: 'A live concert album. John is credited on seven of its fourteen tracks.', spotify: '3XT9q9iCIbhwEgAai541w5' },
    { id: 'brasileirinho', title: 'Brasileirinho', by: 'With Allen Mathews, 2010', color: '#644a62', text: 'Brazilian and South American music written for solo guitar, with world percussion accompaniment.', spotify: '13GpaFtI3vQhpP0jQ4tJC2' },
    { id: 'compassionate-and-wise', title: 'Compassionate & Wise', by: 'With Cyprian Consiglio, 2006', color: '#7c3f3b', text: 'Toying with mysteries that have puzzled seekers from every age, the music of Compassionate and Wise leads listeners to a serene, otherworldly place, far from the mundane.', spotify: '6pUpNpP5Bigmw09B2QfVCl' },
    { id: 'awakening', title: 'Awakening', by: 'With Cyprian Consiglio, 2003', color: '#48695f', text: 'Built on buoyant, soaring melodies, sublime poetry and layers of intricate percussion, the 15 songs on Awakening capture the sweet innocence of morning, the welcome relief of spring, the joy and playfulness of childhood.', spotify: '3pPfXP6xAOQOKSdkunxAQe' },
    { id: 'old-news', title: 'Old News', by: 'With Stephen Dunn, 2002', color: '#5b5048', text: 'Music for trumpet and percussion, including works by David Crumb, Manuel de Falla and Michael Udow. Spotify lists it as New Music for Trumpet and Percussion.', spotify: '5TyiUmtmo9yJLW9TlrrHqG' },
    { id: 'in-the-heart-of-the-desert', title: 'In the Heart of the Desert', by: 'With Cyprian Consiglio, 2000', color: '#7d4654', text: 'Instrumentals and songs with rhythms from around the world, and texts drawn from Buddhist, Hindu and Christian sources. Features an array of unusual percussion instruments including the mbira, crotales, caxixi, shekere and congas.', spotify: '1XQMYzKSFABMSG7zRe5dIA' },
    { id: 'as-one-unknown', title: 'As One Unknown', by: 'With Cyprian Consiglio, 1998', color: '#505a86', text: 'Unites the sound of contemporary Christian music with the rich tradition of the liturgy, in a rhythmic, down-to-earth combination of styles including Afro-Caribbean, gospel and Americana.', spotify: '' }
  ],

  // John's own works, in the order of his CV: title, instruments, premiere or note, group, optional YouTube id
  workGroups: ['Percussion and chamber', 'With voice', 'Choir', 'Film'],
  works: [
    ['Gitanjali', 'American gamelan, tenor voice, harmonium and guitar', 'Premiered 2013, Sioux Falls', 1, '7dqNy12__TQ'],
    ['The Fire of Hephaestus', 'Eleven bar percussion players', 'Premiered 2011', 0],
    ['The Gathering', 'Percussion quartet and bass clarinet', 'Premiered 2008, Animas Music Festival', 0],
    ['Seeing the Forest for the Trees', 'Percussion, keyboards, violin and guitar', 'Film score, 2008', 3],
    ['The Power of the Pawn', 'Soprano, tenor, piano and marimba', 'Premiered 2008, Durango', 1],
    ['Continuum I and II', 'Bar percussion, tar, shaker and caxixi', 'Revised as Octet for the 2015 China tour', 0],
    ['Glass Façade', 'Mbira, tambura and glockenspiel', '', 0, 'Qf79WuOcybU'],
    ['Animas Run', 'Irish bodhran', '', 0, 'HqyZaO24zb8'],
    ['Awakening', 'Voice, vibraphone, guitar and mbira', 'Co-composer. Premiered 2000, Rome', 1],
    ['Sisters of Mercy', 'Violin, steel string guitar and percussion', '', 0],
    ['Circle Song', 'Percussion ensemble, voice, guitar and flute', 'Co-composer', 1],
    ['Day Sky', 'Mbira, vibraphone and voice', '', 1],
    ['Limmerick Suite', 'Violin, flute, cello, piano and percussion', '', 0],
    ['Celestial Fire', 'Mbira, bodhran, guitar and voice', '', 1],
    ['Shine on Me', 'Mbira, vibraphone, trumpet, guitar and voice', '', 1],
    ['Blessed Are', 'Marimbas and choir', '', 2],
    ['In a Handful of God', 'Mbira, vibraphone, shaker, guitar, glockenspiel, whistle and voice', '', 1],
    ['Blessed Be the Night', 'Harp, tuned gongs, percussion, children’s choir and voice', 'Premiered 2002, Aptos, California', 2],
    ['Pulse of God', 'Synthesizer, tars, percussion and voice', '', 1],
    ['Venid a la Viña', 'Percussion, choir, voice and rhythm section', 'Co-composer', 2],
    ['Dance of the Seventh Sky', 'Soprano saxophone and percussion', '', 0],
    ['Mirror No. 1', 'Tars, riqq and voice', '', 1],
    ['Creation', 'Percussion ensemble and voice', '', 1],
    ['Miriam', 'Guitar, percussion and voice', '', 1],
    ['Ecclesiastes', 'Percussion and voices', '', 1],
    ['Adulterous Woman', 'Percussion, bass and voice', '', 1],
    ['Meditations on Wisdom', 'Percussion and voice', '', 1],
    ['Salome', 'Tuned flower pots, percussion and voice', '', 1],
    ['Paralytic', 'Piano, violin, percussion and voice', '', 1],
    ['Voice of God', 'Guitar, tuned gongs, percussion and voice', '', 1],
    ['Prayer Before Sleep', 'Mbira, vibraphone, violin and voice', '', 1]
  ],

  roles: ['Composer', 'Producer', 'Arranger', 'Conductor', 'Performer'],
  // year, title, with or label, John's roles, optional link
  disco: [
    ['2026', 'Come, Hidden Wisdom', 'Cyprian Consiglio and Animas Ensemble', 'Performer', '6Lp3zlN4SxnXNqXpAlNhnA'],
    ['2025', 'I Wake to Sleep...', 'Animas Ensemble', 'Producer', '7ABIl9pOwK0oVFRwmYFZA7'],
    ['2022', 'The Circle Turns', 'Animas Ensemble', '', '60T66yrf20lEQDzVkh75Dp'],
    ['2019', 'Arise, My Love (Live)', 'Cyprian Consiglio and Friends', 'Performer', '3XT9q9iCIbhwEgAai541w5'],
    ['2014', 'Gitanjali', '', 'Composer, Producer, Conductor'],
    ['2012', 'Aurora Borealis', '', 'Producer, Arranger'],
    ['2010', 'Brasileirinho', 'Allen Mathews', 'Composer, Producer, Arranger', '13GpaFtI3vQhpP0jQ4tJC2'],
    ['2010', 'Song of Luke (DVD)', 'Cyprian Consiglio, Augustana Choir. South Dakota Public Broadcasting', 'Producer, Performer'],
    ['2008', 'Steps, Music for Trumpet and Percussion', 'Stephen Dunn', 'Composer, Producer, Arranger, Performer'],
    ['2008', 'Awake at Last', 'OCP Publications', 'Performer', '3V23uY0huqMnq53k0MPlLt'],
    ['2008', 'Echo of Your Peace', 'Medio Media Publishers', 'Composer, Performer', '79moejkqBYmq1YCNxFBpZr'],
    ['2007', 'Lou Harrison: Suite for Violin and American Gamelan', '', 'Producer, Conductor, Arranger'],
    ['2007', 'Present Moment', 'John Osborne. Art of Living Foundation', 'Performer', '41roxp2qqFe0yx7kRBcNi9'],
    ['2006', 'Compassionate and Wise', 'Cyprian Consiglio. Equilibrium', 'Composer, Producer', '6pUpNpP5Bigmw09B2QfVCl'],
    ['2006', 'Invisible Proverb', '', 'Producer, Arranger'],
    ['2004', 'Song of Luke', 'Cyprian Consiglio. Equilibrium', 'Producer, Conductor', '7kmdQDQovNG17cSBlRZvTC'],
    ['2003', 'Awakening', 'Cyprian Consiglio. Equilibrium', 'Composer, Performer', '3pPfXP6xAOQOKSdkunxAQe'],
    ['2002', 'Old News', 'Stephen Dunn. Equilibrium', 'Arranger, Performer', '5TyiUmtmo9yJLW9TlrrHqG'],
    ['2001', 'Desert Songs', 'Brad Bodine, Animas Music Festival', 'Performer'],
    ['2000', 'In the Heart of the Desert', 'Cyprian Consiglio. OCP Publications', 'Composer, Performer', '1XQMYzKSFABMSG7zRe5dIA'],
    ['1999', 'Transformations', 'Matthew Pennington. Brothers Pennington Productions', 'Composer'],
    ['1998', 'As One Unknown', 'Cyprian Consiglio. OCP Publications', 'Performer'],
    ['1995', 'Behind and Before Me', 'Cyprian Consiglio. OCP Publications', 'Arranger, Performer', '4N88y5R17PYGcqOMfsRK4y'],
    ['1994', 'Cantemos', 'Pedro Rubalcava. J.S. Paluch Co.', 'Composer', '5vOd00whOIsC7JNDAzeVv0'],
    ['1992', 'There Is a Light', 'Daniel Consiglio. North American Liturgy Resources', 'Performer', '43ltE4ra059TPz37t2wH4h'],
    ['1991', 'We Gotta Love', 'Tom Booth and Joyce Baily. Cristo Music', 'Performer'],
    ['1991', 'Eucharistic People', 'Tim and Julie Smith. Troubadour Productions', 'Performer'],
    ['1991', 'Gentle Sounds II', 'Carey Landry. North American Liturgy Resources', 'Performer', '2SmywJxO5a3btmxXClLnIs'],
    ['1991', 'Celestial Kings', 'Cheryl Aubin. Cristo Music', 'Performer'],
    ['1991', 'Golden Age of Brass II', 'David Hickman and Mark Lawrence. Summit Records', 'Performer', '1theLDX3BSHeFONirLsfyV'],
    ['1991', 'Main Street Electrical Parade', 'Soundtrack for Disney Productions', 'Performer'],
    ['1990', 'Et Exspecto Resurrectionem Mortuorum (Messiaen)', 'Ensemble 21, Arthur Weisberg', 'Performer'],
    ['1990', 'The Child Within', 'Julie Barrett Smith. Troubadour Productions', 'Performer'],
    ['1990', 'Golden Age of Brass', 'David Hickman and Mark Lawrence. Summit Records', 'Performer', '2gJcrKEB8wOf6bYwz7vpST'],
    ['1990', 'Amanecer', 'Peter Rubalcava. Nominated for a Grammy award in 1990', 'Performer', '5uIa9VRLux637GUeWZAWyt'],
    ['', 'Young People’s Glory and Praise', 'Carey Landry. North American Liturgy Resources', 'Performer'],
    ['1989', 'Signs of Your Coming', 'St. Timothy Catholic Church', 'Performer'],
    ['1989', 'Lines of the World', 'Luke Street Productions', 'Performer'],
    ['1988', 'The Shattered Mirror', 'Michael Udow, University of Michigan Percussion Ensemble', 'Performer']
  ],

  playYouTubeHere: true, // false opens videos on YouTube instead
  videos: {
    // 'solo' is John's own film in media/; the rest are YouTube ids
    'Solos and originals': [['HqyZaO24zb8','Animas Run','Bodhran solo by John Pennington'],['solo','Frame drum solo','34 seconds'],['hBRw_EoirX0','Nine Lives','Performed by John Pennington'],['Qf79WuOcybU','Glass Façade','For two percussionists, by John Pennington']],
    'Cyprian Consiglio': [['BIUnETHSIZM','Chants and Awakening','Live'],['AEWoOr-2ItA','Circle Song, My Heart Is Ready','Live'],['vveWK71JS94','Cyprian Consiglio and John Pennington','Boulder Integral'],['Oaf4KJ26lCU','Sirens','Live'],['fJfdpTr9qFA','Los Laberintos','Live'],['942Z-_LmQTk','On a Bright Day Next Week','Live']],
    'Allen Mathews': [['HqyZaO24zb8','Animas Run','Bodhran solo by John Pennington'],['Qf79WuOcybU','Glass Façade','For two percussionists, by John Pennington'],['99zgc9MLF9I','Brasileirinho','Pernambuco, guitar and percussion'],['yZ6jRtbwm0Y','Bate Coxa','Pereira, guitar and percussion'],['Apnu1uGanms','Romance and Dance of the Hounsies','Frantz Casseus, guitar and percussion'],['0a3l2aEw764','Lamentos do Morro','Garoto, guitar and percussion'],['JDwrWq99f4E','Graúna','Pernambuco, guitar and percussion'],['S8Lx_Zs3uJA','Circle Songs','Allen Mathews, guitar']],
    'Chamber and choral': [['_WUDsl2G_t8','The Book of Gems','Fort Lewis College Concert Choir, 2012'],['sFa_XoPB4Yk','Sculpture in Wood','Rüdiger Pawassar'],['5MDEjtvg8BI','Scratch','Eugene Novotney'],['YAT2RUMEJCM','African Welcome Piece','Michael Udow, 2012'],['CAjvcF0-wHg','Vertical River','Blake Tyson, 2012']],
    'Augustana Percussion': [['7dqNy12__TQ','The Poetry of Sound: Gitanjali','Augustana Percussion'],['aNpplWDfQSg','Jazz Variants','John Beck'],['tkl0YA4Cp10','Alma Não Tem Cor','André Abujamra']],
    'Music in the Mountains': [['yBNAg5TwFLU','Chromatic Fox Trot','George Hamilton Green'],['wH-8PZF47TQ','Choro No. 9','Augusto Marcellino']]
  },

  people: [
    ['Cyprian Consiglio','Voice and percussion','collab-cyprian-consiglio','Long-time collaborators, Camaldolese monk Cyprian Consiglio (voice and guitar) and John have drawn from a variety of holy texts, from many traditions, and from secular poets grounded in mysticism. They have performed together on three continents.'],
    ['Stephen Dunn','Trumpet and percussion','collab-stephen-dunn','A duo of more than ten years. Their first CD, Old News, takes its name from a piece on the recording and from the long history that links trumpet and percussion. Concerts mix commissioned works, original compositions and arrangements of Piazzolla, Bach, Vivaldi and Ravel.'],
    ['Brothers Pennington','Storytelling and percussion','collab-brothers-pennington','Fr. Matthew Pennington, author and voice, with John on percussion. Their recording Transformations weaves music and storytelling together to define a moment when places, people and history are irrevocably altered.'],
    ['Rochelle Mann','Flute and percussion','collab-rochelle-mann','Former Colorado colleagues who have performed together for over sixteen years, including the International Flute Convention, the College Music Society and the National Association of College Wind and Percussion Instructors.'],
    ['Rick Modlin','Piano and vibraphone','collab-rick-modlin','A duo with the Portland, Oregon pianist, bridging the divide of classical and jazz with music of de Falla, Corea, Séjourné and Ravel.'],
    ['American Gamelan','Lou Harrison and Richard Cooke','collab-american-gamelan','A collection of instruments designed by composer Lou Harrison and instrument designer Bill Colvig, recreated by Richard Cooke. John produced, conducted and arranged the 2007 recording made at Fort Lewis College.'],
    ['Voices of Time','Gary Cook, percussion duo and chorus','collab-voices-of-time','A commissioning project creating new music for choir and soloistic percussion, conceived in 2000 by John and Gary Cook. It first yielded Desert Songs I, II and III by G. Bradley Bodine.']
  ],

  stages: [
    ['2019','Carnegie Hall, New York','Marimba and vibraphone duo recital with Sean Statser in Weill Recital Hall.'],
    ['2019','Shanghai, Wuhan, Xi’an and Beijing','China tour with the Augustana Band and Percussion Ensemble, including the premiere of Four Directions.'],
    ['2018','Stockholm and Örebro','Sweden tour with Anders Åstrand, and the premiere of Vox Modum for voice and percussion.'],
    ['2014','Indianapolis','Gitanjali for American Gamelan at the Percussive Arts Society International Convention.'],
    ['2011','Cairo, Alexandria, Tanta and Assiut','Egypt tour as xylophone soloist with the Augustana Band.'],
    ['2010','Beirut','Cultural Envoy residency and Creston’s Concertino for Marimba with the Lebanese Philharmonic.'],
    ['2000','Rome and Florence','World premieres of Awakening and Glorioso with Cyprian Consiglio.'],
    ['1999','A Prairie Home Companion','Live broadcast with the Durango Children’s Choir.']
  ],
  years: [['2020', 'schedules/2020.docx'], ['2019', 'schedules/2019.pdf'], ['2018', 'schedules/2018.pdf'], ['2017', 'schedules/2017.pdf']]
};
