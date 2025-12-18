export enum Genre {
  Adventure = 'Adventure',
  Horror = 'Horror',
  Fantasy = 'Fantasy',
  Romance = 'Romance',
  Mystery = 'Mystery',
  SciFi = 'Sci-Fi',
  Kids = 'Kids Story'
}

export enum Length {
  Short = 'Short',
  Medium = 'Medium',
  Long = 'Long'
}

export enum Language {
  English = 'English',
  Urdu = 'Urdu'
}

export interface StoryParams {
  title: string;
  genre: Genre;
  length: Length;
  language: Language;
  prompt: string;
}

export const GENRE_OPTIONS = Object.values(Genre);
export const LENGTH_OPTIONS = Object.values(Length);
export const LANGUAGE_OPTIONS = Object.values(Language);