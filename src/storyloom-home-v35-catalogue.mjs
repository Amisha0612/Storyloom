export const HOME_EDITIONS=[
  {
    "name": "Escape into another world",
    "topic": "Fantasy",
    "description": "Strange houses, ancient magic and worlds with their own rules.",
    "books": [
      [
        "Piranesi",
        "Susanna Clarke",
        "9781635575637",
        "An impossible house, an ocean within its halls, and a mystery hidden in its endless rooms."
      ],
      [
        "The Hobbit",
        "J. R. R. Tolkien",
        "9780547928227",
        "A reluctant adventurer, a company of dwarves and a dragon guarding a lost kingdom."
      ],
      [
        "The Fifth Season",
        "N. K. Jemisin",
        "9780316229296",
        "A world of geological catastrophe and people whose power can shape the earth."
      ],
      [
        "The Night Circus",
        "Erin Morgenstern",
        "9780307744432",
        "A mysterious nocturnal circus becomes the stage for a magical rivalry."
      ],
      [
        "A Wizard of Earthsea",
        "Ursula K. Le Guin",
        "",
        "A young wizard confronts the consequences of his own ambition."
      ],
      [
        "A Psalm for the Wild-Built",
        "Becky Chambers",
        "9781250236210",
        "A tea monk and a robot explore what it means to need something."
      ]
    ]
  },
  {
    "name": "The art of the plot twist",
    "topic": "Mystery & thriller",
    "description": "Secrets, unreliable stories and mysteries worth staying up for.",
    "books": [
      [
        "Gone Girl",
        "Gillian Flynn",
        "9780307588371",
        "A disappearance exposes the secrets of a seemingly ordinary marriage."
      ],
      [
        "The Silent Patient",
        "Alex Michaelides",
        "9781250301697",
        "A therapist tries to understand why a painter stopped speaking after a violent crime."
      ],
      [
        "And Then There Were None",
        "Agatha Christie",
        "",
        "Ten strangers arrive on an isolated island with dangerous secrets."
      ],
      [
        "The Murder of Roger Ackroyd",
        "Agatha Christie",
        "",
        "A village murder challenges Hercule Poirot and the assumptions of his readers."
      ],
      [
        "The Girl on the Train",
        "Paula Hawkins",
        "",
        "A commuter witnesses something that draws her into a missing-person case."
      ],
      [
        "Rebecca",
        "Daphne du Maurier",
        "",
        "A new bride discovers that her husband's first wife still haunts their household."
      ]
    ]
  },
  {
    "name": "Love, longing and slow burns",
    "topic": "Romance",
    "description": "Tender moments, sharp banter and complicated hearts.",
    "books": [
      [
        "Pride and Prejudice",
        "Jane Austen",
        "9780141439518",
        "First impressions and social expectations complicate Elizabeth Bennet's path to love."
      ],
      [
        "Jane Eyre",
        "Charlotte Brontë",
        "9780141441146",
        "An independent governess must choose between love and her own principles."
      ],
      [
        "The Hating Game",
        "Sally Thorne",
        "",
        "Two competitive coworkers discover that their rivalry may conceal something else."
      ],
      [
        "The Flatshare",
        "Beth O’Leary",
        "",
        "Two strangers share a flat at different hours and begin communicating through notes."
      ],
      [
        "Persuasion",
        "Jane Austen",
        "",
        "Years after a broken engagement, Anne Elliot faces a second chance."
      ],
      [
        "The Wall of Winnipeg and Me",
        "Mariana Zapata",
        "",
        "A personal assistant and a reserved professional athlete navigate a slow-building relationship."
      ]
    ]
  }
];
export function chooseEditorial(groups,topic){return groups.filter(g=>topic==='All'||g.topic===topic);}
