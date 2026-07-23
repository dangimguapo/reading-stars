(function (root, factory) {
  const catalog = factory();
  if (typeof module === 'object' && module.exports) module.exports = catalog;
  else (/** @type {any} */ (root)).READING_LESSONS = catalog;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const unit = (text, label) => ({ text, type: text.length > 1 ? 'sound-team' : 'letter', label: label || null });
  const word = (value, groups, targetSound) => ({
    type: 'word',
    word: value,
    soundUnits: groups.map((group) => Array.isArray(group) ? unit(group[0], group[1]) : unit(group)),
    targetSound: targetSound || ''
  });
  const sentence = (text, targetWord, wordSoundUnits) => ({
    type: 'sentence',
    text,
    targetWord,
    wordSoundUnits: wordSoundUnits || {}
  });

  return [
    {
      id: 'kindergarten',
      label: 'Kindergarten',
      shortLabel: 'K',
      description: 'Short vowels, simple sound blending, and early sentences',
      color: '#6F9E7A',
      lessons: [
        {
          id: 'short-a',
          title: 'Short A Adventure',
          focus: 'Blend three sounds',
          steps: [
            word('cat', ['c', 'a', 't']),
            word('map', ['m', 'a', 'p']),
            word('sat', ['s', 'a', 't']),
            sentence('The cat sat.', 'cat', { the: [['th', 'two letters, one sound'], 'e'] })
          ]
        },
        {
          id: 'short-i',
          title: 'Short I Friends',
          focus: 'Hear the middle sound',
          steps: [
            word('pig', ['p', 'i', 'g']),
            word('sit', ['s', 'i', 't']),
            word('fin', ['f', 'i', 'n']),
            sentence('The pig can sit.', 'pig', { the: [['th', 'two letters, one sound'], 'e'] })
          ]
        },
        {
          id: 'short-o',
          title: 'Short O Hop',
          focus: 'Read and rhyme',
          steps: [
            word('dog', ['d', 'o', 'g']),
            word('log', ['l', 'o', 'g']),
            word('hop', ['h', 'o', 'p']),
            sentence('The dog can hop.', 'dog', { the: [['th', 'two letters, one sound'], 'e'] })
          ]
        }
      ]
    },
    {
      id: 'grade-1',
      label: '1st Grade',
      shortLabel: '1',
      description: 'Digraphs, long vowels, and two-syllable words',
      color: '#E8A15E',
      lessons: [
        {
          id: 'digraphs',
          title: 'Letters Team Up',
          focus: 'Two letters, one sound',
          steps: [
            word('thin', [[ 'th', 't and h work together to make one sound' ], 'i', 'n'], 'th'),
            word('ship', [[ 'sh', 's and h work together to make one sound' ], 'i', 'p'], 'sh'),
            word('chop', [[ 'ch', 'c and h work together to make one sound' ], 'o', 'p'], 'ch'),
            sentence('The fish is in the shop.', 'fish', {
              the: [['th', 'two letters, one sound'], 'e'],
              fish: ['f', 'i', ['sh', 'two letters, one sound']],
              shop: [['sh', 'two letters, one sound'], 'o', 'p']
            })
          ]
        },
        {
          id: 'long-vowels',
          title: 'Long Vowel Magic',
          focus: 'Read the final-e pattern',
          steps: [
            word('cake', ['c', 'a', 'k', 'e']),
            word('bike', ['b', 'i', 'k', 'e']),
            word('home', ['h', 'o', 'm', 'e']),
            sentence('I ride my bike home.', 'bike')
          ]
        },
        {
          id: 'two-syllables',
          title: 'Bigger Word Picnic',
          focus: 'Break words into parts',
          steps: [
            word('sunset', ['s', 'u', 'n', 's', 'e', 't']),
            word('rabbit', ['r', 'a', ['bb', 'double b makes one sound here'], 'i', 't']),
            word('picnic', ['p', 'i', 'c', 'n', 'i', 'c']),
            sentence('The rabbit has a picnic.', 'rabbit', { the: [['th', 'two letters, one sound'], 'e'] })
          ]
        }
      ]
    },
    {
      id: 'grade-2',
      label: '2nd Grade',
      shortLabel: '2',
      description: 'Vowel teams, word parts, and longer fluent reading',
      color: '#7789B7',
      lessons: [
        {
          id: 'vowel-teams',
          title: 'Vowel Team Quest',
          focus: 'Vowels work together',
          steps: [
            word('rainbow', ['r', ['ai', 'a and i make one long vowel sound'], 'n', 'b', ['ow', 'o and w make one sound']]),
            word('teammate', ['t', ['ea', 'e and a make one vowel sound'], 'm', 'm', 'a', 't', 'e']),
            word('coastline', ['c', ['oa', 'o and a make one long vowel sound'], 's', 't', 'l', 'i', 'n', 'e']),
            sentence('My teammate saw a rainbow.', 'teammate', {
              teammate: ['t', ['ea', 'two letters, one sound'], 'm', 'm', 'a', 't', 'e'],
              rainbow: ['r', ['ai', 'two letters, one sound'], 'n', 'b', ['ow', 'two letters, one sound']]
            })
          ]
        },
        {
          id: 'word-parts',
          title: 'Powerful Word Parts',
          focus: 'Prefixes and suffixes',
          steps: [
            word('unhappy', ['u', 'n', 'h', 'a', ['pp', 'double p makes one sound here'], 'y']),
            word('replay', ['r', 'e', 'p', 'l', ['ay', 'a and y make one vowel sound']]),
            word('helpful', ['h', 'e', 'l', 'p', 'f', 'u', 'l']),
            sentence('Replay the helpful story.', 'replay', { the: [['th', 'two letters, one sound'], 'e'] })
          ]
        },
        {
          id: 'multisyllable',
          title: 'Big Word Explorers',
          focus: 'Read longer words smoothly',
          steps: [
            word('fantastic', ['f', 'a', 'n', 't', 'a', 's', 't', 'i', 'c']),
            word('discovery', ['d', 'i', 's', 'c', 'o', 'v', 'e', 'r', 'y']),
            word('remember', ['r', 'e', 'm', 'e', 'm', 'b', 'e', 'r']),
            sentence('We remember the fantastic discovery.', 'discovery', { the: [['th', 'two letters, one sound'], 'e'] })
          ]
        }
      ]
    }
  ];
});
