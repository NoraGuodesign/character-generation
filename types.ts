
export enum GameStep {
  INTRO = 'INTRO',
  THEME_SELECT = 'THEME_SELECT',
  WORLD_REVEAL = 'WORLD_REVEAL',
  QUESTIONING = 'QUESTIONING',
  CONCLUDING = 'CONCLUDING',
  GENERATING = 'GENERATING',
  RESULT = 'RESULT'
}

export interface CharacterAttributes {
  gender: string;
  hair: string;
  eyes: string;
  attire: string;
  decoration: string;
  legs: string;
}

export interface Theme {
  id: string;
  label: string;
  meaning: string;
  background: string;
}

export interface Question {
  key: keyof CharacterAttributes;
  label: string;
  subtext: string;
}
